import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  console.log('🚀 Launching Chrome at:', chromePath);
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
    console.log('\n--- Testing Desktop (1920x1080) ---');
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll down to Services section
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '06-desktop-clubbed-services.png') });
    console.log('📸 Captured 06-desktop-clubbed-services.png');

    // Click to expand the first card's sub-services accordion
    await page.evaluate(() => {
      const expandButtons = Array.from(document.querySelectorAll('#services button'));
      const viewRatesBtn = expandButtons.find(b => b.textContent.includes('Services & Rates'));
      if (viewRatesBtn) viewRatesBtn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '06b-desktop-clubbed-expanded.png') });
    console.log('📸 Captured 06b-desktop-clubbed-expanded.png');

    // Scroll to see second row of clubbed cards (Color, Nashi, Skin, Men, Waxing)
    await page.evaluate(() => {
      window.scrollBy({ top: 600, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '06c-desktop-clubbed-row2.png') });
    console.log('📸 Captured 06c-desktop-clubbed-row2.png');

    // Test Full Rate Card Table View toggle
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('#services button'));
      const tableBtn = buttons.find(b => b.getAttribute('aria-label') === 'Full Rate Card Table View');
      if (tableBtn) tableBtn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '06d-desktop-full-rate-card-table.png') });
    console.log('📸 Captured 06d-desktop-full-rate-card-table.png');

    // 2. Mobile iPhone 14/15 Test (390x844)
    console.log('\n--- Testing Mobile (390x844) ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    // Scroll to mobile services
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: path.join(outDir, '11-mobile-clubbed-services.png') });
    console.log('📸 Captured 11-mobile-clubbed-services.png');

    // Check for horizontal overflow on mobile
    const overflowInfo = await page.evaluate(() => {
      const docWidth = document.documentElement.offsetWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      return {
        viewportWidth: window.innerWidth,
        docWidth,
        scrollWidth,
        hasHorizontalOverflow: scrollWidth > window.innerWidth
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

run();
