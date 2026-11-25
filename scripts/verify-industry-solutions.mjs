import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const BASE = 'http://127.0.0.1:3100'
const out = 'docs/verification/industry-solutions'
await fs.mkdir(out, { recursive: true })

const COPY = {
  zh: {
    heading: '行业解决方案',
    pills: ['移动终端', '功能设备', '智能家居', '智能穿戴', '网通设备', '商业电子', '智慧终端', '工业控制', '安防监控', '车载应用', '人工智能'],
    viewAll: '查看全部行业应用',
    cta: '了解详情',
    bentoTitle: 'AI 赋能千行百业，驱动场景智能升级',
    featured: ['从启动瞬间', '汽车电子'],
  },
  en: {
    heading: 'Industry Solutions',
    pills: ['Mobile Devices', 'Feature Devices', 'Smart Home', 'Wearables', 'Networking', 'Commercial Electronics', 'Smart Terminals', 'Industrial Control', 'Security & Surveillance', 'Automotive', 'Artificial Intelligence'],
    viewAll: 'View All Applications',
    cta: 'Explore Solution',
    bentoTitle: 'AI-Empowered Industry Memory Solutions',
    featured: ['From the first ignition', 'Automotive'],
  },
}

const APPLICATION_SLUGS = [
  'smart-car', 'xr-ar', 'industrial-pc', 'tablet', 'watch', 'set-top-box',
  'ai-edge', 'networking', 'smart-home', 'consumer', 'medical', 'security',
  'industrial', 'automotive',
]

const readHome = () => {
  const section = document.querySelector('#solutions')
  const card = section?.querySelector('article.industry-solution-card')
  const pills = [...(section?.querySelectorAll('[role="group"] button[aria-pressed]') || [])]
  const dots = [...(section?.querySelectorAll('button') || [])].filter(b => b.className.includes('h-2 '))
  const cta = card?.querySelector('a[href^="/applications/"]')
  const span = cta?.querySelector('span')
  const image = card?.querySelector('img')
  const counter = [...(card?.querySelectorAll('span') || [])]
    .find(el => /^\d{2} \/ \d{2}$/.test(el.textContent.trim()))
  const h3 = card?.querySelector('h3')
  const redLine = h3?.nextElementSibling
  const imageBox = card?.querySelector(':scope > div')
  const arrowRects = [...(card?.querySelectorAll('button') || [])]
    .filter(b => b.querySelector('svg'))
    .map(b => b.getBoundingClientRect().toJSON())
  const r = el => el?.getBoundingClientRect().toJSON()
  const cs = el => el ? getComputedStyle(el) : null
  const pillLabels = pills.map(p => p.textContent.trim())
  return {
    width: innerWidth,
    exists: Boolean(section),
    bg: cs(section)?.backgroundColor,
    tag: section?.querySelector('span')?.textContent.trim(),
    heading: section?.querySelector('h2')?.textContent.trim(),
    pillCount: pills.length,
    pillLabels,
    activePill: pills.findIndex(p => p.getAttribute('aria-pressed') === 'true'),
    cardH3: h3?.textContent.trim(),
    redLine: redLine?.textContent.trim(),
    counter: counter?.textContent.trim(),
    ctaText: span?.textContent.trim(),
    ctaHref: cta?.getAttribute('href'),
    ctaColor: cs(cta)?.color,
    ctaBg: cs(cta)?.backgroundColor,
    imageSrc: decodeURIComponent(image?.currentSrc || image?.getAttribute('src') || ''),
    imageLoaded: Boolean(image?.complete && image?.naturalWidth > 0),
    imageHeight: Math.round(r(image)?.height || 0),
    imageTop: Math.round(r(image)?.top || 0),
    imageBottom: Math.round(r(imageBox)?.bottom || 0),
    contentTop: Math.round(r(h3)?.top || 0),
    arrowRects: arrowRects.map(a => ({ top: Math.round(a.top), bottom: Math.round(a.bottom) })),
    dotCount: dots.length,
    activeDot: dots.findIndex(d => d.getAttribute('aria-current') === 'true'),
    viewAllHref: [...section.querySelectorAll('a')].find(a => a.textContent.includes('查看全部') || a.textContent.includes('View All'))?.getAttribute('href'),
    cardColumns: cs(card)?.gridTemplateColumns.split(' ').filter(Boolean).length,
    noOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
    oldBentoOnHome: Boolean(document.querySelector('#application-solutions')),
  }
}

const readApplications = () => {
  const section = document.querySelector('#application-solutions')
  const links = [...(section?.querySelectorAll('a[href^="/applications/"]') || [])]
  const lower = links.slice(5)
  const rows = new Set(lower.map(a => Math.round(a.getBoundingClientRect().top / 2) * 2))
  const featured = links[0]
  const image = featured?.querySelector('img')
  const card = el => {
    const cs = getComputedStyle(el)
    return {
      href: el.getAttribute('href'),
      title: el.querySelector('h3')?.textContent.trim(),
      bg: cs.backgroundColor,
    }
  }
  return {
    width: innerWidth,
    exists: Boolean(section),
    heading: section?.querySelector('h2')?.textContent.trim(),
    linkCount: links.length,
    uniqueHrefs: [...new Set(links.map(a => a.getAttribute('href')))].sort(),
    cards: links.map(card),
    featuredHref: featured?.getAttribute('href'),
    featuredBg: featured ? getComputedStyle(featured).backgroundColor : null,
    featuredImageLoaded: Boolean(image?.complete && image?.naturalWidth > 0),
    lowerRows: rows.size,
    homeSectionOnApplications: Boolean(document.querySelector('#solutions')),
    noOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
  }
}

const waitForImages = async page => {
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll('#solutions img, #application-solutions img')]
    return images.length > 0 && images.every(img => img.complete && img.naturalWidth > 0)
  }, null, { timeout: 15000 })
}

const report = []
const browser = await chromium.launch({ channel: 'chrome', headless: true })

try {
  for (const [locale, copy] of Object.entries(COPY)) {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: 'reduce',
      locale: locale === 'zh' ? 'zh-CN' : 'en-US',
    })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: BASE }])
    const page = await context.newPage()
    const checkedLinks = new Set()

    for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844]]) {
      const tag = `${locale} ${width}x${height} (home)`
      await page.setViewportSize({ width, height })
      await page.goto(BASE + '/', { waitUntil: 'networkidle' })
      await page.locator('#solutions').scrollIntoViewIfNeeded()
      await waitForImages(page)

      let m = await page.evaluate(readHome)
      assert.ok(m.exists, `${tag}: #solutions missing`)
      assert.equal(m.bg, 'rgb(238, 242, 247)', `${tag}: section must use light background`)
      assert.equal(m.heading, copy.heading, `${tag}: heading`)
      assert.equal(m.pillCount, 11, `${tag}: pill count`)
      assert.deepEqual(m.pillLabels, copy.pills, `${tag}: pill labels`)
      assert.equal(m.activePill, 0, `${tag}: first pill active`)
      assert.equal(m.cardH3, copy.pills[0], `${tag}: initial card category`)
      assert.ok(m.redLine && m.redLine.length > 0, `${tag}: solution line empty`)
      assert.equal(m.counter, '01 / 11', `${tag}: initial counter`)
      assert.equal(m.ctaText, copy.cta, `${tag}: CTA label`)
      assert.equal(m.ctaHref, '/applications/tablet', `${tag}: CTA href`)
      assert.equal(m.ctaColor, 'rgb(255, 255, 255)', `${tag}: CTA text must be white, got ${m.ctaColor}`)
      assert.equal(m.ctaBg, 'rgb(11, 27, 51)', `${tag}: CTA background`)
      assert.ok(/\/images\/|\/api\/media\/file\//.test(m.imageSrc || ''), `${tag}: card image src (${m.imageSrc})`)
      assert.ok(m.imageLoaded, `${tag}: card image not loaded`)
      assert.equal(m.arrowRects.length, 2, `${tag}: arrow count`)
      assert.ok(
        m.arrowRects.every(a => a.top >= m.imageTop && a.bottom <= m.imageBottom),
        `${tag}: arrows must stay inside the image area (${JSON.stringify(m.arrowRects)} vs ${m.imageTop}-${m.imageBottom})`
      )
      assert.equal(m.dotCount, 11, `${tag}: dot count`)
      assert.equal(m.activeDot, 0, `${tag}: first dot active`)
      assert.equal(m.viewAllHref, '/applications', `${tag}: view-all href`)
      assert.equal(m.cardColumns, width >= 1024 ? 2 : 1, `${tag}: card columns`)
      assert.ok(!m.oldBentoOnHome, `${tag}: old bento must not render on homepage`)
      assert.ok(m.noOverflow, `${tag}: horizontal overflow`)
      if (width < 1024) assert.ok(m.contentTop > m.imageTop, `${tag}: image should stack above copy`)

      m = await page.evaluate(readHome)
      report.push({ locale, viewport: `${width}x${height}`, page: 'home', ...m })
      await page.locator('#solutions').screenshot({ path: `${out}/${locale}-home-${width}.png`, animations: 'disabled' })

      const tagApps = `${locale} ${width}x${height} (applications)`
      await page.goto(BASE + '/applications', { waitUntil: 'networkidle' })
      await page.locator('#application-solutions').scrollIntoViewIfNeeded()
      await waitForImages(page)

      const a = await page.evaluate(readApplications)
      assert.ok(a.exists, `${tagApps}: #application-solutions missing`)
      assert.equal(a.heading, copy.bentoTitle, `${tagApps}: section heading`)
      assert.equal(a.linkCount, 14, `${tagApps}: all application cards must render`)
      assert.deepEqual(a.uniqueHrefs, [...APPLICATION_SLUGS].sort().map(s => `/applications/${s}`), `${tagApps}: application hrefs`)
      assert.equal(a.featuredHref, '/applications/smart-car', `${tagApps}: featured card`)
      assert.ok(a.featuredImageLoaded, `${tagApps}: featured image not loaded`)
      assert.equal(a.lowerRows, width >= 768 ? 3 : 9, `${tagApps}: lower cards must flow into ${width >= 768 ? 3 : 9} rows, got ${a.lowerRows}`)
      assert.ok(a.cards.every(c => c.title && c.title.length > 0), `${tagApps}: empty card title`)
      assert.ok(!a.homeSectionOnApplications, `${tagApps}: light solutions section must stay on homepage`)
      assert.ok(a.noOverflow, `${tagApps}: horizontal overflow`)
      a.cards.forEach(card => {
        assert.ok(card.href?.startsWith('/applications/'), `${tagApps}: invalid card href ${card.href}`)
        checkedLinks.add(card.href)
      })

      report.push({ locale, viewport: `${width}x${height}`, page: 'applications', ...a })
      if (width === 1440) {
        await page.screenshot({ path: `${out}/${locale}-applications-${width}.png`, fullPage: true, animations: 'disabled' })
      } else {
        await page.locator('#application-solutions').screenshot({ path: `${out}/${locale}-applications-${width}.png`, animations: 'disabled' })
      }
    }

    for (const href of checkedLinks) {
      const response = await page.request.get(BASE + href)
      assert.equal(response.status(), 200, `${locale}: ${href} returned ${response.status()}`)
    }

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(BASE + '/', { waitUntil: 'networkidle' })
    await waitForImages(page)
    await page.locator('#solutions').scrollIntoViewIfNeeded()

    const cards = page.locator('#solutions article.industry-solution-card')
    await page.locator('#solutions [role="group"] button[aria-pressed]').nth(4).click()
    await page.waitForFunction(() => /05 \/ 11/.test(document.querySelector('#solutions article')?.textContent || ''))
    const switched = await page.evaluate(readHome)
    assert.equal(switched.activePill, 4, `${locale}: pill click active state`)
    assert.equal(switched.cardH3, copy.pills[4], `${locale}: pill click card category`)
    assert.equal(switched.counter, '05 / 11', `${locale}: pill click counter`)
    assert.ok(switched.imageSrc?.length > 0, `${locale}: switched card image missing`)
    assert.equal(switched.ctaHref, '/applications/networking', `${locale}: switched card CTA`)

    const arrows = page.locator('#solutions button:has(svg)')
    assert.equal(await arrows.count(), 2, `${locale}: expected previous/next arrow buttons`)
    await arrows.nth(1).click()
    await page.waitForFunction(() => /06 \/ 11/.test(document.querySelector('#solutions article')?.textContent || ''))
    await arrows.nth(0).click()
    await page.waitForFunction(() => /05 \/ 11/.test(document.querySelector('#solutions article')?.textContent || ''))
    await arrows.nth(0).click()
    await page.waitForFunction(() => /04 \/ 11/.test(document.querySelector('#solutions article')?.textContent || ''))
    const arrowed = await page.evaluate(readHome)
    assert.equal(arrowed.activePill, 3, `${locale}: next then prev arrows`)

    const dots = page.locator('#solutions button.h-2')
    assert.equal(await dots.count(), 11, `${locale}: dot pager count`)
    await dots.first().click()
    await page.waitForFunction(() => /01 \/ 11/.test(document.querySelector('#solutions article')?.textContent || ''))
    const dotted = await page.evaluate(readHome)
    assert.equal(dotted.activePill, 0, `${locale}: dot navigation`)

    const categories = []
    for (let i = 0; i < copy.pills.length; i++) {
      const counter = `${String(i + 1).padStart(2, '0')} / 11`
      await page.locator('#solutions [role="group"] button[aria-pressed]').nth(i).click()
      await page.waitForFunction(
        expected => document.querySelector('#solutions article')?.textContent.includes(expected),
        counter
      )
      await page.waitForFunction(() => {
        const img = document.querySelector('#solutions article img')
        return Boolean(img?.complete && img?.naturalWidth > 0)
      }, null, { timeout: 15000 })
      const state = await page.evaluate(readHome)
      assert.equal(state.activePill, i, `${locale}: category ${i + 1} active state`)
      assert.equal(state.cardH3, copy.pills[i], `${locale}: category ${i + 1} label`)
      assert.equal(state.counter, counter, `${locale}: category ${i + 1} counter`)
      assert.ok(state.imageLoaded, `${locale}: category ${i + 1} image not loaded`)
      assert.ok(state.ctaHref?.startsWith('/applications/'), `${locale}: category ${i + 1} CTA href`)
      categories.push({ index: i + 1, label: state.cardH3, counter: state.counter, href: state.ctaHref, image: state.imageSrc })
    }

    const cta = page.locator('#solutions article a[href^="/applications/"]')
    const ctaBox = await cta.boundingBox()
    assert.ok(ctaBox && ctaBox.width > 120 && ctaBox.height > 36, `${locale}: CTA box too small`)
    await cta.hover()
    await page.waitForTimeout(250)
    const hovered = await page.evaluate(() => {
      const el = document.querySelector('#solutions article a[href^="/applications/"]')
      const cs = getComputedStyle(el)
      return { color: cs.color, bg: cs.backgroundColor }
    })
    assert.equal(hovered.color, 'rgb(255, 255, 255)', `${locale}: CTA hover text color`)
    assert.equal(hovered.bg, 'rgb(230, 0, 18)', `${locale}: CTA hover background`)

    report.push({ locale, viewport: '1440x900', page: 'home-interaction', switched, arrowed, dotted, hovered, categories, dots: await dots.count(), cards: await cards.count() })

    await context.close()
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  const homes = report.filter(r => r.page === 'home')
  const apps = report.filter(r => r.page === 'applications')
  console.log(`PASS: ${homes.length} homepage viewport checks + ${apps.length} applications viewport checks + interactions + 14 links x 2 locales`)
  console.log(homes.map(r => `${r.locale} ${r.viewport} pills=${r.pillCount} active=${r.activePill} counter=${r.counter} cta=${r.ctaColor}`).join('\n'))
  console.log(apps.map(r => `${r.locale} ${r.viewport} cards=${r.linkCount} lowerRows=${r.lowerRows}`).join('\n'))
} finally {
  await browser.close()
}
