import { chromium } from 'playwright'
import path from 'node:path'

async function capture() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })

  console.log('Navigating to http://127.0.0.1:3100/products/emmc ...')
  await page.goto('http://127.0.0.1:3100/products/emmc', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)

  // 滚动并聚焦到参数表区域
  const tableSection = page.locator('#parametric-matrix')
  if (await tableSection.isVisible()) {
    await tableSection.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    
    // 截取参数矩阵区域
    const matrixOut = path.join(artifactDir, 'verified-parametric-matrix-table.png')
    await tableSection.screenshot({ path: matrixOut })
    console.log('Saved table screenshot to:', matrixOut)

    // 截取整页
    const fullOut = path.join(artifactDir, 'verified-product-page-full-with-parametric.png')
    await page.screenshot({ path: fullOut, fullPage: false })
    console.log('Saved page view to:', fullOut)
  } else {
    console.log('Table section not visible')
  }

  await browser.close()
  console.log('Done')
}

capture()
