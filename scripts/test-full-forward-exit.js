import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testFullForwardExit() {
  console.log('🚀 Testing Step Navigation to Card 9 and Downward Exit to Experiences...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Enter Services from Hero
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  // Wait for initial entry transition (1.05s) to complete
  await new Promise(r => setTimeout(r, 1500));

  console.log('Entered Services, now cycling through Cards 1 to 9...');
  for (let step = 1; step <= 8; step++) {
    await page.mouse.wheel({ deltaY: 150 });
    await new Promise(r => setTimeout(r, 1200));
    const info = await page.evaluate(() => {
      const s = document.getElementById('services');
      return {
        scrollY: window.scrollY,
        servicesTop: s?.getBoundingClientRect().top
      };
    });
    console.log(`Step ${step} reached:`, info);
    if (Math.abs(info.servicesTop) > 2) {
      throw new Error(`Drift detected at step ${step}! servicesTop = ${info.servicesTop}`);
    }
  }

  // Verify we are at Card 9 (last card)
  await page.screenshot({ path: path.join(outDir, 'verify-step9-card.png') });
  console.log('📸 Captured verify-step9-card.png');

  // Now, one more scroll down at Card 9 -> Should release and smoothly exit to #experiences!
  console.log('\nUser scrolls down from Card 9 -> Unpin and exit to #experiences...');
  await page.mouse.wheel({ deltaY: 200 });
  await new Promise(r => setTimeout(r, 2000));

  const exitDownInfo = await page.evaluate(() => {
    const exp = document.getElementById('experiences');
    const s = document.getElementById('services');
    return {
      scrollY: window.scrollY,
      servicesTop: s?.getBoundingClientRect().top,
      experiencesTop: exp?.getBoundingClientRect().top
    };
  });
  console.log('After exit down:', exitDownInfo);

  if (exitDownInfo.scrollY <= 950) {
    throw new Error(`Downward exit failed! scrollY is still ${exitDownInfo.scrollY}`);
  }

  await page.screenshot({ path: path.join(outDir, 'verify-exit-experiences.png') });
  console.log('📸 Captured verify-exit-experiences.png');
  console.log('✅ DOWNWARD RELEASE TO #experiences VERIFIED SUCCESSFULLY!');

  await browser.close();
}

testFullForwardExit().catch((err) => {
  console.error('❌ Downward exit test failed:', err);
  process.exit(1);
});
