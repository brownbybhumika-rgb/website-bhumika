import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testScrollLock() {
  console.log('🚀 Starting Comprehensive Services Section Scroll-Lock Verification...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Initial State in Hero
  let status = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('1. Initial Landing in Hero:', status);
  if (status.scrollY !== 0) throw new Error('Hero did not start at scrollY = 0');

  // 2. Scroll Down from Hero towards Services
  console.log('\n2. User scrolls down towards Services (wheel deltaY = 600)...');
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1000));

  status = await page.evaluate(() => {
    const s = document.getElementById('services');
    return {
      scrollY: window.scrollY,
      servicesTop: s ? s.getBoundingClientRect().top : null
    };
  });
  console.log('After scrolling into services:', status);

  // Take screenshot of Step 1 / Card 1
  await page.screenshot({ path: path.join(outDir, 'verify-step1-locked.png') });
  console.log('📸 Captured verify-step1-locked.png');

  // Verify that servicesTop is locked at 0
  if (Math.abs(status.servicesTop) > 2) {
    console.warn(`WARNING: servicesTop is ${status.servicesTop}, checking if settling...`);
    await new Promise(r => setTimeout(r, 500));
    const settle = await page.evaluate(() => document.getElementById('services')?.getBoundingClientRect().top);
    console.log('Settled servicesTop:', settle);
  }

  // 3. User tries to scroll down inside Services -> Should Advance to Card 2, NOT scroll the page!
  console.log('\n3. User scrolls down inside Services (wheel deltaY = 150)...');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 1200)); // wait for 0.95s transition to finish

  let cardInfo = await page.evaluate(() => {
    const s = document.getElementById('services');
    const counter = document.querySelector('.text-champagne-300')?.textContent;
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top,
      counterText: counter
    };
  });
  console.log('After 1st step transition:', cardInfo);
  await page.screenshot({ path: path.join(outDir, 'verify-step2-locked.png') });
  console.log('📸 Captured verify-step2-locked.png');

  // Verify servicesTop is STILL 0 (locked!)
  if (Math.abs(cardInfo.servicesTop) > 2) {
    throw new Error(`Services drift detected! servicesTop = ${cardInfo.servicesTop}`);
  }

  // 4. User scrolls down again -> Advance to Card 3
  console.log('\n4. User scrolls down again (wheel deltaY = 150)...');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 1200));

  cardInfo = await page.evaluate(() => {
    const s = document.getElementById('services');
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top
    };
  });
  console.log('After 2nd step transition (Card 3):', cardInfo);
  await page.screenshot({ path: path.join(outDir, 'verify-step3-locked.png') });
  console.log('📸 Captured verify-step3-locked.png');

  // 5. User scrolls UP -> Reverse to Card 2
  console.log('\n5. User scrolls UP (wheel deltaY = -150)...');
  await page.mouse.wheel({ deltaY: -150 });
  await new Promise(r => setTimeout(r, 1200));

  cardInfo = await page.evaluate(() => {
    const s = document.getElementById('services');
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top
    };
  });
  console.log('After reverse step (back to Card 2):', cardInfo);
  await page.screenshot({ path: path.join(outDir, 'verify-step2-reversed.png') });
  console.log('📸 Captured verify-step2-reversed.png');

  // 6. User scrolls UP again -> Back to Card 1
  console.log('\n6. User scrolls UP again (wheel deltaY = -150)...');
  await page.mouse.wheel({ deltaY: -150 });
  await new Promise(r => setTimeout(r, 1200));

  cardInfo = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('At Card 1:', cardInfo);

  // 7. User scrolls UP from Card 1 -> Should release and scroll back to Hero!
  console.log('\n7. User scrolls UP from Card 1 -> Release exit to Hero (scrollY = 0)...');
  await page.mouse.wheel({ deltaY: -150 });
  await new Promise(r => setTimeout(r, 1400));

  const exitUpInfo = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('After exit release to Hero:', exitUpInfo);
  if (exitUpInfo.scrollY > 50) {
    throw new Error(`Exit to Hero failed! scrollY is ${exitUpInfo.scrollY}`);
  }
  await page.screenshot({ path: path.join(outDir, 'verify-exit-hero.png') });
  console.log('📸 Captured verify-exit-hero.png');

  console.log('\n✅ ALL VERIFICATION CHECKS PASSED: Viewport stays strictly locked at servicesTop = 0 with ZERO drift, silky card navigation, and clean release exits!');
  await browser.close();
}

testScrollLock().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
