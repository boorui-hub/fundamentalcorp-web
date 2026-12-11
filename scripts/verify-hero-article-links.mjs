/**
 * 首屏文章链接验证：标题即入口（/partnership）、产品海报屏按钮（/products）。
 *
 * 只读本地测试实例 http://127.0.0.1:3100，不做任何写操作。
 * 产出：docs/verification/hero-article-links/*.png + report.json
 */
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const BASE = 'http://127.0.0.1:3100'
const OUT = 'docs/verification/hero-article-links'
await fs.mkdir(OUT, { recursive: true })

const EXPECT = {
  title: 'Partnership Models',
  titleHref: '/partnership',
  posterTitle: 'Professional Storage Controller Chips & Solutions Provider',
  posterSub: 'Providing High-Quality, High-Reliability, and High-Stability Storage Solutions',
  posterCta: 'Explore Products & Specs',
  posterCtaHref: '/products',
}

const VIEWPORTS = [
  [1920, 1080, 'desktop-1920'],
  [1440, 900, 'desktop-1440'],
  [390, 844, 'mobile-390'],
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = { generatedAt: new Date().toISOString(), base: BASE, checks: [], viewports: [] }

try {
  for (const [width, height, tag] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', locale: 'en-US' })
    const page = await ctx.newPage()
    await page.goto(BASE + '/', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => document.querySelector('.ts-hero img[data-hero-poster]')?.complete === true)
    await page.waitForTimeout(600)

    // ── 屏 1：主标题本身是链接 ──
    const slide1 = await page.evaluate(() => {
      const h1 = document.querySelector('.ts-hero h1')
      const link = h1?.querySelector('a[data-hero-title-link]')
      const cs = link ? getComputedStyle(link) : null
      const box = h1?.getBoundingClientRect()
      return {
        h1Text: h1?.innerText.replace(/\n/g, ' ') ?? null,
        linkHref: link?.getAttribute('href') ?? null,
        linkTag: link?.tagName ?? null,
        linkWithinTitle: !!link && !!h1?.contains(link),
        h1Box: box ? { w: Math.round(box.width), h: Math.round(box.height) } : null,
        decoration: cs ? `${cs.textDecorationLine}/${cs.color}` : null,
      }
    })
    assert.equal(slide1.linkTag, 'A', `${tag}: 主标题内应存在 <a> 链接`)
    assert.equal(slide1.linkHref, EXPECT.titleHref, `${tag}: 标题链接应指向 ${EXPECT.titleHref}`)
    assert.ok(slide1.linkWithinTitle, `${tag}: 链接必须包住标题文字，而不是另起一块`)
    assert.ok(slide1.h1Text?.startsWith(EXPECT.title), `${tag}: 标题文案不该被改动，实际 ${slide1.h1Text}`)

    await page.screenshot({ path: `${OUT}/${tag}-slide1-title-link.png` })

    // 键盘可达 + 焦点可见
    const keyboard = await page.evaluate(() => {
      const link = document.querySelector('a[data-hero-title-link]')
      link.focus()
      const cs = getComputedStyle(link)
      return { focused: document.activeElement === link, outlineWidth: cs.outlineWidth }
    })
    assert.ok(keyboard.focused, `${tag}: 标题链接应可用键盘聚焦`)

    // ── 屏 2：浅色海报屏文案 + 产品按钮 ──
    await page.locator('[role="tab"]').nth(1).click()
    await page.waitForTimeout(900)
    const slide2 = await page.evaluate(() => {
      const root = document.querySelector('[data-hero-poster-copy]')
      const cta = document.querySelector('[data-hero-poster-cta]')
      const sub = root?.querySelector('.ts-hero-poster-copy-sub')
      const title = root?.querySelector('.ts-hero-poster-copy-title')
      const poster = document.querySelector('.ts-hero img[data-hero-poster]')
      const scrim = document.querySelector('[data-hero-scrim="text"]')
      const b = cta?.getBoundingClientRect()
      const tb = title?.getBoundingClientRect()
      const titleCs = title ? getComputedStyle(title) : null
      return {
        hasCopy: !!root,
        title: title?.innerText.trim() ?? null,
        titleLines: tb && titleCs ? Math.round(tb.height / parseFloat(titleCs.fontSize)) : null,
        titleWidthRatio: tb ? +(tb.width / window.innerWidth).toFixed(3) : null,
        titleTopPercent: tb ? Math.round((tb.top / window.innerHeight) * 100) : null,
        sub: sub?.innerText.trim() ?? null,
        ctaLabel: cta?.innerText.trim() ?? null,
        ctaHref: cta?.getAttribute('href') ?? null,
        ctaTag: cta?.tagName ?? null,
        ctaBox: b ? { top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) } : null,
        posterSrc: poster?.getAttribute('src') ?? null,
        posterNaturalWidth: poster?.naturalWidth ?? null,
        posterTransform: poster ? getComputedStyle(poster).transform : null,
        bakedClass: poster?.classList.contains('ts-hero-poster-baked') ?? false,
        htmlCopyDisplay: title ? getComputedStyle(title).display : null,
        ctaCenterOffset: b ? Math.round(b.left + b.width / 2 - window.innerWidth / 2) : null,
        scrimPresent: !!scrim,
        titleOverlapsCta: title && cta && getComputedStyle(title).display !== 'none' ? title.getBoundingClientRect().bottom > b.top : false,
        ctaTopPercent: b ? Math.round((b.top / window.innerHeight) * 100) : null,
        ctaBottomPercent: b ? Math.round((b.bottom / window.innerHeight) * 100) : null,
      }
    })
    assert.ok(slide2.hasCopy, `${tag}: 海报屏应渲染居中文案层`)
    assert.equal(slide2.title, EXPECT.posterTitle, `${tag}: 海报屏主标题文案需与原图一致`)
    assert.equal(slide2.sub, EXPECT.posterSub, `${tag}: 海报屏副标题文案需与原图一致`)
    assert.equal(slide2.ctaTag, 'A', `${tag}: 副标题下方入口必须是真链接`)
    assert.equal(slide2.ctaHref, EXPECT.posterCtaHref, `${tag}: 按钮应指向 ${EXPECT.posterCtaHref}`)
    assert.equal(slide2.ctaLabel, EXPECT.posterCta, `${tag}: 按钮文案应带箭头外显可点`)
    assert.equal(slide2.scrimPresent, false, `${tag}: 浅色海报屏不应压暗画面`)
    assert.equal(slide2.titleOverlapsCta, false, `${tag}: 标题/副标题不得与按钮重叠`)
    assert.ok(/hero-products-titled/.test(slide2.posterSrc ?? ''), `${tag}: 海报屏应加载带字成品海报`)
    assert.equal(slide2.bakedClass, true, `${tag}: 新海报自带文字，图片需带裁切标记类`)
    // 新素材已按 1920×1080 出图，变体最大档为 1600
    assert.ok(
      width >= 1024 ? slide2.posterNaturalWidth >= 1200 : slide2.posterNaturalWidth >= 360,
      `${tag}: 海报变体分辨率应与视口匹配，实际 ${slide2.posterNaturalWidth}`,
    )

    if (width >= 1024) {
      // 桌面端：标题/副标题由素材像素承担，HTML 只留按钮，且按钮落在副标题与展台之间的留白
      assert.equal(slide2.htmlCopyDisplay, 'none', `${tag}: 桌面端不应重复叠加 HTML 标题`)
      assert.ok(Math.abs(slide2.ctaCenterOffset) <= 4, `${tag}: 按钮应水平居中，偏移 ${slide2.ctaCenterOffset}px`)
      assert.ok(slide2.ctaTopPercent >= 31 && slide2.ctaTopPercent <= 37, `${tag}: 按钮顶边应在副标题下方留白，实际 ${slide2.ctaTopPercent}%`)
      assert.ok(slide2.ctaBottomPercent <= 39.5, `${tag}: 按钮不得压到展台，底边 ${slide2.ctaBottomPercent}%`)
      assert.equal(slide2.posterTransform, 'none', `${tag}: 桌面端海报不应被缩放`)
    } else {
      // 窄屏：素材带字区被裁出画面，HTML 文字重新显示
      assert.notEqual(slide2.htmlCopyDisplay, 'none', `${tag}: 窄屏应显示 HTML 标题`)
      assert.notEqual(slide2.posterTransform, 'none', `${tag}: 窄屏应裁掉素材自带文字区`)
    }

    await page.screenshot({ path: `${OUT}/${tag}-slide2-products-cta.png` })

    // 真跳转：点按钮应到 /products
    await page.locator('[data-hero-poster-cta]').click()
    await page.waitForURL(/\/products/, { timeout: 15000 })
    const landed = new URL(page.url()).pathname
    assert.equal(landed, '/products', `${tag}: 点击按钮应进入 /products，实际 ${landed}`)

    await page.goBack({ waitUntil: 'networkidle' })
    report.checks.push({ tag, slide1, keyboard, slide2, landed })
    report.viewports.push({ tag, width, height })
    await ctx.close()
    console.log(`✔ ${tag} 通过`)
  }

  await fs.writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 2))
  console.log('\n全部通过，证据目录：' + OUT)
} finally {
  await browser.close()
}
