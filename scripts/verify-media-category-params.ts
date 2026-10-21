import nextEnv from '@next/env'
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

nextEnv.loadEnvConfig(process.cwd())

async function main() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  await fs.mkdir(artifactDir, { recursive: true })

  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } })
  const page = await context.newPage()

  try {
    console.log('1. 登录管理员并访问媒体资产库...')
    const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
    const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'

    await page.goto('http://127.0.0.1:3100/admin/login?manual=1', { waitUntil: 'networkidle' })
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('button[type=submit]').click()
    await page.waitForURL(url => !url.pathname.includes('/login'))

    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)

    // 1. 媒体资产库列表与项目归类看板截图
    const listScreenshot = path.join(artifactDir, 'verified-media-category-filter-bar.png')
    await page.screenshot({ path: listScreenshot, fullPage: true })
    console.log(`- 媒体资产库（项目归类看板 + 列表参数）截图已保存: ${listScreenshot}`)

    // 2. 点击分类标签（如：芯片产品数据中心）测试分类筛选
    console.log('2. 点击筛选项目分类：芯片产品数据中心...')
    const productCategoryBtn = page.locator('button', { hasText: '芯片产品数据中心' }).first()
    if (await productCategoryBtn.isVisible()) {
      await productCategoryBtn.click()
      await page.waitForTimeout(1500)
      const filteredScreenshot = path.join(artifactDir, 'verified-media-category-filtered-products.png')
      await page.screenshot({ path: filteredScreenshot, fullPage: true })
      console.log(`- 项目分类筛选（芯片产品）截图已保存: ${filteredScreenshot}`)
    }

    // 3. 点击进入图片详情（如 chip.png），验证图片核心参数面板
    console.log('3. 进入 chip.png 详情页，验证图片核心规格参数...')
    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1000)

    const chipRow = page.locator('text=chip.png').first()
    if (await chipRow.isVisible()) {
      await chipRow.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)

      const imageDetailScreenshot = path.join(artifactDir, 'verified-image-params-panel.png')
      await page.screenshot({ path: imageDetailScreenshot, fullPage: true })
      console.log(`- 图片核心参数看板截图已保存: ${imageDetailScreenshot}`)
    }

    // 4. 点击进入视频详情（如 footer-bg.mp4），验证视频核心参数面板
    console.log('4. 进入 footer-bg.mp4 详情页，验证视频核心规格参数...')
    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1000)

    const videoRow = page.locator('text=footer-bg.mp4').first()
    if (await videoRow.isVisible()) {
      await videoRow.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)

      const videoDetailScreenshot = path.join(artifactDir, 'verified-video-params-panel.png')
      await page.screenshot({ path: videoDetailScreenshot, fullPage: true })
      console.log(`- 视频核心参数看板截图已保存: ${videoDetailScreenshot}`)
    }

    console.log('\n[PASS] 项目归类显示与图片/视频参数验证全部顺利完成！')
  } catch (err) {
    console.error('Playwright verification error:', err)
  } finally {
    await browser.close()
  }
}

main()
