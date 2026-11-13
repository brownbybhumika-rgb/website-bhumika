import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testPinnedTimeline() {
  console.log('🚀 Testing Pinned GSAP Scrubbing Timeline for Services Deck...');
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
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1500));

    // Scroll to Services section top
    await page.evaluate(() => {
      const el = document.getElementById('services');
      if (el) window.scrollTo({ top: el.offsetTop, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    const initialInfo = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      const el = document.getElementById('services');
      return {
        activeText,
        servicesTop: el?.getBoundingClientRect().top,
        inView: window.scrollY
      };
    });
    console.log('State 1 (Top of Services):', initialInfo);
    await page.screenshot({ path: path.join(outDir, 'pinned-01-card1.png') });
    console.log('📸 Captured pinned-01-card1.png');

    // Scroll down 600px into the pinned track
    await page.evaluate(() => {
      window.scrollBy({ top: 600, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    const scrollInfo1 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      const pinTarget = document.querySelector('#services > div');
      return {
        activeText,
        pinTargetTop: pinTarget?.getBoundingClientRect().top,
        scrollY: window.scrollY
      };
    });
    console.log('State 2 (Scrolled 600px into pin):', scrollInfo1);
    await page.screenshot({ path: path.join(outDir, 'pinned-02-card2.png') });
    console.log('📸 Captured pinned-02-card2.png');

    // Scroll down another 600px into Card 3
    await page.evaluate(() => {
      window.scrollBy({ top: 600, behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    const scrollInfo2 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText, scrollY: window.scrollY };
    });
    console.log('State 3 (Scrolled to Card 3):', scrollInfo2);
    await page.screenshot({ path: path.join(outDir, 'pinned-03-card3.png') });
    console.log('📸 Captured pinned-03-card3.png');

    // Check errors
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

testPinnedTimeline();
