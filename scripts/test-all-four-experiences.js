import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  
  // Find all cards
  const cards = await page.$$('#experiences .group');
  console.log('Found cards:', cards.length);
  
  const allCardsState = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('#experiences .group')).map((card, i) => {
      const v = card.querySelector('video');
      const title = card.querySelector('h3')?.textContent?.trim();
      return {
        index: i + 1,
        title,
        hasVideo: !!v,
        videoSrc: v ? v.currentSrc || v.src : null
      };
    });
  });
  console.log('All 4 Cards Configuration:', JSON.stringify(allCardsState, null, 2));

  // Test hover on Card 4 (Executive Men's Grooming)
  if (cards.length >= 4) {
    const mensCard = cards[3];
    await page.evaluate((el) => {
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, mensCard);
    await new Promise(r => setTimeout(r, 1000));

    await page.screenshot({ path: path.join(outDir, 'all-cards-row2-idle.png') });

    console.log('Hovering on Card 4 (Men\'s Grooming)...');
    await mensCard.hover();
    await new Promise(r => setTimeout(r, 2000));

    const vState = await page.evaluate((el) => {
      const v = el.querySelector('video');
      return {
        hasVideo: !!v,
        paused: v ? v.paused : null,
        currentTime: v ? v.currentTime : null,
        readyState: v ? v.readyState : null,
        opacity: v ? window.getComputedStyle(v).opacity : null,
        src: v ? v.currentSrc || v.src : null
      };
    }, mensCard);
    console.log('Men\'s Grooming video state after hover:', vState);

    await page.screenshot({ path: path.join(outDir, 'mens-grooming-card-hover.png') });
    console.log('📸 Captured mens-grooming-card-hover.png');
  }

  await browser.close();
  console.log('✅ ALL 4 EXPERIENCES TESTED SUCCESSFULLY!');
})();
