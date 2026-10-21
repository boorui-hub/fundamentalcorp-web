import { chromium } from 'playwright';
import path from 'path';

(async () => {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075';
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Switch to CTA panel via stage:goto
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: 'cta' } }));
  });
  await page.waitForTimeout(1000);

  const ctaMetrics = await page.evaluate(() => {
    const p = document.querySelector('.panel[data-panel-id="cta"]');
    const card = p ? p.querySelector('.max-w-6xl') : null;
    const bbox = card ? card.getBoundingClientRect() : null;
    return {
      windowH: window.innerHeight,
      panelScrollH: p ? p.scrollHeight : null,
      panelClientH: p ? p.clientHeight : null,
      cardTop: bbox ? bbox.top : null,
      cardBottom: bbox ? bbox.bottom : null,
      cardH: bbox ? bbox.height : null,
      cardW: bbox ? bbox.width : null
    };
  });
  console.log('CTA panel metrics:', ctaMetrics);

  const ctaShot = path.join(artifactDir, 'verified-cta-standalone-enlarged.png');
  await page.screenshot({ path: ctaShot });
  console.log('Saved CTA screenshot to:', ctaShot);

  // Switch to Footer panel via stage:goto
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: 'footer' } }));
  });
  await page.waitForTimeout(1000);

  const footerMetrics = await page.evaluate(() => {
    const p = document.querySelector('.panel[data-panel-id="footer"]');
    return {
      windowH: window.innerHeight,
      panelScrollH: p ? p.scrollHeight : null,
      panelClientH: p ? p.clientHeight : null
    };
  });
  console.log('Footer panel metrics:', footerMetrics);

  const footerShot = path.join(artifactDir, 'verified-footer-standalone-centered.png');
  await page.screenshot({ path: footerShot });
  console.log('Saved Footer screenshot to:', footerShot);

  await browser.close();
})();
