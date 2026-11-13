import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testScrollScrubPopup() {
  console.log('🚀 Testing Pure Scroll Scrub with Pop-Up Animations...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    // Scroll to services
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 600));

    // Check 1: Card 01 at focal stop
    const c1 = await page.evaluate(() => {
      const v = document.querySelector('#services video');
      const cards = document.querySelectorAll('#services .will-change-transform');
      return {
        paused: v?.paused,
        currentTime: v?.currentTime,
        card0Opacity: cards[0]?.parentElement?.style.opacity,
        card1Opacity: cards[1]?.parentElement?.style.opacity
      };
    });
    console.log('State 1 (At Card 1 Stop):', c1);
    await page.screenshot({ path: path.join(outDir, 'scroll-scrub-01-card1-popup.png') });

    // Check 2: Transition phase (scroll by ~250px) -> Cards should feed out, clean video visible
    console.log('\nScrolling ~250px into transition phase...');
    await page.mouse.wheel({ deltaY: 250 });
    await new Promise(r => setTimeout(r, 400));

    const transState = await page.evaluate(() => {
      const v = document.querySelector('#services video');
      const cards = document.querySelectorAll('#services .will-change-transform');
      return {
        paused: v?.paused,
        currentTime: v?.currentTime,
        card0Opacity: cards[0]?.parentElement?.style.opacity,
        card1Opacity: cards[1]?.parentElement?.style.opacity
      };
    });
    console.log('State 2 (Mid-transition camera move):', transState);
    await page.screenshot({ path: path.join(outDir, 'scroll-scrub-02-transition-video.png') });

    // Check 3: Card 02 Arrival at focal stop (~500px total scroll from Card 1)
    console.log('\nScrolling to Card 02 focal stop...');
    await page.mouse.wheel({ deltaY: 300 });
    await new Promise(r => setTimeout(r, 600));

    const c2 = await page.evaluate(() => {
      const v = document.querySelector('#services video');
      const cards = document.querySelectorAll('#services .will-change-transform');
      return {
        currentTime: v?.currentTime,
        card0Opacity: cards[0]?.parentElement?.style.opacity,
        card1Opacity: cards[1]?.parentElement?.style.opacity
      };
    });
    console.log('State 3 (At Card 2 Stop):', c2);
    await page.screenshot({ path: path.join(outDir, 'scroll-scrub-03-card2-popup.png') });

    // Check 4: Card 03 Arrival
    console.log('\nScrolling to Card 03 focal stop...');
    await page.mouse.wheel({ deltaY: 550 });
    await new Promise(r => setTimeout(r, 600));

    const c3 = await page.evaluate(() => {
      const v = document.querySelector('#services video');
      const cards = document.querySelectorAll('#services .will-change-transform');
      return {
        currentTime: v?.currentTime,
        card1Opacity: cards[1]?.parentElement?.style.opacity,
        card2Opacity: cards[2]?.parentElement?.style.opacity
      };
    });
    console.log('State 4 (At Card 3 Stop):', c3);
    await page.screenshot({ path: path.join(outDir, 'scroll-scrub-04-card3-popup.png') });

    // Check 5: Reverse scroll test
    console.log('\nReversing scroll up by 550px...');
    await page.mouse.wheel({ deltaY: -550 });
    await new Promise(r => setTimeout(r, 600));

    const revState = await page.evaluate(() => {
      const v = document.querySelector('#services video');
      return { currentTime: v?.currentTime };
    });
    console.log('State 5 (After Reverse Scroll UP):', revState);
    await page.screenshot({ path: path.join(outDir, 'scroll-scrub-05-reversed.png') });

    console.log('✅ Audit completed successfully!');
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
}

testScrollScrubPopup();
