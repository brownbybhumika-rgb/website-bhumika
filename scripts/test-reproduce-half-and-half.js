import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function run() {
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

  let info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s ? s.getBoundingClientRect() : null;
    return { scrollY: window.scrollY, servicesTop: rect ? rect.top : null, innerHeight: window.innerHeight };
  });
  console.log('Initial state:', info);

  // Now simulate a standard trackpad / wheel scroll down of 300px
  console.log('Simulating mouse wheel scroll deltaY = 300...');
  await page.mouse.wheel({ deltaY: 300 });
  await new Promise(r => setTimeout(r, 300));

  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s ? s.getBoundingClientRect() : null;
    return { scrollY: window.scrollY, servicesTop: rect ? rect.top : null };
  });
  console.log('After 300px wheel:', info);

  // Wait 1 second to see if checkSnap or something auto-scrolls
  await new Promise(r => setTimeout(r, 1200));
  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s ? s.getBoundingClientRect() : null;
    return { scrollY: window.scrollY, servicesTop: rect ? rect.top : null };
  });
  console.log('After 1.2s pause (did checkSnap trigger?):', info);

  // Now simulate another wheel deltaY = 400
  console.log('Simulating another wheel deltaY = 400...');
  await page.mouse.wheel({ deltaY: 400 });
  await new Promise(r => setTimeout(r, 1200));
  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const rect = s ? s.getBoundingClientRect() : null;
    return { scrollY: window.scrollY, servicesTop: rect ? rect.top : null };
  });
  console.log('After second wheel:', info);

  await browser.close();
}

run().catch(console.error);
