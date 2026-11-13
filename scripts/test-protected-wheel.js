import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testProtectedWheel() {
  console.log('🚀 Testing Protected Wheel 3D Card Deck...');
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
    await new Promise(r => setTimeout(r, 1200));

    // Scroll smoothly to services section
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    // State 1: Card 01
    const s1 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText, scrollY: window.scrollY };
    });
    console.log('State 1 (At Card 1):', s1);
    await page.screenshot({ path: path.join(outDir, 'fixed-deck-01-card1.png') });
    console.log('📸 Captured fixed-deck-01-card1.png');

    // Simulate Wheel Scroll Down on window
    console.log('\nSimulating Wheel Scroll Down...');
    await page.mouse.wheel({ deltaY: 100 });
    await new Promise(r => setTimeout(r, 700));

    const s2 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText, scrollY: window.scrollY };
    });
    console.log('State 2 (After 1st scroll down):', s2);
    await page.screenshot({ path: path.join(outDir, 'fixed-deck-02-card2.png') });
    console.log('📸 Captured fixed-deck-02-card2.png');

    // Simulate 2nd Wheel Scroll Down
    console.log('\nSimulating 2nd Wheel Scroll Down...');
    await page.mouse.wheel({ deltaY: 100 });
    await new Promise(r => setTimeout(r, 700));

    const s3 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText, scrollY: window.scrollY };
    });
    console.log('State 3 (After 2nd scroll down):', s3);
    await page.screenshot({ path: path.join(outDir, 'fixed-deck-03-card3.png') });
    console.log('📸 Captured fixed-deck-03-card3.png');

    // Verify window.scrollY did NOT shoot to experiences
    console.log('\nVerifying scroll lock integrity:');
    if (s1.scrollY === s2.scrollY && s2.scrollY === s3.scrollY) {
      console.log('✅ Window scroll position remained locked at', s1.scrollY, 'px — did NOT shoot to next section!');
    } else {
      console.log('⚠️ Window scroll position changed:', { s1: s1.scrollY, s2: s2.scrollY, s3: s3.scrollY });
    }

    // Simulate Wheel Scroll UP to reverse
    console.log('\nSimulating Wheel Scroll Up (Reverse)...');
    await page.mouse.wheel({ deltaY: -100 });
    await new Promise(r => setTimeout(r, 700));

    const s4 = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText, scrollY: window.scrollY };
    });
    console.log('State 4 (After scroll UP reverse):', s4);
    await page.screenshot({ path: path.join(outDir, 'fixed-deck-04-reversed-card2.png') });
    console.log('📸 Captured fixed-deck-04-reversed-card2.png');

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

testProtectedWheel();
