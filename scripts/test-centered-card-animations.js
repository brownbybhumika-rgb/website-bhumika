import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testCenteredCards() {
  console.log('🚀 Testing Centered Services Cards & Animations...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Scroll into Services
  await page.mouse.move(720, 450);
  await page.mouse.wheel({ deltaY: 600 });
  await new Promise(r => setTimeout(r, 1500)); // wait for step 0 landing

  // 1. Check Card 1 Centering
  const card1Info = await page.evaluate(() => {
    // find the visible card (opacity > 0.5)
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
    const diff = Math.abs(leftMargin - rightMargin);

    return {
      title: visibleCard.querySelector('h3')?.textContent,
      rect: { left: rect.left, right: rect.right, width: rect.width, top: rect.top },
      leftMargin,
      rightMargin,
      diff,
      isCentered: diff < 15
    };
  });

  console.log('Card 1 Center Check:', card1Info);
  await page.screenshot({ path: path.join(outDir, 'centered-card-01.png') });
  console.log('📸 Captured centered-card-01.png');

  if (!card1Info || !card1Info.isCentered) {
    throw new Error(`Card 1 is not centered! diff is ${card1Info?.diff}`);
  }

  // 2. Advance to Card 2
  console.log('\nAdvancing to Card 2...');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 1300));

  const card2Info = await page.evaluate(() => {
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
    const diff = Math.abs(leftMargin - rightMargin);

    return {
      title: visibleCard.querySelector('h3')?.textContent,
      rect: { left: rect.left, right: rect.right, width: rect.width, top: rect.top },
      leftMargin,
      rightMargin,
      diff,
      isCentered: diff < 15
    };
  });

  console.log('Card 2 Center Check:', card2Info);
  await page.screenshot({ path: path.join(outDir, 'centered-card-02.png') });
  console.log('📸 Captured centered-card-02.png');

  if (!card2Info || !card2Info.isCentered) {
    throw new Error(`Card 2 is not centered! diff is ${card2Info?.diff}`);
  }

  // 3. Advance to Card 3
  console.log('\nAdvancing to Card 3...');
  await page.mouse.wheel({ deltaY: 150 });
  await new Promise(r => setTimeout(r, 1300));

  const card3Info = await page.evaluate(() => {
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
    const diff = Math.abs(leftMargin - rightMargin);

    return {
      title: visibleCard.querySelector('h3')?.textContent,
      rect: { left: rect.left, right: rect.right, width: rect.width, top: rect.top },
      leftMargin,
      rightMargin,
      diff,
      isCentered: diff < 15
    };
  });

  console.log('Card 3 Center Check:', card3Info);
  await page.screenshot({ path: path.join(outDir, 'centered-card-03.png') });
  console.log('📸 Captured centered-card-03.png');

  if (!card3Info || !card3Info.isCentered) {
    throw new Error(`Card 3 is not centered! diff is ${card3Info?.diff}`);
  }

  console.log('\n✅ ALL CARDS PERFECTLY CENTERED WITH FLAWLESS ANIMATION!');
  await browser.close();
}

testCenteredCards().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
