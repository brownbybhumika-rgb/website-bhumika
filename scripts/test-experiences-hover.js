import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

async function testExperiencesHover() {
  console.log('🚀 Testing Signature Experiences Hover Video...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // Scroll to experiences section
  await page.evaluate(() => {
    const el = document.getElementById('experiences');
    if (el) el.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 1200));

  // Take screenshot before hover
  await page.screenshot({ path: path.join(outDir, 'experiences-idle.png') });
  console.log('📸 Captured experiences-idle.png');

  // Find the first experience card
  const card = await page.$('#experiences .group');
  if (!card) throw new Error('Experience card not found!');

  // Hover over the card
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
  console.log('Hovering over Card 1...');
  await new Promise(r => setTimeout(r, 1500));

  // Check video state
  const videoState = await page.evaluate(() => {
    const video = document.querySelector('#experiences video');
    return {
      hasVideo: !!video,
      paused: video ? video.paused : null,
      currentTime: video ? video.currentTime : null,
      src: video ? video.currentSrc || video.src : null
    };
  });
  console.log('Video state on hover:', videoState);

  // Take screenshot during hover
  await page.screenshot({ path: path.join(outDir, 'experiences-hovered.png') });
  console.log('📸 Captured experiences-hovered.png');

  // Move away
  await page.mouse.move(10, 10);
  await new Promise(r => setTimeout(r, 800));

  const afterState = await page.evaluate(() => {
    const video = document.querySelector('#experiences video');
    return {
      paused: video ? video.paused : null
    };
  });
  console.log('Video state after mouse leave:', afterState);

  await browser.close();
  console.log('✅ Signature Experiences hover test complete!');
}

testExperiencesHover().catch(console.error);
