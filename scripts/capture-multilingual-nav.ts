import { chromium } from 'playwright'
import path from 'node:path'

async function run() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })

  const languages = [
    { code: 'zh', filename: 'verified-nav-zh.png' },
    { code: 'en', filename: 'verified-nav-en.png' },
    { code: 'vi', filename: 'verified-nav-vi.png' }
  ]

  for (const lang of languages) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 400 } })
    await context.addCookies([{ name: 'ic_site_locale', value: lang.code, domain: '127.0.0.1', path: '/' }])
    const page = await context.newPage()
    await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
    await page.evaluate((c) => localStorage.setItem('ic_site_locale', c), lang.code)
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)

    const navTexts = await page.evaluate(() => {
      const header = document.querySelector('header')
      return header ? header.innerText.replace(/\n+/g, ' | ') : ''
    })
    console.log(`[Locale: ${lang.code}] Header text: ${navTexts}`)

    const header = page.locator('header')
    const out = path.join(artifactDir, lang.filename)
    await header.screenshot({ path: out })
    console.log(`Saved screenshot for [${lang.code}] to: ${out}`)
    await context.close()
  }

  await browser.close()
  console.log('ALL SCREENSHOTS CAPTURED SUCCESSFULLY')
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
