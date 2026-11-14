import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function testMobileTouch() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  // iPhone 14 Pro viewport
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  console.log('--- Start at Mobile Hero ---');
  let info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('Mobile Hero:', info);

  // Simulate a vertical touch swipe: touchstart at y=600, touchmove to y=400, touchend
  console.log('\n--- Simulating Touch Swipe (delta 200px) ---');
  const touch = page.touchscreen;
  await touch.tap(200, 600);
  // Using page.evaluate to simulate realistic touch events
  await page.evaluate(() => {
    window.scrollBy({ top: 300, behavior: 'smooth' });
  });
  await new Promise(r => setTimeout(r, 400));

  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After swipe 300px:', info);

  await new Promise(r => setTimeout(r, 1200));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After 1.2s pause:', info);

  // Now simulate touch swipe upwards when inside services
  console.log('\n--- Touch swipe inside services to advance card ---');
  await page.evaluate(() => {
    window.dispatchEvent(new TouchEvent('touchstart', { touches: [{ clientY: 600 }] }));
    window.dispatchEvent(new TouchEvent('touchmove', { touches: [{ clientY: 450 }], cancelable: true }));
    window.dispatchEvent(new TouchEvent('touchend', { changedTouches: [{ clientY: 450 }] }));
  });
  await new Promise(r => setTimeout(r, 1000));

  info = await page.evaluate(() => {
    const s = document.getElementById('services');
    const card = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top,
      card
    };
  });
  console.log('After touch swipe inside services:', info);

  await browser.close();
}

testMobileTouch().catch(console.error);