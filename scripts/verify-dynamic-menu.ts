import { chromium } from 'playwright'
import path from 'node:path'

async function run() {
  const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/ec3b0dcb-c797-4fc9-96d5-067ff3708470'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)

  // 1. Hover on Products menu item
  console.log('Hovering on Products menu...')
  const productsBtn = page.locator('nav button:has-text("产品中心")')
  await productsBtn.hover()
  await page.waitForTimeout(800)

  // Capture screenshot of Mega Menu
  const megaMenuShotPath = path.join(artifactDir, 'dynamic-mega-menu-products.png')
  await page.screenshot({ path: megaMenuShotPath, clip: { x: 0, y: 0, width: 1440, height: 550 } })
  console.log(`Saved Products Mega Menu screenshot to: ${megaMenuShotPath}`)

  // Extract links and text inside the mega menu
  const menuInfo = await page.evaluate(() => {
    const dropdown = document.querySelector('header div.animate-in')
    return dropdown ? dropdown.innerText.replace(/\n+/g, ' | ') : 'NOT FOUND'
  })
  console.log('Mega Menu Content:', menuInfo)

  // 2. Hover on Solutions menu item
  console.log('Hovering on Solutions menu...')
  const solutionsBtn = page.locator('nav button:has-text("行业解决方案")')
  await solutionsBtn.hover()
  await page.waitForTimeout(800)

  const solutionsShotPath = path.join(artifactDir, 'dynamic-solutions-menu.png')
  await page.screenshot({ path: solutionsShotPath, clip: { x: 0, y: 0, width: 1440, height: 550 } })
  console.log(`Saved Solutions Dropdown screenshot to: ${solutionsShotPath}`)

  const solutionsInfo = await page.evaluate(() => {
    const dropdown = document.querySelector('header div.animate-in')
    return dropdown ? dropdown.innerText.replace(/\n+/g, ' | ') : 'NOT FOUND'
  })
  console.log('Solutions Menu Content:', solutionsInfo)

  await browser.close()
  console.log('Verification completed successfully!')
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
