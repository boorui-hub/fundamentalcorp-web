import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/partnership-page'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const ZH = { title: '携手亚洲合作伙伴', len2: '共建半导体供应链网络', slogan: 'Grow Together Across Asia' }
const EN = { title: 'Partnership Models', len2: 'Supply Chain Together', slogan: 'Grow Together Across Asia' }

try {
  for (const [locale, copy] of [['zh', ZH], ['en', EN]]) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      locale: locale === 'zh' ? 'zh-CN' : 'en-US',
    })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: 'http://127.0.0.1:3100' }])
    const page = await context.newPage()
    for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height })
      const resp = await page.goto('http://127.0.0.1:3100/partnership', { waitUntil: 'networkidle' })
      assert.equal(resp.status(), 200, `${locale} ${width}: status ${resp.status()}`)

      const measured = await page.evaluate(() => {
        const r = (el) => el?.getBoundingClientRect().toJSON()
        const header = document.querySelector('.site-header')
        const hero = document.querySelector('.pt-hero')
        return {
          width: innerWidth,
          height: innerHeight,
          h1: document.querySelector('.pt-hero h1')?.innerText,
          types: document.querySelectorAll('.pt-type').length,
          supports: document.querySelectorAll('.pt-support-card').length,
          steps: document.querySelectorAll('.pt-step').length,
          commercial: document.querySelectorAll('.pt-commercial-list li').length,
          productItems: document.querySelectorAll('.pt-product li').length,
          expectItems: document.querySelectorAll('.pt-expect-list li').length,
          ctaHrefs: [...document.querySelectorAll('.pt-page a')].map((a) => a.getAttribute('href')),
          heroTop: r(hero)?.top,
          headerH: r(header)?.height,
          heroText: hero?.innerText || '',
          figures: document.querySelectorAll('.pt-figure, .pt-page img:not(.site-header img)').length,
          docHeight: document.documentElement.scrollHeight,
          noOverflow: document.documentElement.scrollWidth <= innerWidth,
        }
      })
      assert.ok(measured.h1.includes(copy.title), `${locale} ${width}: h1 missing (${measured.h1})`)
      assert.ok(measured.h1.includes(copy.len2), `${locale} ${width}: h1 second line missing`)
      assert.equal(measured.types, 3, `${locale} ${width}: partner types`)
      assert.equal(measured.supports, 6, `${locale} ${width}: support items`)
      assert.equal(measured.steps, 6, `${locale} ${width}: process steps`)
      assert.equal(measured.commercial, 5, `${locale} ${width}: commercial mechanism items`)
      assert.equal(measured.productItems, 9, `${locale} ${width}: product items`)
      assert.equal(measured.expectItems, 5, `${locale} ${width}: expectation items`)
      assert.ok(measured.ctaHrefs.includes('/inquiry'), `${locale} ${width}: inquiry CTA missing`)
      assert.ok(measured.ctaHrefs.includes('/products'), `${locale} ${width}: product CTA missing`)
      assert.ok(measured.ctaHrefs.some((h) => h?.startsWith('mailto:')), `${locale} ${width}: mailto missing`)
      assert.ok(measured.heroTop >= (measured.headerH || 0) - 1, `${locale} ${width}: hero hidden under header (top ${measured.heroTop}, header ${measured.headerH})`)
      assert.ok(measured.noOverflow, `${locale} ${width}: horizontal overflow`)
      assert.equal(measured.figures, 0, `${locale} ${width}: article must stay text-only (no figures)`)
      report.push({ locale, ...measured, ctaHrefs: undefined })
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, fullPage: width < 640, animations: 'disabled' })
    }
    await context.close()
  }
  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} viewport checks on /partnership`)
  console.log(report.map((r) => `${r.locale} ${r.width}x${r.height} hero=${r.h1.replace(/\n/g, ' / ')} doc=${r.docHeight}px`).join('\n'))
} finally {
  await browser.close()
}

