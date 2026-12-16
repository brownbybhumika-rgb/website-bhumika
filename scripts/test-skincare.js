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
  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  
  // Find card 1 (which is 02 Hydra & Korean Glass Glow)
  const cards = await page.$$('#experiences .group');
  console.log('Found cards:', cards.length);
  
  if (cards.length >= 2) {
    const skinCard = cards[1];
    await page.evaluate((el) => {
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, skinCard);
    await new Promise(r => setTimeout(r, 1000));

    // Capture idle state
    await page.screenshot({ path: path.join(outDir, 'skincare-card-idle.png') });
    console.log('📸 Captured skincare-card-idle.png');

    // Hover over skincare card
    console.log('Hovering over skincare card...');
    await skinCard.hover();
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
    }, skinCard);
    console.log('Skincare video state after hover:', vState);

    await page.screenshot({ path: path.join(outDir, 'skincare-card-hover.png') });
    console.log('📸 Captured skincare-card-hover.png');
  }

  await browser.close();
  console.log('Done testing Skincare Card!');
})();
