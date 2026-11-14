import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function testServicesLock() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  // Align exactly at #services
  console.log('Scrolling into #services...');
  await page.evaluate(() => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1000));

  let info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s.getBoundingClientRect();
    const activeCard = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
    return {
      scrollY: window.scrollY,
      servicesTop: rect.top,
      servicesBottom: rect.bottom,
      activeCard
    };
  });
  console.log('At Services start:', info);

  // Now simulate a user wheeling down 150px
  console.log('\n--- Simulating Wheel DeltaY = 150 (User trying to advance card) ---');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 400));

  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s.getBoundingClientRect();
    const activeCard = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
    return {
      scrollY: window.scrollY,
      servicesTop: rect.top,
      activeCard
    };
  });
  console.log('Immediately after wheel 150:', info);

  // Wait 1.5 seconds to see if it stayed locked or drifted or auto-scrolled
  await new Promise(r => setTimeout(r, 1500));
  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s.getBoundingClientRect();
    const activeCard = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
    return {
      scrollY: window.scrollY,
      servicesTop: rect.top,
      activeCard
    };
  });
  console.log('1.5s after wheel:', info);

  // Now simulate a fast wheel scroll of deltaY = 600 (like a trackpad flick)
  console.log('\n--- Simulating Trackpad Flick Wheel DeltaY = 600 ---');
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 500));
  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      servicesTop: rect.top,
      servicesBottom: rect.bottom
    };
  });
  console.log('After flick 600:', info);

  await page.screenshot({ path: 'scripts/test-lock-result.png' });
  await browser.close();
}

testServicesLock().catch(console.error);