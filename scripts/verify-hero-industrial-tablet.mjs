import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-industrial-tablet'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const ZH = {
  title: '工业平板与手持终端',
  highlight: '工业级 eMMC 5.1 / UFS 3.1 及高可靠 LPDDR 存储解决方案',
  desc: '专为严苛环境下的工业平板、防爆手持机及三防终端打造',
  cta: '查看存储选型表',
}
const EN = {
  title: 'High-Reliability Embedded Storage',
  highlight: 'Industrial-Grade eMMC 5.1 / UFS 3.1 & LPDDR4x/5 Solutions',
  desc: 'Engineered for industrial tablet PCs, rugged handheld terminals',
  cta: 'View Storage Specs',
}

try {
  for (const [locale, copy] of [['zh', ZH], ['en', EN]]) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce', locale: locale === 'zh' ? 'zh-CN' : 'en-US' })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: 'http://127.0.0.1:3100' }])
    const page = await context.newPage()
    for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
      await page.waitForFunction(() => {
        const img = document.querySelector('.ts-hero img')
        return img && (img.complete || img.getAttribute('src')?.includes('hero-industrial-tablet'))
      })
      const measured = await page.evaluate(() => {
        const h1 = document.querySelector('.ts-hero h1')
        const p = document.querySelector('.ts-hero p')
        const cta = document.querySelector('.ts-hero a')
        const bar = document.querySelector('.ts-hero > div:last-child')
        const img = document.querySelector('.ts-hero img')
        const r = (el) => el?.getBoundingClientRect().toJSON()
        return {
          width: innerWidth,
          height: innerHeight,
          title: h1?.innerText,
          desc: p?.innerText,
          cta: cta?.getAttribute('href'),
          ctaText: cta?.innerText,
          hero: r(document.querySelector('.ts-hero')),
          titleBox: r(h1),
          pBox: r(p),
          barBox: r(bar),
          imgSrc: img?.getAttribute('src'),
          imgLoaded: img?.complete && img?.naturalWidth > 0,
          imgFilter: img ? getComputedStyle(img).filter : null,
          noOverflow: document.documentElement.scrollWidth <= innerWidth,
          tabs: [...document.querySelectorAll('.ts-hero [role="tab"]')].map(t => t.innerText.split('\n').filter(Boolean)),
        }
      })
      assert.ok(measured.title.includes(copy.title), `${locale} ${width}: title missing`)
      assert.ok(measured.title.includes(copy.highlight), `${locale} ${width}: highlight missing`)
      assert.ok(measured.desc.includes(copy.desc), `${locale} ${width}: description missing`)
      assert.ok(measured.ctaText.includes(copy.cta), `${locale} ${width}: CTA missing`)
      assert.equal(measured.cta, '/products/selection', `${locale} ${width}: CTA href`)
      assert.ok(measured.imgSrc?.includes('hero-industrial-tablet'), `${locale} ${width}: new image not used`)
      assert.ok(measured.imgLoaded, `${locale} ${width}: image not loaded`)
      assert.ok(!/blur\(/.test(measured.imgFilter || ''), `${locale} ${width}: hero background must render unblurred (${measured.imgFilter})`)
      assert.ok(measured.pBox.bottom + 12 < measured.barBox.top, `${locale} ${width}: copy collides with bottom bar`)
      assert.ok(measured.titleBox.left >= 0 && measured.titleBox.right <= width, `${locale} ${width}: title overflows horizontally`)
      assert.ok(measured.noOverflow, `${locale} ${width}: page overflows horizontally`)
      assert.equal(measured.tabs.length, 4, `${locale} ${width}: carousel tabs must stay 4`)
      report.push({ locale, ...measured })
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, animations: 'disabled' })
    }

    await context.close()
  }
  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} viewport checks; zh/en slide-1 copy, CTA, image, carousel, no collisions/overflow`)
  console.log(report.map(r => `${r.locale} ${r.width}x${r.height} title=${Math.round(r.titleBox.height)}px barTop=${Math.round(r.barBox.top)}`).join('\n'))
} finally {
  await browser.close()
}
