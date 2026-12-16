import puppeteer from 'puppeteer-core';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function testLiveProduction() {
  console.log('🌐 Testing Live Cloudflare Pages: https://bhumika-beauty-salon.pages.dev ...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('https://bhumika-beauty-salon.pages.dev', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  let info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('Production Hero:', info);

  // Scroll down to Services
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1200));

  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('Production after scroll to Services:', info);

  // Advance card 1 -> 2
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 1200));

  info = await page.evaluate(() => ({
    scrollY: window.scrollY,
    servicesTop: document.getElementById('services')?.getBoundingClientRect().top
  }));
  console.log('Production after advance step:', info);

  await browser.close();
}

testLiveProduction().catch(console.error);