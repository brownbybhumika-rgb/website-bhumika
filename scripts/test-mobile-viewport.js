import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testMobileViewport() {
  console.log('📱 Testing Mobile Viewport (390x844)...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    // Scroll to services
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({ path: path.join(outDir, 'pinned-mobile-card1.png') });
    console.log('📸 Captured pinned-mobile-card1.png');

    // Touch scroll
    await page.mouse.wheel({ deltaY: 450 });
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({ path: path.join(outDir, 'pinned-mobile-card2.png') });
    console.log('📸 Captured pinned-mobile-card2.png');

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
}

testMobileViewport();
