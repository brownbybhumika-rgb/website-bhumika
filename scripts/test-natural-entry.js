import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function testNaturalEntry() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  console.log('--- Start at Hero (scrollY = 0) ---');
  let info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('Hero:', info);

  // User gently scrolls 100px
  console.log('\n--- Gentle scroll 100px ---');
  await page.mouse.wheel({ deltaY: 100 });
  await new Promise(r => setTimeout(r, 200));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After 100px:', info);

  // User scrolls another 150px (total 250px)
  console.log('\n--- Another 150px (total 250px) ---');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 200));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After 250px:', info);

  // User scrolls another 150px (total 400px)
  console.log('\n--- Another 150px (total 400px) ---');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 200));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After 400px:', info);

  // Now wait 1.5 seconds to see what happens
  console.log('\n--- Pausing for 1.5s ---');
  await new Promise(r => setTimeout(r, 1500));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After 1.5s pause:', info);

  // What happens if user now wheels down 200px while at this position?
  console.log('\n--- Wheel down 200px ---');
  await page.mouse.wheel({ deltaY: 200 });
  await new Promise(r => setTimeout(r, 1000));
  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After wheel down 200px:', info);

  await browser.close();
}

testNaturalEntry().catch(console.error);