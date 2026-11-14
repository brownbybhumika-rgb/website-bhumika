import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testCleanServices() {
  console.log('🚀 Testing Services with Extra Badges Removed...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Scroll to Services
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1500));

  const check = await page.evaluate(() => {
    const stepBadge = Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('STEP 0'));
    const verticalSidebar = document.querySelector('[writing-mode\\:vertical-rl], [style*="writing-mode: vertical-rl"]');
    const scrollStepText = Array.from(document.querySelectorAll('span')).find(s => s.textContent.trim() === 'SCROLL STEP');
    return {
      hasStepBadge: !!stepBadge,
      hasVerticalSidebar: !!verticalSidebar,
      hasScrollStepText: !!scrollStepText
    };
  });

  console.log('Extra elements check:', check);
  if (check.hasStepBadge || check.hasVerticalSidebar || check.hasScrollStepText) {
    throw new Error('Extra elements are still present!');
  }

  await page.screenshot({ path: path.join(outDir, 'clean-services-section.png') });
  console.log('📸 Captured clean-services-section.png');
  console.log('✅ ALL REQUESTED EXTRA ELEMENTS SUCCESSFULLY REMOVED!');

  await browser.close();
}

testCleanServices().catch(console.error);
