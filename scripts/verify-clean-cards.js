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
  
  // Click EXPERIENCES in nav
  await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a')).find(el => el.textContent.trim() === 'EXPERIENCES');
    if (a) a.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Take screenshot of experiences
  await page.screenshot({ path: path.resolve('screenshots/clean-experiences-nav.png') });
  console.log('📸 Captured clean-experiences-nav.png');

  await browser.close();
  console.log('Done!');
})();
