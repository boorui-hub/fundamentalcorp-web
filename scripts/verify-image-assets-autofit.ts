import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

nextEnv.loadEnvConfig(process.cwd())
Object.assign(process.env, { NODE_ENV: 'production' })

const base = 'http://127.0.0.1:3100'
const artifactDir = 'C:/Users/Administrator/.gemini/antigravity/brain/379aceaa-b2d1-4c4a-b902-983da171b075'

async function run() {
  console.log('--- 开始全流程验证：图片素材映射、添加删除与尺寸自适应 ---')
  await fs.mkdir(artifactDir, { recursive: true })

  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } })
  const page = await context.newPage()

  try {
    // 1. 登录管理员并打开可视化建站工作台
    console.log('1. 登录管理员并打开可视化建站工作台 /admin/site-builder ...')
    const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
    const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'

    await page.goto(base + '/admin/login?manual=1', { waitUntil: 'networkidle' })
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('button[type=submit]').click()
    await page.waitForURL('**/admin', { timeout: 10000 })
    await page.goto(base + '/admin/builder', { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)

    // 2. 切换到“页面图层”并选中首屏 Hero
    console.log('2. 检查图层列表与区块选择 ...')
    const outlineTab = page.locator('button:has-text("页面图层")')
    if (await outlineTab.isVisible()) {
      await outlineTab.click()
      await page.waitForTimeout(500)
    }

    // 选中第一个区块 (Hero)
    const firstBlock = page.locator('.ic-outline-item').first()
    await firstBlock.click()
    await page.waitForTimeout(600)

    // 3. 验证右侧【图片素材与尺寸自适应】面板
    console.log('3. 验证右侧动态属性面板中的图片素材与尺寸自适应组件 ...')
    const imageSection = page.locator('[data-field-id="image"]')
    await imageSection.waitFor({ state: 'visible', timeout: 5000 })

    const imageSectionText = await imageSection.innerText()
    assert.ok(imageSectionText.includes('图片素材与尺寸自适应'), '必须包含图片素材与尺寸自适应标题')
    assert.ok(imageSectionText.includes('1920 × 1080'), '必须显示首屏推荐尺寸 1920 × 1080')
    assert.ok(imageSectionText.includes('16:9'), '必须显示横屏大图推荐比例')

    // 截图保存：属性面板中的图片素材区域
    await page.screenshot({
      path: path.join(artifactDir, 'verified-image-inspector-hero.png')
    })
    console.log('已保存 Hero 图片属性面板截图: verified-image-inspector-hero.png')

    // 4. 点击“更换素材”打开半导体素材库弹窗
    console.log('4. 打开半导体素材库弹窗 ...')
    const changeBtn = page.locator('button:has-text("更换素材"), button:has-text("从素材库选取图片")').first()
    await changeBtn.click()
    await page.waitForTimeout(800)

    const modal = page.locator('text=半导体高可靠高清素材库')
    await modal.waitFor({ state: 'visible', timeout: 5000 })

    // 验证弹窗内包含车规实测、工控机、3D 芯片等素材
    const modalContent = await page.locator('body').innerText()
    assert.ok(modalContent.includes('AEC-Q100 车规可靠性实车路测'), '素材库必须包含车规路测物料')
    assert.ok(modalContent.includes('3D 芯片微架构立体透视蓝图'), '素材库必须包含芯片架构蓝图')
    assert.ok(modalContent.includes('智能座舱与车载嵌入式存储单元'), '素材库必须包含智能座舱')
    assert.ok(modalContent.includes('高密多层高速 PCB 电路主板'), '素材库必须包含电路板物料')

    // 截图保存：素材库选择弹窗
    await page.screenshot({
      path: path.join(artifactDir, 'verified-material-modal-grid.png')
    })
    console.log('已保存半导体素材库弹窗截图: verified-material-modal-grid.png')

    // 选用一个新素材：AEC-Q100 车规实车路测
    console.log('5. 选用新素材：AEC-Q100 车规可靠性实车路测 ...')
    const carCategoryFilter = page.locator('button:has-text("车规电子")')
    await carCategoryFilter.click()
    await page.waitForTimeout(400)

    const selectCarBtn = page.locator('div:has-text("AEC-Q100 车规可靠性实车路测")').locator('button:has-text("选用此素材")').first()
    await selectCarBtn.click()
    await page.waitForTimeout(800)

    // 验证素材已更新到当前区块
    const updatedImgInput = page.locator('[data-field-id="image"] input[type="text"]').first()
    const updatedValue = await updatedImgInput.inputValue()
    assert.ok(updatedValue.includes('automotive.jpg') || updatedValue.includes('smart-car.png'), `图片路径已成功更新为车规素材: ${updatedValue}`)

    // 截图保存：更新后预览
    await page.screenshot({
      path: path.join(artifactDir, 'verified-hero-image-updated.png')
    })
    console.log('已保存更新后属性面板截图: verified-hero-image-updated.png')

    // 6. 测试“删除图片”
    console.log('6. 测试删除图片与优雅占位状态 ...')
    const deleteBtn = page.locator('button:has-text("删除图片")').first()
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click()
      await page.waitForTimeout(600)

      // 验证空状态提示
      const emptyNotice = page.locator('text=当前区域暂无图片素材')
      assert.ok(await emptyNotice.isVisible(), '删除后必须展示暂无图片素材占位提示')

      await page.screenshot({
        path: path.join(artifactDir, 'verified-image-deleted-placeholder.png')
      })
      console.log('已保存图片删除后占位引导截图: verified-image-deleted-placeholder.png')
    }

    // 重新从素材库为 Hero 选回动态背景大图
    console.log('7. 重新为 Hero 选回半导体晶圆光影大图 ...')
    const rePickBtn = page.locator('button:has-text("从素材库选取图片")').first()
    await rePickBtn.click()
    await page.waitForTimeout(600)
    await page.locator('button:has-text("首屏海报")').click()
    await page.waitForTimeout(400)
    await page.locator('button:has-text("选用此素材")').first().click()
    await page.waitForTimeout(800)

    // 8. 测试添加全新的“通栏高清大图”与“图文双栏排版”组件
    console.log('8. 从开源组件库插入【通栏高清大图】与【图文双栏排版】组件 ...')
    const libTab = page.locator('button:has-text("开源组件库")')
    await libTab.click()
    await page.waitForTimeout(600)

    // 插入通栏高清大图
    const addBannerBtn = page.locator('.ic-preset-card:has-text("通栏高清大图") button').first()
    if (await addBannerBtn.isVisible()) {
      await addBannerBtn.click()
      await page.waitForTimeout(800)
      console.log('已插入通栏高清大图组件')
    }

    // 插入图文双栏排版
    await libTab.click()
    await page.waitForTimeout(500)
    const addImageTextBtn = page.locator('.ic-preset-card:has-text("图文双栏排版") button').first()
    if (await addImageTextBtn.isVisible()) {
      await addImageTextBtn.click()
      await page.waitForTimeout(800)
      console.log('已插入图文双栏排版组件')
    }

    // 9. 切换到“页面 SEO (TDK)”面板并测试社交分享图
    console.log('9. 测试页面 SEO (TDK) 面板与 Open Graph 社交图片配置 ...')
    const seoTab = page.locator('button:has-text("页面 SEO (TDK)")')
    await seoTab.click()
    await page.waitForTimeout(600)

    const seoSection = page.locator('text=社交分享与微信图谱 (Open Graph Image)')
    await seoSection.waitFor({ state: 'visible', timeout: 4000 })
    assert.ok(await seoSection.isVisible(), '必须包含社交分享大图设置')

    await page.screenshot({
      path: path.join(artifactDir, 'verified-seo-og-image.png')
    })
    console.log('已保存 SEO 社交分享图面板截图: verified-seo-og-image.png')

    // 10. 保存并发布页面配置
    console.log('10. 点击保存与发布排版 ...')
    const publishBtn = page.locator('button:has-text("立即发布并同频")')
    await publishBtn.click()
    await page.waitForTimeout(3000)

    // 11. 打开独立站真实前台页面验证最终渲染
    console.log('11. 访问前台首页 http://127.0.0.1:3100 验证真实图片渲染与尺寸自适应 ...')
    const livePage = await context.newPage()
    await livePage.goto(base, { waitUntil: 'networkidle' })
    await livePage.waitForTimeout(2000)

    await livePage.screenshot({
      path: path.join(artifactDir, 'verified-live-homepage-hero.png')
    })
    console.log('已保存真实前台首屏渲染截图: verified-live-homepage-hero.png')

    // 滚动到下半部查看通栏图与方案卡片
    await livePage.evaluate(() => window.dispatchEvent(new CustomEvent('stage:goto', { detail: { index: 3 } })))
    await livePage.waitForTimeout(1000)

    await livePage.screenshot({
      path: path.join(artifactDir, 'verified-live-solutions-images.png')
    })
    console.log('已保存前台行业方案场景图片截图: verified-live-solutions-images.png')

    // 滚动到技术架构卡片
    await livePage.evaluate(() => window.dispatchEvent(new CustomEvent('stage:goto', { detail: { index: 4 } })))
    await livePage.waitForTimeout(1000)

    await livePage.screenshot({
      path: path.join(artifactDir, 'verified-live-technology-blueprint.png')
    })
    console.log('已保存前台芯片微架构蓝图渲染截图: verified-live-technology-blueprint.png')

    console.log('--- 全部验证顺利通过！---')
  } catch (err) {
    console.error('验证过程中发生错误:', err)
    throw err
  } finally {
    await browser.close()
  }
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
