import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testOrder() {
  console.log('🚀 Launching Chrome to verify new section ordering...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  try {
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    // Check DOM section order
    const sectionOrder = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll('section'));
      return sections.map(s => ({ id: s.id, ariaLabel: s.getAttribute('aria-label') }));
    });
    console.log('📋 On-Page Section Order:', sectionOrder);

    // 1. Capture Hero transition gliding to Services
    await page.evaluate(() => {
      const v = document.querySelector('video');
      if (v) v.currentTime = 9.8;
    });
    await new Promise(r => setTimeout(r, 1800)); // wait for auto-transition
    await page.screenshot({ path: path.join(outDir, 'order-01-hero-to-services.png') });
    console.log('📸 Captured order-01-hero-to-services.png');

    // 2. Scroll to the end to capture Philosophy ("Look Good. Feel Good. Be You.") right before footer
    await page.evaluate(() => {
      const about = document.getElementById('about');
      if (about) about.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, 'order-02-philosophy-at-last.png') });
    console.log('📸 Captured order-02-philosophy-at-last.png');

    console.log('✅ Section ordering test complete!');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await browser.close();
  }
}

testOrder();
