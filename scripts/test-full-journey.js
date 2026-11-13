import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testFullJourney() {
  console.log('🚀 Testing Full 10-Card Scroll Journey through #services...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=metal']
  });

  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));

    // Scroll to services
    await page.evaluate(() => {
      document.getElementById('services')?.scrollIntoView({ behavior: 'instant' });
    });
    await new Promise(r => setTimeout(r, 600));

    // Flick through all 10 cards
    for (let i = 1; i <= 9; i++) {
      await page.mouse.wheel({ deltaY: 450 });
      await new Promise(r => setTimeout(r, 400));
      const text = await page.evaluate(() => {
        return document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      });
      console.log(`Flick ${i} -> Current Card:`, text);
    }

    // Now we should be at Card 10
    const finalCard = await page.evaluate(() => {
      const expRect = document.getElementById('experiences')?.getBoundingClientRect();
      const text = document.querySelector('button[aria-label="Previous service"]')?.parentElement?.previousElementSibling?.textContent;
      return { text, expTop: expRect?.top, scrollY: window.scrollY };
    });
    console.log('\nAt End of Track (Card 10):', finalCard);
    await page.screenshot({ path: path.join(outDir, 'pinned-10-card10.png') });

    // Now flick once more to release into #experiences
    console.log('\nFlicking past Card 10 to enter #experiences...');
    await page.mouse.wheel({ deltaY: 600 });
    await new Promise(r => setTimeout(r, 600));

    const pastState = await page.evaluate(() => {
      const expRect = document.getElementById('experiences')?.getBoundingClientRect();
      return { expTop: expRect?.top, scrollY: window.scrollY };
    });
    console.log('After scrolling past Card 10 -> Experiences Top:', pastState.expTop);
    await page.screenshot({ path: path.join(outDir, 'pinned-11-experiences-entered.png') });

    if (pastState.expTop < 300) {
      console.log('✅ PASS: After Card 10, page smoothly releases and enters #experiences!');
    }

  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
}

testFullJourney();
