import { chromium } from 'playwright'
import path from 'node:path'

async function run() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  
  // 注入英文 Cookie
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    locale: 'en-US'
  })
  await context.addCookies([
    { name: 'ic_site_locale', value: 'en', domain: '127.0.0.1', path: '/' }
  ])

  const page = await context.newPage()

  // 1. 验证首页英文 Banner
  console.log('Visiting English homepage...')
  await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.setItem('ic_site_locale', 'en'))
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  const heroOut = path.join(artifactDir, 'verified-english-hero-banner.png')
  await page.screenshot({ path: heroOut })
  console.log('Saved English Hero Banner to:', heroOut)

  // 2. 验证 Footer 合规背书
  const footerOut = path.join(artifactDir, 'verified-global-footer-trust.png')
  const footer = page.locator('footer').first()
  if (await footer.isVisible()) {
    await footer.scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    await footer.screenshot({ path: footerOut })
    console.log('Saved Footer Trust to:', footerOut)
  }

  // 3. 验证产品详情页两段式下载卡片与弹窗
  console.log('Visiting eMMC product page in English...')
  await page.goto('http://127.0.0.1:3100/products/emmc', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)

  const downloadSection = page.locator('#resources-section')
  if (await downloadSection.isVisible()) {
    await downloadSection.scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    const downloadOut = path.join(artifactDir, 'verified-two-tier-datasheet-section.png')
    await downloadSection.screenshot({ path: downloadOut })
    console.log('Saved 2-Tier Datasheet Section to:', downloadOut)

    // 点击弹窗
    const lockBtn = page.locator('.btn-download-locked').first()
    if (await lockBtn.isVisible()) {
      await lockBtn.click()
      await page.waitForTimeout(800)
      const modalOut = path.join(artifactDir, 'verified-datasheet-gate-modal.png')
      await page.screenshot({ path: modalOut })
      console.log('Saved Datasheet Gate Modal to:', modalOut)
    }
  }

  // 4. 验证博客文章页面
  console.log('Visiting technical blog post...')
  await page.goto('http://127.0.0.1:3100/blog/emmc-vs-ufs-embedded-storage-iot-design-guide', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  const blogOut = path.join(artifactDir, 'verified-seo-technical-blog.png')
  await page.screenshot({ path: blogOut })
  console.log('Saved Blog Post to:', blogOut)

  await browser.close()
  console.log('ALL VERIFICATIONS COMPLETED!')
}

run().catch(console.error)
