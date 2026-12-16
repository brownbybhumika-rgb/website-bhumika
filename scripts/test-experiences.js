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
  
  // Click navbar 'EXPERIENCES'
  const navLink = await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a, button')).find(el => el.textContent.trim() === 'EXPERIENCES');
    if (a) { 
      a.click(); 
      return true; 
    }
    const sec = document.getElementById('experiences');
    if (sec) {
      window.scrollTo(0, sec.offsetTop);
      return 'scrolled';
    }
    return false;
  });
  console.log('Navigated to EXPERIENCES:', navLink);
  await new Promise(r => setTimeout(r, 1500));

  await page.screenshot({ path: path.join(outDir, 'experiences-section-view.png') });

  // Scroll card into view
  const cards = await page.$$('#experiences .group');
  console.log('Found cards:', cards.length);
  if (cards.length > 0) {
    await page.evaluate(() => {
      const card = document.querySelector('#experiences .group');
      if (card) card.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await new Promise(r => setTimeout(r, 1000));

    const box = await cards[0].boundingBox();
    console.log('Card 0 box in viewport:', box);
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
      await new Promise(r => setTimeout(r, 2000));
      
      const vState = await page.evaluate(() => {
        const v = document.querySelector('#experiences video');
        return {
          hasVideo: !!v,
          paused: v ? v.paused : null,
          currentTime: v ? v.currentTime : null,
          readyState: v ? v.readyState : null,
          opacity: v ? window.getComputedStyle(v).opacity : null
        };
      });
      console.log('Video state after hover:', vState);
      await page.screenshot({ path: path.join(outDir, 'experiences-card-hover.png') });
    }
  }

  await browser.close();
  console.log('Done!');
})();
