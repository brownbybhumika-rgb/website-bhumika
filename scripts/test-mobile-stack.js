import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.resolve('screenshots');

(async () => {
  console.log('📱 Testing Mobile Tinder-Style Stacked Card Deck...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  const page = await browser.newPage();
  // iPhone 14 viewport
  await page.setViewport({ 
    width: 390, 
    height: 844, 
    isMobile: true, 
    hasTouch: true,
    deviceScaleFactor: 2 
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
  
  // Jump to #experiences
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('unlock-services-scroll'));
    const exp = document.getElementById('experiences');
    if (exp) {
      window.scrollTo(0, exp.offsetTop);
    }
  });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Verify Card 1 Video Auto-play on Mobile
  const initialVideoState = await page.evaluate(() => {
    // Top card in stack (stackDepth 0, z-index 30)
    const topCard = document.querySelector('#experiences .block.md\\:hidden');
    const videos = topCard ? Array.from(topCard.querySelectorAll('video')) : [];
    // Active video is the one with opacity 1 or active card
    const activeVideo = videos.find(v => window.getComputedStyle(v).opacity === '1') || videos[0];
    return {
      topCardFound: !!topCard,
      totalVideosInStack: videos.length,
      activeVideo: activeVideo ? {
        src: activeVideo.currentSrc || activeVideo.src,
        paused: activeVideo.paused,
        currentTime: activeVideo.currentTime,
        muted: activeVideo.muted,
        autoPlay: activeVideo.autoplay
      } : null
    };
  });
  console.log('Mobile Initial Video State (Card 1):', initialVideoState);

  await page.screenshot({ path: path.join(outDir, 'mobile-stack-card-1.png') });
  console.log('📸 Captured mobile-stack-card-1.png');

  // 2. Click Next Button or Swipe to advance to Card 2
  const nextBtn = await page.$('#experiences button[aria-label="Next Experience"]');
  if (nextBtn) {
    console.log('Advancing to Card 2...');
    await nextBtn.click();
    await new Promise(r => setTimeout(r, 1500));

    const card2VideoState = await page.evaluate(() => {
      const topCard = document.querySelector('#experiences .block.md\\:hidden');
      const videos = topCard ? Array.from(topCard.querySelectorAll('video')) : [];
      const activeVideo = videos.find(v => window.getComputedStyle(v).opacity === '1');
      const cardTitle = topCard ? topCard.querySelector('h3')?.textContent?.trim() : null;
      return {
        cardTitle,
        activeVideo: activeVideo ? {
          src: activeVideo.currentSrc || activeVideo.src,
          paused: activeVideo.paused,
          currentTime: activeVideo.currentTime
        } : null
      };
    });
    console.log('Mobile Card 2 State:', card2VideoState);

    await page.screenshot({ path: path.join(outDir, 'mobile-stack-card-2.png') });
    console.log('📸 Captured mobile-stack-card-2.png');
  }

  // 3. Simulate Touch Swipe to advance to Card 3
  console.log('Simulating Touch Swipe on Card 2...');
  const deck = await page.$('#experiences .block.md\\:hidden .cursor-grab');
  if (deck) {
    const box = await deck.boundingBox();
    if (box) {
      const startX = box.x + box.width * 0.7;
      const startY = box.y + box.height * 0.4;
      const endX = box.x + 20;

      await page.touchscreen.tap(startX, startY);
      // Perform swipe via touch
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(endX, startY, { steps: 10 });
      await page.mouse.up();
      await new Promise(r => setTimeout(r, 1500));
    }

    const card3State = await page.evaluate(() => {
      const topCard = document.querySelector('#experiences .block.md\\:hidden');
      const cardTitle = topCard ? topCard.querySelector('h3')?.textContent?.trim() : null;
      const videos = topCard ? Array.from(topCard.querySelectorAll('video')) : [];
      const activeVideo = videos.find(v => window.getComputedStyle(v).opacity === '1');
      return {
        cardTitle,
        activeVideo: activeVideo ? {
          src: activeVideo.currentSrc || activeVideo.src,
          paused: activeVideo.paused,
          currentTime: activeVideo.currentTime
        } : null
      };
    });
    console.log('Mobile Card 3 State after swipe:', card3State);

    await page.screenshot({ path: path.join(outDir, 'mobile-stack-card-3.png') });
    console.log('📸 Captured mobile-stack-card-3.png');
  }

  await browser.close();
  console.log('✅ Mobile Stack & Autoplay Test Complete!');
})();
