import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testSmoothStack() {
  console.log('🚀 Launching Chrome to test Discrete Smooth 3D Card Stack...');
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

    // Scroll to Services section
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    // Check Card 01 active
    const card1Info = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      const video = document.querySelector('#services video');
      return {
        activeText,
        videoSrc: video?.currentSrc,
        videoPlaying: !video?.paused,
        videoTime: video?.currentTime
      };
    });
    console.log('State 1 (Initial):', card1Info);
    await page.screenshot({ path: path.join(outDir, 'smooth-stack-01-card1.png') });
    console.log('📸 Captured smooth-stack-01-card1.png');

    // Perform Wheel Scroll DOWN over the section
    console.log('\nSimulating Wheel Scroll Down...');
    const sectionBox = await page.evaluate(() => {
      const el = document.getElementById('services');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });

    await page.mouse.move(sectionBox.x, sectionBox.y);
    await page.mouse.wheel({ deltaY: 120 });
    // Wait for the 650ms smooth transition
    await new Promise(r => setTimeout(r, 800));

    const card2Info = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      const video = document.querySelectorAll('#services video')[1];
      return {
        activeText,
        videoSrc: video?.currentSrc,
        videoPlaying: !video?.paused,
        videoTime: video?.currentTime
      };
    });
    console.log('State 2 (After 1 scroll down):', card2Info);
    await page.screenshot({ path: path.join(outDir, 'smooth-stack-02-card2.png') });
    console.log('📸 Captured smooth-stack-02-card2.png');

    // Perform 2nd Wheel Scroll DOWN to advance to Card 3
    console.log('\nSimulating 2nd Wheel Scroll Down...');
    await page.mouse.wheel({ deltaY: 120 });
    await new Promise(r => setTimeout(r, 800));

    const card3Info = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      const video = document.querySelectorAll('#services video')[2];
      return {
        activeText,
        videoSrc: video?.currentSrc,
        videoPlaying: !video?.paused,
        videoTime: video?.currentTime
      };
    });
    console.log('State 3 (After 2nd scroll down):', card3Info);
    await page.screenshot({ path: path.join(outDir, 'smooth-stack-03-card3.png') });
    console.log('📸 Captured smooth-stack-03-card3.png');

    // Perform Wheel Scroll UP to reverse ("get it back as well")
    console.log('\nSimulating Wheel Scroll Up (Reverse)...');
    await page.mouse.wheel({ deltaY: -120 });
    await new Promise(r => setTimeout(r, 800));

    const reverseInfo = await page.evaluate(() => {
      const activeText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { activeText };
    });
    console.log('State 4 (After scroll UP reverse):', reverseInfo);
    await page.screenshot({ path: path.join(outDir, 'smooth-stack-04-reversed-card2.png') });
    console.log('📸 Captured smooth-stack-04-reversed-card2.png');

    // 2. Mobile Responsive Test (390x844)
    console.log('\n--- Mobile 390x844 ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, 'smooth-stack-mobile.png') });
    console.log('📸 Captured smooth-stack-mobile.png');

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

testSmoothStack();
