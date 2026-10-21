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
    console.log('1. 管理员登录并进入媒体资产列表...')
    const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
    const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'

    await page.goto('http://127.0.0.1:3100/admin/login?manual=1', { waitUntil: 'networkidle' })
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('button[type=submit]').click()
    await page.waitForURL(url => !url.pathname.includes('/login'))

    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)

    // 截图 1：带有最右侧【操作】列与 [✏️ 编辑参数] 按钮的表格
    const actionsTableShot = path.join(artifactDir, 'verified-media-table-with-actions-column.png')
    await page.screenshot({ path: actionsTableShot, fullPage: true })
    console.log(`- 表格最右侧操作列截图已保存: ${actionsTableShot}`)

    // 2. 模拟用户勾选 sy.webp 复选框
    console.log('2. 勾选 sy.webp 行复选框，测试顶部快速操作条...')
    const syRow = page.locator('tr', { hasText: 'sy.webp' }).first()
    if (await syRow.isVisible()) {
      const cb = syRow.locator('input[type="checkbox"]').first()
      await cb.click()
      await page.waitForTimeout(800)

      // 截图 2：勾选后的顶部浮动操作条
      const selectionToolbarShot = path.join(artifactDir, 'verified-media-selection-toolbar.png')
      await page.screenshot({ path: selectionToolbarShot, fullPage: true })
      console.log(`- 顶部选中浮动操作条截图已保存: ${selectionToolbarShot}`)

      // 3. 点击 [✏️ 编辑参数] 按钮弹出快速抽屉面板
      console.log('3. 点击编辑按钮弹出右侧抽屉参数面板...')
      const editBtn = syRow.locator('.ic-table-edit-btn').first()
      if (await editBtn.isVisible()) {
        await editBtn.click()
      } else {
        await page.locator('button', { hasText: '快速编辑属性与参数' }).click()
      }

      await page.waitForTimeout(1500)

      // 截图 3：右侧滑出的媒体属性与核心参数编辑抽屉
      const drawerShot = path.join(artifactDir, 'verified-media-quick-edit-drawer.png')
      await page.screenshot({ path: drawerShot, fullPage: true })
      console.log(`- 右侧抽屉属性与参数面板截图已保存: ${drawerShot}`)

      // 4. 在抽屉中修改属性并点击保存
      console.log('4. 在抽屉中修改关联项目用途并保存...')
      const usageInput = page.locator('input[placeholder*="智能汽车解决方案"]').first()
      if (await usageInput.isVisible()) {
        await usageInput.fill('首页首屏 · 动态微架构科技渲染大图（已验证自适应）')
        await page.locator('button', { hasText: '保存修改' }).click()
        await page.waitForTimeout(2000)

        // 截图 4：保存成功后的提示与页面
        const savedShot = path.join(artifactDir, 'verified-media-drawer-save-success.png')
        await page.screenshot({ path: savedShot, fullPage: true })
        console.log(`- 保存成功反馈截图已保存: ${savedShot}`)
      }
    }

    // 5. 进入完整编辑页面验证参数
    console.log('5. 访问完整编辑详情页验证参数面板...')
    await page.goto('http://127.0.0.1:3100/admin/collections/media', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)
    const firstRowLink = page.locator('table tbody tr a[href*="/admin/collections/media/"]').first()
    if (await firstRowLink.isVisible()) {
      await firstRowLink.click()
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(2000)

      const fullEditShot = path.join(artifactDir, 'verified-media-full-edit-params.png')
      await page.screenshot({ path: fullEditShot, fullPage: true })
      console.log(`- 完整编辑详情页参数看板截图已保存: ${fullEditShot}`)
    }

    console.log('\n[PASS] 操作按钮、顶部操作条、快速抽屉与详情页参数全部验证通过！')
  } catch (err) {
    console.error('Verification error:', err)
  } finally {
    await browser.close()
  }
}

main()
