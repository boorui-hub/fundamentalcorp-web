import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-smart-ring'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const COPY = {
  zh: {
    title: ['微型封装', '赋能微界智能'],
    highlight: '超微型嵌入式存储解决方案 · 智能穿戴与微型IoT核心动力',
    desc: ['专为智能指环、穿戴设备及超紧凑硬件打造的', '连续传感器数据采集（HRV/SpO2/EDA）'],
    ctaText: '查看微型存储选型指南',
    ctaHref: '/products/selection',
    secondaryText: '索取样品与测试套件',
    secondaryHref: '/inquiry',
    tabTitle: '智能指环 · 微型封装',
    specs: ['Ultra-Compact BGA / ePOP 架构', '微安级（μA）超低静态功耗', '高耐用度与确定性写入', '工规级严苛可靠性与宽温支持'],
    legacyTitle: '高集成度微型闪存',
  },
  en: {
    title: ['Micro-Engineered Storage', 'for Next-Gen Wearables'],
    highlight: 'Ultra-Compact Embedded Storage Solutions for Smart Wearables & Micro-IoT',
    desc: ['Engineered for smart rings, advanced hearables', 'optimize board space by up to 50%'],
    ctaText: 'View Wearable Spec Guide',
    ctaHref: '/products/selection',
    secondaryText: 'Request Samples & Reference Designs',
    secondaryHref: '/inquiry',
    tabTitle: 'Smart Ring · Micro Packaging',
    specs: ['3D Stacked Micro-Packaging', 'Ultra-Low Standby Power & Deep Sleep', 'Deterministic Endurance & Wear-Leveling', 'Industrial-Grade Quality & Reliability'],
    legacyTitle: 'High-Density ePOP',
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
      await page.locator('.ts-hero [role="tab"]').nth(2).click()
      await page.waitForFunction(() => {
        const img = document.querySelector('.ts-hero img')
        return img?.getAttribute('src')?.includes('hero-wearable-ring') && img.complete && img.naturalWidth > 0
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
      assert.ok(m.imgSrc?.includes('hero-wearable-ring'), `${tag}: ring background not used`)
      assert.ok(m.imgLoaded, `${tag}: ring background not loaded`)
      assert.equal(m.imgFilter, 'none', `${tag}: background must render at original fidelity (filter ${m.imgFilter})`)
      assert.equal(m.imgOpacity, 1, `${tag}: background opacity must be 1 (${m.imgOpacity})`)
      assert.ok(!m.title.includes(copy.legacyTitle), `${tag}: legacy ePOP copy still present`)
      assert.equal(m.tabCount, 4, `${tag}: carousel must keep 4 tabs`)
      assert.equal(m.selected, 2, `${tag}: third tab should be active`)
      assert.ok(m.activeTab.includes(copy.tabTitle), `${tag}: active tab label`)
      assert.equal(m.specMode, width >= 1280 ? 'rail' : 'compact', `${tag}: spec layout mode`)
      assert.equal(m.specCount, 4, `${tag}: spec item count`)
      for (const spec of copy.specs) assert.ok(m.specText.includes(spec), `${tag}: spec missing "${spec}"`)
      assert.ok(m.contentBottom + 12 < m.barTop, `${tag}: copy collides with bottom bar`)
      assert.ok(m.specsBottom + 12 < m.barTop, `${tag}: specs collide with bottom bar`)
      assert.ok(m.noOverflow, `${tag}: horizontal overflow`)

      report.push({ locale, viewport: `${width}x${height}`, slide: 3, ...m })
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
    assert.equal(first.specMode, 'none', `${locale}: slide 1 must not render ring specs`)
    report.push({ locale, viewport: '1920x1080', slide: 1, ...first })

    await context.close()
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  const ring = report.filter(r => r.slide === 3)
  console.log(`PASS: ${ring.length} smart-ring viewport checks + slide-1 fidelity isolation`)
  console.log(ring.map(r => `${r.locale} ${r.viewport} filter=${r.imgFilter} opacity=${r.imgOpacity} specs=${r.specMode} contentBottom=${Math.round(r.contentBottom)} barTop=${Math.round(r.barTop)}`).join('\n'))
} finally {
  await browser.close()
}
