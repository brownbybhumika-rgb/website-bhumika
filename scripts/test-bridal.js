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
  
  // Find card 2 (which is 03 The Bridal Edit)
  const cards = await page.$$('#experiences .group');
  console.log('Found cards:', cards.length);
  
  if (cards.length >= 3) {
    const bridalCard = cards[2];
    await page.evaluate((el) => {
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, bridalCard);
    await new Promise(r => setTimeout(r, 1000));

    // Capture idle state
    await page.screenshot({ path: path.join(outDir, 'bridal-card-idle.png') });
    console.log('📸 Captured bridal-card-idle.png');

    // Hover using elementHandle.hover()
    console.log('Hovering over bridal card...');
    await bridalCard.hover();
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
    }, bridalCard);
    console.log('Bridal video state after hover:', vState);

    await page.screenshot({ path: path.join(outDir, 'bridal-card-hover.png') });
    console.log('📸 Captured bridal-card-hover.png');
  }

  await browser.close();
  console.log('Done testing Bridal Card!');
})();
