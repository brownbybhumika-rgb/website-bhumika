import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testPinnedStickyDeck() {
  console.log('🚀 Testing Pinned Sticky 3D Deck with GSAP ScrollTrigger...');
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
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    // Scroll smoothly to services section
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 800));

    // Step 1: Initial state at Card 1
    const s1 = await page.evaluate(() => {
      const servicesEl = document.getElementById('services');
      const experiencesEl = document.getElementById('experiences');
      const servRect = servicesEl?.getBoundingClientRect();
      const expRect = experiencesEl?.getBoundingClientRect();
      const counterText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return {
        scrollY: window.scrollY,
        servTop: servRect?.top,
        servHeight: servRect?.height,
        expTop: expRect?.top,
        counterText
      };
    });
    console.log('State 1 (Card 1):', s1);
    await page.screenshot({ path: path.join(outDir, 'pinned-01-card1.png') });

    // Step 2: Scroll Down 1 (flick ~450px)
    console.log('\n--- Flick 1: Scroll Down 450px ---');
    await page.mouse.wheel({ deltaY: 450 });
    await new Promise(r => setTimeout(r, 900));

    const s2 = await page.evaluate(() => {
      const experiencesEl = document.getElementById('experiences');
      const expRect = experiencesEl?.getBoundingClientRect();
      const counterText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { scrollY: window.scrollY, expTop: expRect?.top, counterText };
    });
    console.log('State 2 (After Flick 1):', s2);
    await page.screenshot({ path: path.join(outDir, 'pinned-02-card2.png') });

    // Step 3: Scroll Down 2 (flick ~450px)
    console.log('\n--- Flick 2: Scroll Down 450px ---');
    await page.mouse.wheel({ deltaY: 450 });
    await new Promise(r => setTimeout(r, 900));

    const s3 = await page.evaluate(() => {
      const experiencesEl = document.getElementById('experiences');
      const expRect = experiencesEl?.getBoundingClientRect();
      const counterText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { scrollY: window.scrollY, expTop: expRect?.top, counterText };
    });
    console.log('State 3 (After Flick 2):', s3);
    await page.screenshot({ path: path.join(outDir, 'pinned-03-card3.png') });

    // Step 4: Scroll Down 3 (flick ~450px) — THIS WAS THE PREVIOUS FAILING STEP!
    console.log('\n--- Flick 3: Scroll Down 450px (Critical User Test) ---');
    await page.mouse.wheel({ deltaY: 450 });
    await new Promise(r => setTimeout(r, 900));

    const s4 = await page.evaluate(() => {
      const experiencesEl = document.getElementById('experiences');
      const expRect = experiencesEl?.getBoundingClientRect();
      const counterText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { scrollY: window.scrollY, expTop: expRect?.top, counterText };
    });
    console.log('State 4 (After Flick 3):', s4);
    await page.screenshot({ path: path.join(outDir, 'pinned-04-card4.png') });

    // Verify whether experiences section is visible or still thousands of px below
    if (s4.expTop > 1000) {
      console.log(`\n✅ SUCCESS: On the 3rd scroll, #experiences is still ${Math.round(s4.expTop)}px below viewport!`);
      console.log(`✅ User is securely on: ${s4.counterText}`);
    } else {
      console.error(`\n❌ LEAK: On the 3rd scroll, #experiences top is at ${s4.expTop}px!`);
    }

    // Step 5: Reverse Scroll Up (flick -450px)
    console.log('\n--- Reverse Flick: Scroll UP 450px ---');
    await page.mouse.wheel({ deltaY: -450 });
    await new Promise(r => setTimeout(r, 900));

    const s5 = await page.evaluate(() => {
      const counterText = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { scrollY: window.scrollY, counterText };
    });
    console.log('State 5 (After Reverse Scroll UP):', s5);
    await page.screenshot({ path: path.join(outDir, 'pinned-05-reversed.png') });

    console.log('\n--- Audit Summary ---');
    console.log('Console Errors:', errors.length);
    if (errors.length > 0) console.error(errors);

  } catch (err) {
    console.error('Test Execution Error:', err);
  } finally {
    await browser.close();
    console.log('🏁 Browser closed.');
  }
}

testPinnedStickyDeck();
