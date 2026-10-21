import nextEnv from '@next/env'
import { chromium } from 'playwright'

nextEnv.loadEnvConfig(process.cwd())

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
  const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'
  await page.goto('http://127.0.0.1:3100/admin/login?manual=1')
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.waitForURL(url => !url.pathname.includes('/login'))

  await page.goto('http://127.0.0.1:3100/admin/collections/media')
  await page.waitForLoadState('networkidle')

  // Check the first row checkbox
  const checkbox = page.locator('table tbody tr input[type=checkbox]').first()
  await checkbox.check()
  await page.waitForTimeout(1000)

  // Look for Edit button in action bar
  const editBtn = page.locator('button', { hasText: '编辑' }).first()
  console.log('Edit button found:', await editBtn.isVisible())
  if (await editBtn.isVisible()) {
    await editBtn.click()
    await page.waitForTimeout(1500)

    const screenshotPath = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075/verified-drawer-unblocked-fixed.png'
    await page.screenshot({ path: screenshotPath })
    console.log('Fixed screenshot saved to:', screenshotPath)
  }

  await browser.close()
}

run()
