import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function test3DStackingCards() {
  console.log('🚀 Launching Chrome to test Pinned 3D Stacking Cards Deck...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  const consoleMessages = [];
  const errors = [];

  page.on('console', (msg) => {
    consoleMessages.push({ type: msg.type(), text: msg.text() });
  });

  page.on('pageerror', (err) => {
    errors.push(err.toString());
  });

  try {
    // 1. Desktop Test (1920x1080)
    console.log('\n--- Desktop 1920x1080 ---');
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to start of Services section (scrollY ~ 1080)
    await page.evaluate(() => {
      const services = document.getElementById('services');
      if (services) {
        window.scrollTo({ top: services.offsetTop, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-stack-01-card1-active.png') });
    console.log('📸 Captured 3d-stack-01-card1-active.png (Card 01 Active: Video Left, Card Right)');

    // Scroll to Card 02 (Creative Director: Card Left, Video Right)
    // Card 01 recedes behind into 3D depth, Card 02 rises forward
    await page.evaluate(() => {
      const services = document.getElementById('services');
      const containerTop = services.offsetTop;
      const scrollDistance = services.offsetHeight - window.innerHeight;
      window.scrollTo({ top: containerTop + (1 / 9) * scrollDistance, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-stack-02-feeding-behind-card2.png') });
    console.log('📸 Captured 3d-stack-02-feeding-behind-card2.png (Card 02 Active: Card Left, Video Right)');

    // Scroll to Card 03 (Balayage: Video Left, Card Right)
    await page.evaluate(() => {
      const services = document.getElementById('services');
      const containerTop = services.offsetTop;
      const scrollDistance = services.offsetHeight - window.innerHeight;
      window.scrollTo({ top: containerTop + (2 / 9) * scrollDistance, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-stack-03-card3-stacked.png') });
    console.log('📸 Captured 3d-stack-03-card3-stacked.png (Card 03 Active in front, Cards stacked behind)');

    // Reverse scroll back to Card 01 ("and get it back as well")
    await page.evaluate(() => {
      const services = document.getElementById('services');
      window.scrollTo({ top: services.offsetTop, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-stack-04-reversed-retrieved.png') });
    console.log('📸 Captured 3d-stack-04-reversed-retrieved.png (Card 01 retrieved back to front on reverse scroll)');

    // 2. Mobile Responsive Test (390x844)
    console.log('\n--- Mobile 390x844 ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    await page.evaluate(() => {
      const services = document.getElementById('services');
      if (services) {
        window.scrollTo({ top: services.offsetTop, behavior: 'instant' });
      }
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-stack-mobile.png') });
    console.log('📸 Captured 3d-stack-mobile.png');

    console.log('\n--- Audit Results ---');
    console.log('Total Console Messages:', consoleMessages.length);
    if (errors.length > 0) {
      console.error('❌ Page Errors Detected:', errors);
    } else {
      console.log('✅ Zero Page Errors Detected!');
    }

  } catch (err) {
    console.error('Test execution failed:', err);
  } finally {
    await browser.close();
  }
}

test3DStackingCards();
