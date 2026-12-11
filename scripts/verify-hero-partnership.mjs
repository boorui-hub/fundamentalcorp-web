import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-partnership'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const ZH = {
  title: '携手亚洲合作伙伴',
  line2: '共建半导体供应链网络',
  highlight: ['分销 · Design-In · 本地技术支持', '覆盖亚洲主要市场'],
  cta: '洽谈合作',
}
const EN = {
  title: 'Partnership Models',
  line2: 'The Asia Semiconductor Supply Chain, Together',
  highlight: ['Distribution · Design-In · Local Support', 'Across Asia'],
  cta: 'Discuss a Partnership',
}

try {
  for (const [locale, copy] of [['zh', ZH], ['en', EN]]) {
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
      await page.waitForFunction(() => {
        const imgs = [...document.querySelectorAll('.ts-hero img[data-hero-poster]')]
        return imgs.length > 0 && imgs.every((im) => im.complete || im.getAttribute('src')?.includes('hero-partnership'))
      })
      const measured = await page.evaluate(() => {
        const h1 = document.querySelector('.ts-hero h1')
        const sub = document.querySelector('.ts-hero .ts-hero-sub')
        const ctas = [...document.querySelectorAll('.ts-hero a.ts-hero-cta')]
        const cta = ctas[0]
        const bar = document.querySelector('.ts-hero > div:last-child')
        const imgs = [...document.querySelectorAll('.ts-hero img[data-hero-poster]')]
        const img = imgs.find((im) => im.getBoundingClientRect().width > 0) || imgs[0]
        const r = (el) => el?.getBoundingClientRect().toJSON()
        return {
          width: innerWidth,
          height: innerHeight,
          title: h1?.innerText,
          subText: sub?.innerText,
          hasParagraph: !!document.querySelector('.ts-hero p'),
          cta: cta?.getAttribute('href'),
          ctaText: cta?.innerText,
          ctaCount: ctas.length,
          ctaBg: cta ? getComputedStyle(cta).backgroundImage : null,
          ctaColor: cta ? getComputedStyle(cta).color : null,
          hero: r(document.querySelector('.ts-hero')),
          titleBox: r(h1),
          subBox: r(sub),
          barBox: r(bar),
          imgSrc: img?.getAttribute('src'),
          imgKind: img?.getAttribute('data-hero-poster'),
          imgList: imgs.map((im) => `${im.getAttribute('data-hero-poster')}:${im.getAttribute('src')}`),
          imgLoaded: img?.complete && img?.naturalWidth > 0,
          imgNatural: img ? `${img.naturalWidth}x${img.naturalHeight}` : null,
          imgFilter: img ? getComputedStyle(img).filter : null,
          noOverflow: document.documentElement.scrollWidth <= innerWidth,
          tabs: [...document.querySelectorAll('.ts-hero [role="tab"]')].map((t) => t.innerText.split('\n').filter(Boolean)),
        }
      })
      const isMobile = width < 640
      const subFlat = (measured.subText || '').replace(/\s+/g, '')
      assert.ok(measured.title.includes(copy.title), `${locale} ${width}: title missing`)
      assert.ok(measured.title.includes(copy.line2) || measured.title.replace(/\s+/g, ' ').includes(copy.line2), `${locale} ${width}: line2 missing`)
      for (const line of copy.highlight) {
        assert.ok(subFlat.includes(line.replace(/\s+/g, '')), `${locale} ${width}: subtitle line missing (${line})`)
      }
      assert.ok(!measured.hasParagraph, `${locale} ${width}: hero must stay minimal (no body paragraph)`)
      assert.ok(measured.ctaText.includes(copy.cta), `${locale} ${width}: CTA missing`)
      assert.equal(measured.cta, '/inquiry', `${locale} ${width}: CTA href`)
      assert.equal(measured.ctaCount, 1, `${locale} ${width}: hero must show exactly one CTA (got ${measured.ctaCount})`)
      assert.match(measured.ctaBg || '', /linear-gradient/, `${locale} ${width}: CTA must use brand gradient (${measured.ctaBg})`)
      assert.ok(/rgb\(4, 20, 31\)/.test(measured.ctaColor || ''), `${locale} ${width}: CTA label color (${measured.ctaColor})`)
      if (isMobile) {
        assert.ok(measured.imgSrc?.includes('hero-partnership-mobile'), `${locale} ${width}: mobile poster not used (${measured.imgSrc})`)
      } else {
        assert.ok(measured.imgSrc?.includes('hero-partnership'), `${locale} ${width}: new image not used (${measured.imgSrc})`)
        assert.ok(!measured.imgSrc?.includes('hero-partnership-mobile'), `${locale} ${width}: desktop must not use mobile poster`)
      }
      assert.ok(measured.imgLoaded, `${locale} ${width}: visible hero image not loaded (${measured.imgSrc})`)
      assert.ok(!/blur\(/.test(measured.imgFilter || ''), `${locale} ${width}: hero background must render unblurred (${measured.imgFilter})`)
      assert.ok(measured.subBox.bottom + 12 < measured.barBox.top, `${locale} ${width}: copy collides with bottom bar`)
      assert.ok(measured.titleBox.left >= 0 && measured.titleBox.right <= width, `${locale} ${width}: title overflows horizontally`)
      assert.ok(measured.noOverflow, `${locale} ${width}: page overflows horizontally`)
      assert.equal(measured.tabs.length, 4, `${locale} ${width}: carousel tabs must stay 4`)
      report.push({ locale, ...measured })
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, animations: 'disabled' })
    }
    await context.close()
  }
  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} viewport checks; zh/en slide-1 partnership copy, CTA, new image, carousel, no collisions/overflow`)
  console.log(report.map((r) => `${r.locale} ${r.width}x${r.height} title=${Math.round(r.titleBox.height)}px barTop=${Math.round(r.barBox.top)} img=${r.imgNatural}`).join('\n'))
} finally {
  await browser.close()
}


