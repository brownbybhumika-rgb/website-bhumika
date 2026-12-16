import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function verifyLiveClean() {
  console.log('🌐 Verifying Live Cloudflare Pages with badges removed...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('https://bhumika-beauty-salon.pages.dev', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1500));

  const check = await page.evaluate(() => {
    const stepBadge = Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('STEP 0'));
    const scrollStepText = Array.from(document.querySelectorAll('span')).find(s => s.textContent.trim() === 'SCROLL STEP');
    return {
      hasStepBadge: !!stepBadge,
      hasScrollStepText: !!scrollStepText
    };
  });

  console.log('Live Check result:', check);
  await browser.close();
}

verifyLiveClean().catch(console.error);
