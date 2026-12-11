import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-dual-line'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

// 第 2 屏：只留海报 + 中下部透明文章入口，页面不应再出现标题、副标题、按钮、参数卡。
try {
  for (const locale of ['zh', 'en']) {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: 'reduce',
      locale: locale === 'zh' ? 'zh-CN' : 'en-US',
    })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: 'http://127.0.0.1:3100' }])
    const page = await context.newPage()
    for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
      await page.locator('.ts-hero [role="tab"]').nth(1).click()
      await page.waitForFunction(() => {
        const imgs = [...document.querySelectorAll('.ts-hero img[data-hero-poster]')]
        const hit = imgs.find((im) => (im.getAttribute('src') || '').includes('hero-dual-line'))
        return !!hit && hit.complete && hit.naturalWidth > 0
      })
      const m = await page.evaluate(() => {
        const hero = document.querySelector('.ts-hero')
        const bar = document.querySelector('.ts-hero > div:last-child')
        const hit = document.querySelector('.ts-hero [data-hero-hit="poster"]')
        const imgs = [...document.querySelectorAll('.ts-hero img[data-hero-poster]')]
        const img = imgs.find((im) => im.getBoundingClientRect().width > 0) || imgs[0]
        const cs = hit ? getComputedStyle(hit) : null
        const r = (el) => el?.getBoundingClientRect().toJSON()
        return {
          width: innerWidth,
          height: innerHeight,
          h1: !!document.querySelector('.ts-hero h1'),
          sub: !!document.querySelector('.ts-hero-sub'),
          cta: document.querySelectorAll('.ts-hero a.ts-hero-cta').length,
          specsRail: !!document.querySelector('[data-hero-specs="rail"]'),
          specsCompact: !!document.querySelector('[data-hero-specs="compact"]'),
          textScrim: !!document.querySelector('.ts-hero [data-hero-scrim="text"]'),
          hitHref: hit?.getAttribute('href'),
          hitLabel: hit?.getAttribute('aria-label'),
          hitBg: cs?.backgroundColor,
          hitBorder: cs?.borderTopWidth,
          hitShadow: cs?.boxShadow,
          hero: r(hero),
          hit: r(hit),
          bar: r(bar),
          imgSrc: img?.getAttribute('src'),
          imgLoaded: img?.complete && img?.naturalWidth > 0,
          noOverflow: document.documentElement.scrollWidth <= innerWidth,
          tabs: document.querySelectorAll('.ts-hero [role="tab"]').length,
        }
      })
      assert.equal(m.h1, false, `${locale} ${width}: 第 2 屏不应再有大标题`)
      assert.equal(m.sub, false, `${locale} ${width}: 第 2 屏不应再有副标题`)
      assert.equal(m.cta, 0, `${locale} ${width}: 第 2 屏不应再有可见按钮`)
      assert.equal(m.specsRail, false, `${locale} ${width}: 右侧参数卡应隐藏`)
      assert.equal(m.specsCompact, false, `${locale} ${width}: 移动端参数条目应隐藏`)
      assert.equal(m.textScrim, false, `${locale} ${width}: 纯海报屏不应再压暗画面`)
      assert.ok(m.hit, `${locale} ${width}: 缺少透明入口`)
      assert.equal(m.hitHref, '/news', `${locale} ${width}: 透明入口链接 (${m.hitHref})`)
      assert.ok((m.hitLabel || '').length > 0, `${locale} ${width}: 透明入口缺少无障碍名称`)
      assert.equal(m.hitBg, 'rgba(0, 0, 0, 0)', `${locale} ${width}: 入口必须完全透明 (${m.hitBg})`)
      assert.equal(m.hitBorder, '0px', `${locale} ${width}: 入口不应有描边 (${m.hitBorder})`)
      assert.equal(m.hitShadow, 'none', `${locale} ${width}: 入口不应有阴影 (${m.hitShadow})`)
      const heroCenterX = m.hero.left + m.hero.width / 2
      const hitCenterX = m.hit.left + m.hit.width / 2
      assert.ok(Math.abs(heroCenterX - hitCenterX) <= 4, `${locale} ${width}: 入口需水平居中 (${heroCenterX} vs ${hitCenterX})`)
      const heroCenterY = m.hero.top + m.hero.height / 2
      const hitCenterY = m.hit.top + m.hit.height / 2
      assert.ok(hitCenterY > heroCenterY, `${locale} ${width}: 入口应位于画面中下部`)
      assert.ok(m.hit.bottom < m.bar.top - 8, `${locale} ${width}: 入口不得压到底部页签条`)
      assert.ok(m.hit.left >= 0 && m.hit.right <= width, `${locale} ${width}: 入口超出视口`)
      assert.ok(m.imgSrc?.includes('hero-dual-line'), `${locale} ${width}: 海报未命中 (${m.imgSrc})`)
      assert.ok(m.imgLoaded, `${locale} ${width}: 海报未加载`)
      assert.ok(m.noOverflow, `${locale} ${width}: 页面横向溢出`)
      assert.equal(m.tabs, 4, `${locale} ${width}: 轮播页签必须保持 4 个`)
      // 透明入口必须真的能点进文章页（不能被其它图层挡住）
      await page.locator('.ts-hero [data-hero-hit="poster"]').click()
      await page.waitForURL('**/news', { timeout: 15000 })
      assert.ok(page.url().endsWith('/news'), `${locale} ${width}: 点击透明入口应进入 /news（实际 ${page.url()}）`)
      await page.goBack({ waitUntil: 'networkidle' })
      await page.locator('.ts-hero [role="tab"]').nth(1).click()
      await page.waitForFunction(() => {
        const imgs = [...document.querySelectorAll('.ts-hero img[data-hero-poster]')]
        const hit = imgs.find((im) => (im.getAttribute('src') || '').includes('hero-dual-line'))
        return !!hit && hit.complete && hit.naturalWidth > 0
      })
      report.push({ locale, ...m })
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, animations: 'disabled' })
    }
    await context.close()
  }
  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} viewport checks; 第 2 屏无标题/无按钮/无参数卡，透明入口居中靠下且指向 /news`)
  console.log(
    report
      .map((r) => `${r.locale} ${r.width}x${r.height} hit=${Math.round(r.hit.width)}×${Math.round(r.hit.height)}@y${Math.round(r.hit.top)} barTop=${Math.round(r.bar.top)} scrim=${r.textScrim}`)
      .join('\n'),
  )
} finally {
  await browser.close()
}
