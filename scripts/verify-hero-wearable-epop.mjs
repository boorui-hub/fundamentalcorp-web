import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-wearable-epop'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const COPY = {
  zh: {
    title: ['方寸之间', '澎湃于芯'],
    highlight: '新一代旗舰智能穿戴 · 高集成 ePOP 嵌入式存储方案',
    desc: ['打破穿戴设备的尺寸与功耗极限', '释放高达 60% 的宝贵空间'],
    ctaText: '查看 ePOP 规格书与选型指南',
    ctaHref: '/products/series/epop',
    secondaryText: '申请样品与开发套件',
    secondaryHref: '/inquiry',
    tabTitle: '智能穿戴 · ePOP 封装',
    specs: ['3D 立体封装 · 极致节省空间', '微安级超低功耗待机', '高频低延迟数据读写', '严苛工规级可靠性测试'],
    legacyTitle: '全场景智能车规存储',
  },
  en: {
    title: ['Ultra-Compact Architecture', 'Limitless Potential'],
    highlight: 'Next-Gen Flagship Wearables · Highly Integrated ePOP Storage',
    desc: ['Break through the size and power limits of wearable devices', 'freeing up to 60% of valuable PCB space'],
    ctaText: 'View ePOP Specs & Selection Guide',
    ctaHref: '/products/series/epop',
    secondaryText: 'Request Samples & Dev Kits',
    secondaryHref: '/inquiry',
    tabTitle: 'Wearable ePOP · 3D Stacked',
    specs: ['3D Stacked Package', 'Ultra-Low µA Standby', 'High-Speed, Low-Latency I/O', 'Rugged Reliability'],
    legacyTitle: 'Full-scenario smart automotive storage',
  },
}

const readPage = () => {
  const img = document.querySelector('.ts-hero img')
  const bar = document.querySelector('.ts-hero > div:last-child')
  const content = document.querySelector('.ts-hero .max-w-3xl')
  const tabs = [...document.querySelectorAll('.ts-hero [role="tab"]')]
  const rail = document.querySelector('[data-hero-specs="rail"]')
  const compact = document.querySelector('[data-hero-specs="compact"]')
  const visibleSpecs = [rail, compact].find(el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0)
  const r = el => el?.getBoundingClientRect().toJSON()
  const cs = img ? getComputedStyle(img) : null
  return {
    width: innerWidth,
    title: document.querySelector('.ts-hero h1')?.innerText,
    highlight: document.querySelector('[data-builder-field="titleHighlight"]')?.innerText,
    desc: document.querySelector('[data-builder-field="text"]')?.innerText,
    ctaText: document.querySelector('a[data-builder-field="buttonLabel"]')?.innerText,
    ctaHref: document.querySelector('a[data-builder-field="buttonLabel"]')?.getAttribute('href'),
    secondaryText: document.querySelector('a[data-builder-field="secondaryButtonLabel"]')?.innerText,
    secondaryHref: document.querySelector('a[data-builder-field="secondaryButtonLabel"]')?.getAttribute('href'),
    imgSrc: img?.getAttribute('src'),
    imgLoaded: Boolean(img?.complete && img?.naturalWidth > 0),
    imgFilter: cs?.filter,
    imgOpacity: cs ? Number(cs.opacity) : null,
    tabCount: tabs.length,
    selected: tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'),
    activeTab: tabs.find(t => t.getAttribute('aria-selected') === 'true')?.innerText,
    specMode: visibleSpecs === rail ? 'rail' : visibleSpecs === compact ? 'compact' : 'none',
    specText: visibleSpecs?.innerText,
    specCount: visibleSpecs ? visibleSpecs.querySelectorAll(':scope > div').length - (visibleSpecs === rail ? 1 : 0) : 0,
    contentBottom: r(content)?.bottom,
    specsBottom: r(visibleSpecs)?.bottom,
    barTop: r(bar)?.top,
    noOverflow: document.documentElement.scrollWidth <= innerWidth,
  }
}

try {
  for (const [locale, copy] of Object.entries(COPY)) {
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
        const img = document.querySelector('.ts-hero img')
        return img?.getAttribute('src')?.includes('hero-wearable-epop') && img.complete && img.naturalWidth > 0
      })
      const m = await page.evaluate(readPage)
      const tag = `${locale} ${width}x${height}`

      for (const line of copy.title) assert.ok(m.title.includes(line), `${tag}: title missing "${line}"`)
      assert.ok(m.highlight.includes(copy.highlight), `${tag}: highlight missing`)
      for (const snippet of copy.desc) assert.ok(m.desc.includes(snippet), `${tag}: description missing "${snippet}"`)
      assert.ok(m.ctaText.includes(copy.ctaText), `${tag}: primary CTA label`)
      assert.equal(m.ctaHref, copy.ctaHref, `${tag}: primary CTA href`)
      assert.ok(m.secondaryText.includes(copy.secondaryText), `${tag}: secondary CTA label`)
      assert.equal(m.secondaryHref, copy.secondaryHref, `${tag}: secondary CTA href`)
      assert.ok(m.imgSrc?.includes('hero-wearable-epop'), `${tag}: wearable background not used`)
      assert.ok(m.imgLoaded, `${tag}: wearable background not loaded`)
      assert.equal(m.imgFilter, 'none', `${tag}: background must render at original fidelity (filter ${m.imgFilter})`)
      assert.equal(m.imgOpacity, 1, `${tag}: background opacity must be 1 (${m.imgOpacity})`)
      assert.ok(!m.title.includes(copy.legacyTitle), `${tag}: legacy automotive copy still present`)
      assert.equal(m.tabCount, 4, `${tag}: carousel must keep 4 tabs`)
      assert.equal(m.selected, 1, `${tag}: second tab should be active`)
      assert.ok(m.activeTab.includes(copy.tabTitle), `${tag}: active tab label`)
      assert.equal(m.specMode, width >= 1280 ? 'rail' : 'compact', `${tag}: spec layout mode`)
      assert.equal(m.specCount, 4, `${tag}: spec item count`)
      for (const spec of copy.specs) assert.ok(m.specText.includes(spec), `${tag}: spec missing "${spec}"`)
      assert.ok(m.contentBottom + 12 < m.barTop, `${tag}: copy collides with bottom bar`)
      assert.ok(m.specsBottom + 12 < m.barTop, `${tag}: specs collide with bottom bar`)
      assert.ok(m.noOverflow, `${tag}: horizontal overflow`)

      report.push({ locale, viewport: `${width}x${height}`, slide: 2, ...m })
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, animations: 'disabled' })
    }

    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => {
      const img = document.querySelector('.ts-hero img')
      return img?.getAttribute('src')?.includes('hero-industrial-tablet') && img.complete
    })
    const first = await page.evaluate(readPage)
    assert.equal(first.imgFilter, 'none', `${locale}: slide 1 must also render at original fidelity (${first.imgFilter})`)
    assert.equal(first.imgOpacity, 1, `${locale}: slide 1 background opacity must be 1 (${first.imgOpacity})`)
    assert.equal(first.specMode, 'none', `${locale}: slide 1 must not render wearable specs`)
    report.push({ locale, viewport: '1920x1080', slide: 1, ...first })

    await context.close()
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  const wearable = report.filter(r => r.slide === 2)
  console.log(`PASS: ${wearable.length} wearable viewport checks + per-slide fidelity isolation`)
  console.log(wearable.map(r => `${r.locale} ${r.viewport} filter=${r.imgFilter} opacity=${r.imgOpacity} specs=${r.specMode} barTop=${Math.round(r.barTop)}`).join('\n'))
} finally {
  await browser.close()
}
