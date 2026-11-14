import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testHeroVideoCompletion() {
  console.log('🚀 Testing Hero Section Video Completion & Cinematic Auto-Scroll...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  console.log('1. Page loaded at Hero. Fast-forwarding video to 9.7s (near end of 9.96s)...');
  await page.evaluate(() => {
    const video = document.querySelector('#transformation video');
    if (video) {
      video.currentTime = 9.7;
    }
  });

  // Wait 1.5 seconds for handleTransformationComplete to fire and begin transition
  console.log('2. Waiting for video to finish and trigger handleTransformationComplete...');
  await new Promise(r => setTimeout(r, 1200));

  const curtainInfo = await page.evaluate(() => {
    const curtain = document.querySelector('.animate-ping')?.closest('div');
    return {
      curtainVisible: !!curtain,
      scrollY: window.scrollY
    };
  });
  console.log('Transition curtain state:', curtainInfo);
  await page.screenshot({ path: path.join(outDir, 'verify-hero-transition-curtain.png') });
  console.log('📸 Captured verify-hero-transition-curtain.png');

  // Wait 1.5 more seconds for smooth scroll to land on #services
  console.log('3. Waiting for smooth auto-scroll to arrive at #services...');
  await new Promise(r => setTimeout(r, 1500));

  const landedInfo = await page.evaluate(() => {
    const s = document.getElementById('services');
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top
    };
  });
  console.log('Landed at Services:', landedInfo);
  await page.screenshot({ path: path.join(outDir, 'verify-landed-services.png') });
  console.log('📸 Captured verify-landed-services.png');

  if (Math.abs(landedInfo.servicesTop) > 2) {
    throw new Error(`Failed to land cleanly at Services! servicesTop is ${landedInfo.servicesTop}`);
  }

  console.log('✅ HERO TRANSFORMATION AUTO-SCROLL TO SERVICES VERIFIED SUCCESSFULLY!');
  await browser.close();
}

testHeroVideoCompletion().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
