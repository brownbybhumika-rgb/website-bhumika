import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function verifyLiveCentered() {
  console.log('🌐 Verifying Live Centered Cards on https://bhumika-beauty-salon.pages.dev ...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('https://bhumika-beauty-salon.pages.dev', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  // Scroll to services
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1500));

  const check = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('#services .will-change-transform > div'));
    const visibleCard = cards.find(c => {
      const parent = c.closest('.will-change-transform');
      return parent && parseFloat(window.getComputedStyle(parent).opacity) > 0.5;
    });

    if (!visibleCard) return null;
    const rect = visibleCard.getBoundingClientRect();
    const vw = window.innerWidth;
    const leftMargin = rect.left;
    const rightMargin = vw - rect.right;
    return {
      title: visibleCard.querySelector('h3')?.textContent,
      leftMargin,
      rightMargin,
      diff: Math.abs(leftMargin - rightMargin),
      isCentered: Math.abs(leftMargin - rightMargin) < 15
    };
  });

  console.log('Live Production Center Check:', check);
  await browser.close();
}

verifyLiveCentered().catch(console.error);
