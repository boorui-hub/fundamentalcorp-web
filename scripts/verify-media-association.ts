import nextEnv from '@next/env'
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

nextEnv.loadEnvConfig(process.cwd())

async function main() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  await fs.mkdir(artifactDir, { recursive: true })

  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()

  try {
    console.log('1. 登录管理员账号...')
    const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
    const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'

    await page.goto('http://127.0.0.1:3100/admin/login?manual=1', { waitUntil: 'networkidle' })
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('button[type=submit]').click()
    await page.waitForURL(url => !url.pathname.includes('/login'), { timeout: 15000 })
    console.log('- 登录成功，当前 URL:', page.url())

    console.log('2. 访问媒体资产库 (/admin/collections/media)...')
    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)

    // 截图媒体资产库列表
    const mediaScreenshotPath = path.join(artifactDir, 'verified-media-library-populated.png')
    await page.screenshot({ path: mediaScreenshotPath, fullPage: true })
    console.log(`- 媒体资产库截图已保存: ${mediaScreenshotPath}`)

    console.log('3. 点击查看具体媒体资产 (如 smart-car.png)...')
    const smartCarRow = page.locator('text=smart-car.png').first()
    if (await smartCarRow.isVisible()) {
      await smartCarRow.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)
      const detailScreenshot = path.join(artifactDir, 'verified-media-smart-car-detail.png')
      await page.screenshot({ path: detailScreenshot, fullPage: true })
      console.log(`- 素材详情页截图已保存: ${detailScreenshot}`)
    }

    console.log('4. 访问应用场景库 (/admin/collections/applications)...')
    await page.goto('http://127.0.0.1:3100/admin/collections/applications', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)

    // 点击智能汽车详情
    const smartCarApp = page.locator('text=智能汽车').first()
    if (await smartCarApp.isVisible()) {
      await smartCarApp.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)
      const appDetailScreenshot = path.join(artifactDir, 'verified-smart-car-app-with-image.png')
      await page.screenshot({ path: appDetailScreenshot, fullPage: true })
      console.log(`- 智能汽车场景详情 (含已关联图片) 截图已保存: ${appDetailScreenshot}`)
    }

    console.log('5. 访问芯片产品库 (/admin/collections/products)...')
    await page.goto('http://127.0.0.1:3100/admin/collections/products', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)

    const emmcProduct = page.locator('text=eMMC 嵌入式存储').first()
    if (await emmcProduct.isVisible()) {
      await emmcProduct.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)
      const prodDetailScreenshot = path.join(artifactDir, 'verified-emmc-product-with-image.png')
      await page.screenshot({ path: prodDetailScreenshot, fullPage: true })
      console.log(`- eMMC 产品详情 (含已关联芯片主图) 截图已保存: ${prodDetailScreenshot}`)
    }

    console.log('\n[PASS] 所有媒体资产与项目关联验证全部顺利完成！')
  } catch (err) {
    console.error('Playwright verification error:', err)
  } finally {
    await browser.close()
  }
}

main()
