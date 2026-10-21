import { chromium } from 'playwright';
import path from 'path';

(async () => {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075';
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  console.log('Navigating to http://127.0.0.1:3100/ ...');
  await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Check stage panels
  const stageInfo = await page.evaluate(() => {
    const panels = Array.from(document.querySelectorAll('.panel')).map(p => ({
      id: p.getAttribute('data-panel-id'),
      title: p.querySelector('h2, h1, span')?.textContent?.trim()
    }));
    return { panels, count: panels.length };
  });
  console.log('Stage panels count:', stageInfo.count);
  console.log('Panel IDs:', stageInfo.panels.map(p => p.id));

  // Switch to CTA panel
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: 'cta' } }));
  });
  await page.waitForTimeout(2000);

  const containerMetrics = await page.evaluate(() => {
    const p = document.querySelector('.panel[data-panel-id="cta"]');
    const video = document.querySelector('#footer-bg-video');
    const ctaBadge = Array.from(p ? p.querySelectorAll('*') : []).find(el => el.textContent?.includes('START A CONVERSATION'));
    const footerLogo = p ? p.querySelector('img[alt*="Logo"], svg, .font-mono') : null;
    const copyright = Array.from(p ? p.querySelectorAll('*') : []).find(el => el.textContent?.includes('IC Semiconductor'));

    return {
      windowH: window.innerHeight,
      panelScrollH: p ? p.scrollHeight : null,
      panelClientH: p ? p.clientHeight : null,
      hasVideo: !!video,
      videoSrc: video ? video.getAttribute('src') : null,
      videoPaused: video ? video.paused : null,
      hasCtaBadge: !!ctaBadge,
      hasCopyright: !!copyright
    };
  });
  console.log('Container metrics:', containerMetrics);

  const shotPath = path.join(artifactDir, 'verified-merged-cta-footer-earth.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved merged container screenshot to:', shotPath);

  await browser.close();
})();
