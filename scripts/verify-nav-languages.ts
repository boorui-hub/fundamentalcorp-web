import { chromium } from 'playwright'
import path from 'node:path'

async function run() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })

  const languages = [
    { code: 'zh', name: 'zh', filename: 'verified-nav-zh-sub.png' },
    { code: 'en', name: 'en', filename: 'verified-nav-en-sub.png' },
    { code: 'vi', name: 'vi', filename: 'verified-nav-vi-sub.png' }
  ]

  for (const lang of languages) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 750 } })
    await context.addCookies([{ name: 'ic_site_locale', value: lang.code, domain: '127.0.0.1', path: '/' }])
    const page = await context.newPage()
    await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
    await page.evaluate((c) => localStorage.setItem('ic_site_locale', c), lang.code)
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(600)

    const firstMenuBtn = page.locator('header nav button').first()
    await firstMenuBtn.hover()
    await page.waitForTimeout(500)

    const out = path.join(artifactDir, lang.filename)
    await page.locator('header').screenshot({ path: out })
    console.log(`Saved ${lang.code} nav to: ${out}`)
    await context.close()
  }

  // 移动端展开测试
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await mobileContext.addCookies([{ name: 'ic_site_locale', value: 'en', domain: '127.0.0.1', path: '/' }])
  const mobilePage = await mobileContext.newPage()
  await mobilePage.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
  await mobilePage.evaluate(() => localStorage.setItem('ic_site_locale', 'en'))
  await mobilePage.reload({ waitUntil: 'networkidle' })
  await mobilePage.waitForTimeout(600)

  const burgerBtn = mobilePage.locator('button[aria-controls="ts-mobile-navigation"]')
  await burgerBtn.click()
  await mobilePage.waitForTimeout(400)

  const productsBtn = mobilePage.locator('#ts-mobile-navigation button', { hasText: 'Products' })
  await productsBtn.click()
  await mobilePage.waitForTimeout(400)

  const mobileOut = path.join(artifactDir, 'verified-nav-mobile-en.png')
  await mobilePage.screenshot({ path: mobileOut })
  console.log(`Saved mobile EN nav to: ${mobileOut}`)

  await browser.close()
  console.log('ALL SCREENSHOTS COMPLETED')
}

run()
