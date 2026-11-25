// 博客列表深色卡片（/blog）的页面表现验收：本地实例 + 真实浏览器。
// 运行：npx tsx scripts/verify-blog-cards.ts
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
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

    await page.goto(base + '/blog', { waitUntil: 'networkidle' })
    // 列表封面使用原生懒加载；验收需要一次看完全部卡片，先显式触发。
    await page.evaluate(() => {
      document.querySelectorAll<HTMLImageElement>('.insight-card img').forEach((image) => {
        image.loading = 'eager'
      })
    })
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto'
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 80))
      }
      window.scrollTo(0, 0)
      document.documentElement.style.scrollBehavior = ''
    })
    await page.waitForTimeout(300)
    await page.waitForFunction(
      () => [...document.querySelectorAll('.insight-card img')].every((img) => {
        const image = img as HTMLImageElement
        return image.complete && image.naturalWidth > 0
      }),
      null,
      { timeout: 10000 }
    )

    const state = await page.evaluate(() => {
      const grid = document.querySelector<HTMLElement>('.insight-grid')
      const cards = [...document.querySelectorAll<HTMLAnchorElement>('.insight-card')]
      if (!grid || !cards.length) throw new Error('未找到 .insight-grid / .insight-card')
      const style = getComputedStyle(cards[0])
      const title = cards[0].querySelector('h2')!
      const image = cards[0].querySelector('img')
      return {
        cards: cards.length,
        columns: getComputedStyle(grid!).gridTemplateColumns.split(' ').length,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        background: style.backgroundImage,
        radius: parseFloat(style.borderRadius),
        titleColor: getComputedStyle(title).color,
        titleWeight: getComputedStyle(title).fontWeight,
        imageFit: image ? getComputedStyle(image).objectFit : null,
        imagesLoaded: cards.every((card) => {
          const img = card.querySelector<HTMLImageElement>('img')
          return !!img && img.complete && img.naturalWidth > 0
        }),
        links: cards.every((card) => card.getAttribute('href')?.startsWith('/blog/')),
        dates: cards.every((card) => /^\d{4}\/\d{2}\/\d{2}$/.test(card.querySelector('time')?.textContent || '')),
        categories: cards.every((card) => !!card.querySelector('.insight-card-category')?.textContent?.trim()),
      }
    })

    assert.ok(state.cards >= 6, `${name}: 至少渲染 6 张卡片，实际 ${state.cards}`)
    assert.equal(state.columns, width >= 1024 ? 3 : width >= 760 ? 2 : 1, `${name}: 列数`)
    assert.ok(state.scrollWidth <= state.innerWidth, `${name}: 不应出现横向溢出`)
    assert.match(state.background, /linear-gradient/, `${name}: 卡片应为深色渐变底`)
    assert.ok(state.radius >= 20, `${name}: 卡片圆角应不小于 20px`)
    assert.equal(state.titleColor, 'rgb(255, 255, 255)', `${name}: 标题应为白字`)
    assert.equal(state.titleWeight, '700', `${name}: 标题应为 700 字重`)
    assert.equal(state.imageFit, 'cover', `${name}: 封面应为 cover 裁切`)
    assert.ok(state.imagesLoaded, `${name}: 封面图片应加载完成`)
    assert.ok(state.links, `${name}: 整卡应指向 /blog/<slug>`)
    assert.ok(state.dates, `${name}: 日期应为 YYYY/MM/DD`)
    assert.ok(state.categories, `${name}: 分类标签不应为空`)
    assert.deepEqual(errors, [], `${name}: 浏览器不应报错`)

    await page.screenshot({ path: `docs/verification/blog-cards-${name}.png`, fullPage: true })
    report[name] = { ...state, errors }

    if (name === 'desktop') {
      const card = page.locator('.insight-card').first()
      const before = await card.evaluate((el) => getComputedStyle(el).transform)
      await card.hover()
      await page.waitForTimeout(450)
      const hovered = await card.evaluate((el) => ({
        transform: getComputedStyle(el).transform,
        borderColor: getComputedStyle(el).borderColor,
      }))
      assert.notEqual(hovered.transform, before, '悬停应产生位移')
      assert.match(hovered.borderColor, /^rgba?\(122, 178, 255/, '悬停应点亮蓝色描边')
      report.hover = hovered

      await page.keyboard.press('Tab')
      let focused = await page.evaluate(() => document.activeElement?.className || '')
      for (let i = 0; i < 20 && !focused.includes('insight-card'); i++) {
        await page.keyboard.press('Tab')
        focused = await page.evaluate(() => document.activeElement?.className || '')
      }
      assert.ok(focused.includes('insight-card'), '键盘可聚焦到卡片')
      await page.screenshot({ path: 'docs/verification/blog-cards-focus.png' })
    }

    await context.close()
  }

  const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await reduced.newPage()
  await page.goto(base + '/blog', { waitUntil: 'networkidle' })
  const duration = await page.locator('.insight-card').first().evaluate((el) => getComputedStyle(el).transitionDuration)
  assert.ok(duration.split(',').every((value) => value.trim() === '0s'), '减少动态效果时不应有过渡动画')
  report.reducedMotion = duration
  await reduced.close()
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ /blog 深色卡片验收通过')
