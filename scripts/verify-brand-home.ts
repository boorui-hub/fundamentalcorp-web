// 品牌首页 4.0 的真实浏览器验收，仅允许本地实例。
// 运行：npx tsx scripts/verify-brand-home.ts
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report: Record<string, unknown> = {}

try {
  await fs.mkdir('docs/verification', { recursive: true })

  for (const [name, width, height] of [['desktop', 1440, 1000], ['tablet', 1024, 900], ['mobile', 390, 844]] as const) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.locator('.ic-brand-home').waitFor()
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto'
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 60))
      }
      window.scrollTo(0, 0)
      document.documentElement.style.scrollBehavior = ''
    })
    await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>('.ic-brand-home img')].every((image) => image.complete && image.naturalWidth > 0))

    const state = await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('.ic-brand-hero-copy h1')!
      const heroImage = document.querySelector<HTMLImageElement>('.ic-brand-hero-visual img')!
      return {
        title: hero.innerText.replace(/\n/g, ' / '),
        titleLines: hero.innerText.split('\n').length,
        titleSize: parseFloat(getComputedStyle(hero).fontSize),
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        pageHeight: document.documentElement.scrollHeight,
        products: document.querySelectorAll('.ic-brand-product-card').length,
        scenes: document.querySelectorAll('.ic-brand-scene').length,
        articles: document.querySelectorAll('.ic-brand-news-card').length,
        supportLinks: document.querySelectorAll('.ic-brand-support-list a').length,
        heroImageLoaded: heroImage.complete && heroImage.naturalWidth > 0,
        primaryHref: document.querySelector('.ic-brand-actions .ic-brand-button')?.getAttribute('href'),
        secondaryHref: document.querySelector('.ic-brand-actions .ic-brand-quiet')?.getAttribute('href'),
        headerColor: getComputedStyle(document.querySelector('.ts-header-wrap')!).backgroundColor,
      }
    })

    assert.equal(state.products, 3, `${name}: 应展示三个产品系列`)
    assert.equal(state.scenes, 3, `${name}: 应展示三个应用场景`)
    assert.equal(state.articles, 3, `${name}: 应展示三篇技术文章`)
    assert.equal(state.supportLinks, 3, `${name}: 应展示三个工程支持入口`)
    assert.ok(state.scrollWidth <= state.viewportWidth, `${name}: 不应出现横向溢出`)
    assert.ok(state.heroImageLoaded, `${name}: 首屏图片应加载成功`)
    assert.equal(state.primaryHref, '/products/selection', `${name}: 主行动入口应进入选型中心`)
    assert.equal(state.secondaryHref, '/inquiry', `${name}: 次行动入口应进入询盘`)
    assert.equal(state.headerColor, 'rgb(255, 255, 255)', `${name}: 首页导航应为浅色`)
    if (name === 'desktop') assert.equal(state.titleLines, 2, '桌面主标题应为两行')
    assert.deepEqual(errors, [], `${name}: 浏览器不应报错`)

    await page.screenshot({ path: `docs/verification/brand-home-${name}.png`, fullPage: true })
    report[name] = { ...state, errors }

    if (name === 'mobile') {
      const menu = page.locator('button[aria-controls="ts-mobile-navigation"]')
      await menu.click()
      assert.equal(await menu.getAttribute('aria-expanded'), 'true', '移动菜单应展开')
      await page.keyboard.press('Escape')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false', 'Escape 应关闭移动菜单')
      report.mobileMenu = 'open + Escape passed'
    }

    if (name === 'desktop') {
      await page.locator('#brand-product-search').fill('eMMC')
      await page.locator('.ic-brand-search button').click()
      await page.waitForURL('**/products?q=eMMC')
      assert.equal(new URL(page.url()).searchParams.get('q'), 'eMMC', '首页搜索应带关键词进入产品页')
      report.search = 'passed'
    }

    await page.close()
  }

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await reduced.goto(base + '/', { waitUntil: 'networkidle' })
  const duration = await reduced.locator('.ic-brand-product-card').first().evaluate((element) => getComputedStyle(element).transitionDuration)
  assert.ok(duration.split(',').every((value) => value.trim() === '0s'), '减少动态效果时不应有过渡动画')
  report.reducedMotion = duration
  await reduced.close()
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ 品牌首页 4.0 验收通过')
