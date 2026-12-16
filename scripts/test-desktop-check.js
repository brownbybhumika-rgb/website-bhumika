import puppeteer from 'puppeteer-core';
import path from 'path';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('unlock-services-scroll'));
    const exp = document.getElementById('experiences');
    if (exp) window.scrollTo(0, exp.offsetTop);
  });
  await new Promise(r => setTimeout(r, 1200));

  const check = await page.evaluate(() => {
    const desktopGrid = document.querySelector('#experiences .hidden.md\\:grid');
    const mobileStack = document.querySelector('#experiences .block.md\\:hidden');
    return {
      desktopGridVisible: desktopGrid ? window.getComputedStyle(desktopGrid).display !== 'none' : false,
      mobileStackHidden: mobileStack ? window.getComputedStyle(mobileStack).display === 'none' : false
    };
  });
  console.log('Desktop responsive check:', check);

  // Hover over card 1 on desktop
  const desktopCard = await page.$('#experiences .hidden.md\\:grid .group');
  if (desktopCard) {
    await desktopCard.hover();
    await new Promise(r => setTimeout(r, 1200));
    const vState = await page.evaluate((el) => {
      const v = el.querySelector('video');
      return {
        paused: v ? v.paused : null,
        opacity: v ? window.getComputedStyle(v).opacity : null
      };
    }, desktopCard);
    console.log('Desktop Card 1 hover state:', vState);
  }

  await page.screenshot({ path: path.resolve('screenshots/desktop-grid-verified.png') });
  await browser.close();
  console.log('✅ Desktop verification complete!');
})();
