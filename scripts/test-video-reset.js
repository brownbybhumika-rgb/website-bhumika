import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testVideoReset() {
  console.log('🚀 Launching Chrome to test video auto-reset on scroll up...');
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

    // Step 1: Check initial stage
    const initialStatus = await page.evaluate(() => {
      const v = document.querySelector('video');
      const stageEl = document.querySelector('#transformation h1');
      return {
        currentTime: v ? v.currentTime : null,
        paused: v ? v.paused : null,
        stageTitle: stageEl ? stageEl.textContent : null
      };
    });
    console.log('📍 Initial Status on Landing:', initialStatus);

    // Step 2: Simulate video reaching completion
    await page.evaluate(() => {
      const v = document.querySelector('video');
      if (v) v.currentTime = 9.8;
    });
    await new Promise(r => setTimeout(r, 1800)); // wait for auto-transition down to About

    const scrolledDownStatus = await page.evaluate(() => {
      const v = document.querySelector('video');
      return {
        scrollY: window.scrollY,
        currentTime: v ? v.currentTime : null,
        paused: v ? v.paused : null
      };
    });
    console.log('📍 Status after Video Completion & Glide to About:', scrolledDownStatus);
    await page.screenshot({ path: path.join(outDir, 'reset-test-01-scrolled-down.png') });

    // Step 3: User scrolls back UP to top
    console.log('⬆️ User scrolls back up to top (scrollY = 0)...');
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
    });
    await new Promise(r => setTimeout(r, 600));

    // Step 4: Verify video has reset to initial stage
    const resetStatus = await page.evaluate(() => {
      const v = document.querySelector('video');
      const stageEl = document.querySelector('#transformation h1');
      const stageKicker = document.querySelector('#transformation span');
      return {
        scrollY: window.scrollY,
        currentTime: v ? v.currentTime : null,
        paused: v ? v.paused : null,
        stageTitle: stageEl ? stageEl.textContent : null
      };
    });
    console.log('✨ Status after Scrolling back UP to Top:', resetStatus);
    await page.screenshot({ path: path.join(outDir, 'reset-test-02-scrolled-up-reset.png') });

    if (resetStatus.currentTime < 2 && resetStatus.stageTitle === 'Natural Grace') {
      console.log('🎉 SUCCESS: Video successfully reset to initial stage (t = 0, Natural Grace) on scroll up!');
    } else {
      console.error('⚠️ Reset verification failed. Details:', resetStatus);
    }

  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    await browser.close();
  }
}

testVideoReset();
