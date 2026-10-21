import { chromium } from 'playwright'
import path from 'node:path'

async function run() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US'
  })
  await context.addCookies([
    { name: 'ic_site_locale', value: 'en', domain: '127.0.0.1', path: '/' }
  ])

  const page = await context.newPage()
  await page.goto('http://127.0.0.1:3100/#technology', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.setItem('ic_site_locale', 'en'))
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)

  // 触发 Stage 滚动到 Technology 版块
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: 'technology' } }))
  })
  await page.waitForTimeout(1000)

  // 测量内容区在可用高度（扣除 64px 导航栏）中的绝对居中度
  const metrics = await page.evaluate(() => {
    const header = document.querySelector('.ts-header-wrap')
    const container = document.querySelector('#technology .container')
    const headerH = header ? header.getBoundingClientRect().height : 0
    const cRect = container ? container.getBoundingClientRect() : null
    return {
      windowH: window.innerHeight,
      headerH: headerH,
      contentTop: cRect ? cRect.top : 0,
      contentBottom: cRect ? cRect.bottom : 0,
      contentHeight: cRect ? cRect.height : 0,
      spaceAbove: cRect ? cRect.top - headerH : 0,
      spaceBelow: cRect ? window.innerHeight - cRect.bottom : 0
    }
  })
  console.log('Layout Metrics after centering fix:', JSON.stringify(metrics, null, 2))

  const out = path.join(artifactDir, 'verified-technology-perfect-centered.png')
  await page.screenshot({ path: out })
  console.log('Saved screenshot to:', out)

  await browser.close()
}

run()
