// kowin 模板首页的真实浏览器验收，仅允许本地实例。
// 运行：npx tsx scripts/verify-kowin-home.ts
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')
// 数据库枚举尚未加入 kowin 时走预览路由；模板激活后可用 KOWIN_PREVIEW_PATH=/ 验收正式首页。
const path = process.env.KOWIN_PREVIEW_PATH || '/preview/home-kowin'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report: Record<string, unknown> = {}

try {
  await fs.mkdir('docs/verification', { recursive: true })

  for (const [name, width, height] of [['desktop', 1440, 1000], ['tablet', 1024, 900], ['mobile', 390, 844]] as const) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
    })

    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.locator('.kw-home').waitFor()

    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto'
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 60))
      }
      window.scrollTo(0, 0)
      document.documentElement.style.scrollBehavior = ''
    })
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLImageElement>('.kw-home img')].every((image) => image.complete && image.naturalWidth > 0)
    )
    // 全页截图前强制解码，避免懒加载图片在截图中出现空白
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>('.kw-home img')].map((image) => image.decode().catch(() => undefined))
      )
    })
    await page.waitForTimeout(400)

    const state = await page.evaluate(() => {
      const search = document.querySelector<HTMLFormElement>('.kw-search')!
      const heroImage = document.querySelector<HTMLImageElement>('.kw-hero-image')!
      return {
        template: document.body.dataset.template,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        searchAction: search.getAttribute('action'),
        searchField: search.querySelector('input')?.getAttribute('name'),
        rfqHref: document.querySelector<HTMLAnchorElement>('.kw-hero-actions a')?.getAttribute('href'),
        trustStats: document.querySelectorAll('.kw-trust-grid > div').length,
        flagshipCards: document.querySelectorAll('.kw-flagship-card').length,
        categoryTiles: document.querySelectorAll('.kw-category-tile').length,
        seriesCards: document.querySelectorAll('.kw-series-card').length,
        sceneCards: document.querySelectorAll('.kw-scene-card').length,
        sceneImages: document.querySelectorAll('.kw-scene-media img').length,
        matrixRows: document.querySelectorAll('.kw-matrix-row').length,
        appCards: document.querySelectorAll('.kw-app-card').length,
        supportItems: document.querySelectorAll('.kw-support-item').length,
        newsCards: document.querySelectorAll('.kw-news-card').length,
        stats: [...document.querySelectorAll('.kw-trust-grid dd')].map((node) => node.textContent),
        heroImageLoaded: heroImage.complete && heroImage.naturalWidth > 0
      }
    })

    assert.equal(state.template, 'kowin', `${name}: 当前模板应为 kowin`)
    assert.ok(state.scrollWidth <= state.viewportWidth, `${name}: 不应出现横向溢出`)
    assert.equal(state.searchAction, '/products', `${name}: 首屏搜索应提交到产品列表`)
    assert.equal(state.searchField, 'q', `${name}: 首屏搜索字段名应为 q`)
    assert.equal(state.rfqHref, '/inquiry', `${name}: 首屏主行动应进入询盘`)
    assert.equal(state.supportItems, 4, `${name}: 工程支持应为四个入口`)
    assert.ok(state.heroImageLoaded, `${name}: 首屏图片应加载成功`)
    assert.ok(state.matrixRows <= 8, `${name}: 参数速查表最多 8 行`)
    assert.equal(state.trustStats, 4, `${name}: 信任带应为四个计数`)
    assert.ok(state.flagshipCards <= 2, `${name}: 主力型号最多两栏`)
    assert.ok(state.seriesCards <= 2, `${name}: 旗舰系列最多两栏`)
    assert.ok(state.sceneCards <= 4, `${name}: 场景入口最多四栏`)
    assert.equal(state.sceneImages, state.sceneCards, `${name}: 有图的场景应渲染真实图片`)
    assert.deepEqual(errors, [], `${name}: 浏览器不应报错`)

    if (name === 'desktop') {
      // 料号搜索真实跳转
      await page.fill('.kw-search input[name="q"]', 'eMMC')
      await Promise.all([page.waitForURL(/\/products\?q=eMMC/), page.click('.kw-search button[type="submit"]')])
      await page.goBack({ waitUntil: 'networkidle' })
      await page.locator('.kw-home').waitFor()
    }

    if (name === 'mobile') {
      const toggle = page.locator('.kw-menu-toggle')
      await toggle.click()
      assert.ok(await page.locator('.kw-nav.is-open').isVisible(), 'mobile: 菜单应展开')
      await page.keyboard.press('Escape')
      await toggle.click()
      assert.equal(await page.locator('.kw-nav.is-open').count(), 0, 'mobile: 再次点击应收起')
    }

    await page.screenshot({ path: `docs/verification/kowin-home-${name}.png`, fullPage: true })
    report[name] = { ...state, errors }
    await page.close()
  }

  console.log(JSON.stringify(report, null, 2))
  console.log('✓ kowin 首页验收通过')
} finally {
  await browser.close()
}
