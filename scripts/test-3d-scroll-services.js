import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function test3DScrollServices() {
  console.log('🚀 Launching Chrome to test Alternating 3D Scroll Services...');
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
    await new Promise(r => setTimeout(r, 1200));

    // Scroll to Services Header
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-service-01-header-and-row1.png') });
    console.log('📸 Captured 3d-service-01-header-and-row1.png');

    // Scroll down to Row 2 (Even index: Card on Left, Video on Right)
    await page.evaluate(() => {
      window.scrollBy({ top: 800, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-service-02-row2-flipped.png') });
    console.log('📸 Captured 3d-service-02-row2-flipped.png');

    // Scroll down to Row 3 (Odd index: Video on Left, Card on Right)
    await page.evaluate(() => {
      window.scrollBy({ top: 800, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '3d-service-03-row3.png') });
    console.log('📸 Captured 3d-service-03-row3.png');

    // 2. Mobile iPhone 14/15 Test (390x844)
    console.log('\n--- Mobile 390x844 ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, '3d-service-mobile.png') });
    console.log('📸 Captured 3d-service-mobile.png');

    // Check for horizontal overflow on mobile
    const overflowInfo = await page.evaluate(() => {
      return {
        viewportWidth: window.innerWidth,
        docWidth: document.documentElement.offsetWidth,
        scrollWidth: document.documentElement.scrollWidth,
        hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    console.log('📱 Mobile Overflow Audit:', overflowInfo);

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

test3DScrollServices();
