import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const out = 'docs/verification/hero-set-top-box'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

const COPY = {
  zh: {
    title: ['智能机顶盒', '全栈存储方案'],
    highlight: 'Android TV 系统盘 · IPTV 启动盘 · 低延迟运行内存',
    desc: ['面向运行 Android TV 或定制作业系统', '基础型 Linux / 直播 IPTV 盒子采用 SPI / Parallel NAND', 'DDR3L / DDR4 提供低延迟运行内存'],
    ctaText: '查看机顶盒存储选型',
    ctaHref: '/products/selection',
    secondaryText: '申请样品与技术支持',
    secondaryHref: '/inquiry',
    tabTitle: '智慧家庭 · 机顶盒存储',
    specs: ['eMMC 5.1 系统主存储', 'SPI / Parallel NAND 启动盘', 'DDR3L / DDR4 运行内存', '主流 SoC 平台兼容'],
    legacyTitle: '面向 AI 算力与大模型',
  },
  en: {
    title: ['Full-Stack Storage', 'for Smart Set-Top Boxes'],
    highlight: 'Android TV System Drive · IPTV Boot Flash · Low-Latency DRAM',
    desc: ['Built for Android TV and custom-OS set-top boxes', 'Entry Linux/IPTV boxes pair SPI or Parallel NAND', 'across Amlogic, HiSilicon, Rockchip and Allwinner'],
    ctaText: 'View STB Storage Selection',
    ctaHref: '/products/selection',
    secondaryText: 'Request Samples & Technical Support',
    secondaryHref: '/inquiry',
    tabTitle: 'Smart STB · Full-Stack Storage',
    specs: ['eMMC 5.1 System Storage', 'SPI / Parallel NAND Boot', 'DDR3L / DDR4 Working Memory', 'Mainstream SoC Compatibility'],
    legacyTitle: 'Custom Firmware Tuning',
  },
}

const SLIDE_IMAGES = [
  { index: 0, src: 'hero-industrial-tablet', aspect: 16 / 9 },
  { index: 1, src: 'hero-wearable-epop', aspect: 16 / 9 },
  { index: 2, src: 'hero-wearable-ring', aspect: 16 / 9 },
  // 第 4 屏按用户要求直出原图（3168×1344，2.36:1），超宽窗口下不再裁掉电视机顶部。
  { index: 3, src: 'hero-set-top-box', aspect: 3168 / 1344, natural: [3168, 1344] },
]

// 在 3168×1344 母版上按列扫描亮度跳变实测：电视机顶边缘位于画面顶部起 8.1% 处。
const TV_TOP_EDGE_FRAC = 0.081

// object-position 的纵向分量归一化到 0（贴顶）~ 1（贴底）。
const verticalPositionFrac = (value) => {
  const keyword = { top: 0, center: 0.5, bottom: 1, left: 0.5, right: 0.5 }
  const tokens = value.trim().split(/\s+/)
  const vertical = tokens.length > 1 ? tokens[1] : tokens[0]
  if (vertical.includes('%')) return Number.parseFloat(vertical) / 100
  if (vertical.includes('px')) return Number.parseFloat(vertical)
  return keyword[vertical] ?? 0.5
}

const readPage = () => {
  const img = document.querySelector('.ts-hero [data-hero-poster]')
  const bar = document.querySelector('.ts-hero > div:last-child')
  const content = document.querySelector('.ts-hero .max-w-3xl')
  const tabs = [...document.querySelectorAll('.ts-hero [role="tab"]')]
  const rail = document.querySelector('[data-hero-specs="rail"]')
  const compact = document.querySelector('[data-hero-specs="compact"]')
  const visibleSpecs = [rail, compact].find(el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0)
  const scrim = document.querySelector('[data-hero-scrim="text"]')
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
    imgNatural: img ? [img.naturalWidth, img.naturalHeight] : null,
    imgRect: r(img),
    imgObjectFit: cs?.objectFit,
    imgFilter: cs?.filter,
    imgOpacity: cs ? Number(cs.opacity) : null,
    scrim: scrim ? {
      background: getComputedStyle(scrim).backgroundImage,
      zIndex: getComputedStyle(scrim).zIndex,
      pointerEvents: getComputedStyle(scrim).pointerEvents,
      rect: r(scrim),
    } : null,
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

const waitForSlideImage = async (page, src) => {
  await page.waitForFunction((src) => {
    const img = document.querySelector('.ts-hero [data-hero-poster]')
    return img?.getAttribute('src')?.includes(src) && img.complete && img.naturalWidth > 0
  }, src)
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

    // 1833×740 是用户反馈电视机顶被裁时的实际窗口比例（2.477），必须常驻回归列表。
    for (const [width, height] of [[1920, 1080], [2560, 1080], [1833, 740], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })

      const frames = []
      for (const slide of SLIDE_IMAGES) {
        await page.locator('.ts-hero [role="tab"]').nth(slide.index).click()
        await waitForSlideImage(page, slide.src)
        const frame = await page.evaluate(() => {
          const img = document.querySelector('.ts-hero [data-hero-poster]')
          const rect = img.getBoundingClientRect()
          const cs = getComputedStyle(img)
          return {
            src: img.getAttribute('src'),
            x: rect.x, y: rect.y, width: rect.width, height: rect.height,
            objectFit: cs.objectFit,
            objectPosition: cs.objectPosition,
            natural: [img.naturalWidth, img.naturalHeight],
            headerHeight: document.querySelector('header')?.getBoundingClientRect().height ?? 0,
          }
        })
        frames.push(frame)
      }

      const base = frames[0]
      frames.forEach((frame, i) => {
        const slide = SLIDE_IMAGES[i]
        assert.equal(frame.x, base.x, `${locale} ${width}x${height}: background frame x changed`)
        assert.equal(frame.y, base.y, `${locale} ${width}x${height}: background frame y changed`)
        assert.equal(frame.width, base.width, `${locale} ${width}x${height}: background frame width changed`)
        assert.equal(frame.height, base.height, `${locale} ${width}x${height}: background frame height changed`)
        assert.equal(frame.objectFit, 'cover', `${locale} ${width}x${height}: background must stay cover`)
        const ratio = frame.natural[0] / frame.natural[1]
        assert.ok(Math.abs(ratio - slide.aspect) / slide.aspect < 0.02, `${locale} ${width}x${height}: poster ${frame.src} aspect ${(ratio).toFixed(4)} != expected ${(slide.aspect).toFixed(4)}`)
        if (slide.natural) assert.deepEqual(frame.natural, slide.natural, `${locale} ${width}x${height}: STB poster must be the user's un-cropped master ${slide.natural.join('x')}`)
        if (slide.index === 3) {
          const scale = Math.max(width / frame.natural[0], height / frame.natural[1])
          const renderedHeight = frame.natural[1] * scale
          const vCrop = 1 - height / renderedHeight
          // 契约变更：原先断言"纵向总裁切 < 2%"，把"裁了多少"和"从哪裁"混为一谈。
          // 2.477:1 这类超宽窗口下必然产生 ~4.8% 纵向裁切，用户要的是电视机完整入画，
          // 所以真正的约束是裁切只能落在画面底部（地板/页签条带），顶部一点都不能动。
          const topCrop = vCrop * verticalPositionFrac(frame.objectPosition)
          assert.ok(topCrop < 0.005, `${locale} ${width}x${height}: STB master must never crop the top of the frame (${(topCrop * 100).toFixed(2)}% off the top)`)
          assert.ok(vCrop < 0.08, `${locale} ${width}x${height}: STB master lost ${(vCrop * 100).toFixed(1)}% to the bottom, the window is too wide for this asset`)
          // 母版实测电视机顶边缘位于画面顶部起 8.1% 处（3168×1344 上按列扫描亮度跳变得出）。
          // cover 后的行位置 = 图片顶边屏幕位置 + 8.1% × 渲染高度，必须落在吸顶导航之下。
          const positionFrac = verticalPositionFrac(frame.objectPosition)
          const imageTop = frame.y + (frame.height - renderedHeight) * positionFrac
          const tvTopY = imageTop + renderedHeight * TV_TOP_EDGE_FRAC
          assert.ok(tvTopY >= 0, `${locale} ${width}x${height}: TV top edge is off-screen at ${tvTopY.toFixed(0)}px`)
          assert.ok(tvTopY >= frame.headerHeight - 10, `${locale} ${width}x${height}: TV top edge at ${tvTopY.toFixed(0)}px is hidden by the ${frame.headerHeight}px sticky header`)
        }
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
      assert.ok(m.imgSrc?.includes('hero-set-top-box'), `${tag}: STB background not used`)
      assert.ok(m.imgLoaded, `${tag}: STB background not loaded`)
      assert.equal(m.imgFilter, 'none', `${tag}: background must render at original fidelity (filter ${m.imgFilter})`)
      assert.equal(m.imgOpacity, 1, `${tag}: background opacity must be 1 (${m.imgOpacity})`)
      assert.ok(m.scrim, `${tag}: text scrim missing`)
      assert.ok(m.scrim.background.includes('linear-gradient'), `${tag}: text scrim gradient missing`)
      assert.equal(m.scrim.pointerEvents, 'none', `${tag}: text scrim must not capture pointer events`)
      assert.equal(m.scrim.zIndex, '1', `${tag}: text scrim z-index`)
      assert.equal(m.scrim.rect.width, width, `${tag}: text scrim width`)
      assert.ok(!m.title.includes(copy.legacyTitle), `${tag}: legacy slide copy still present`)
      assert.equal(m.tabCount, 4, `${tag}: carousel must keep 4 tabs`)
      assert.equal(m.selected, 3, `${tag}: fourth tab should be active`)
      assert.ok(m.activeTab.includes(copy.tabTitle), `${tag}: active tab label`)
      assert.equal(m.specMode, width >= 1280 ? 'rail' : 'compact', `${tag}: spec layout mode`)
      assert.equal(m.specCount, 4, `${tag}: spec item count`)
      for (const spec of copy.specs) assert.ok(m.specText.includes(spec), `${tag}: spec missing "${spec}"`)
      assert.ok(m.contentBottom + 12 < m.barTop, `${tag}: copy collides with bottom bar`)
      assert.ok(m.specsBottom + 12 < m.barTop, `${tag}: specs collide with bottom bar`)
      assert.ok(m.noOverflow, `${tag}: horizontal overflow`)

      await page.locator('.ts-hero [role="tab"]').nth(2).click()
      await waitForSlideImage(page, 'hero-wearable-ring')
      const ringScrim = await page.evaluate(() => Boolean(document.querySelector('[data-hero-scrim="text"]')))
      assert.equal(ringScrim, true, `${tag}: text scrim is global and must render on slide 3 too`)

      await page.locator('.ts-hero [role="tab"]').nth(3).click()
      await waitForSlideImage(page, 'hero-set-top-box')
      await page.screenshot({ path: `${out}/${locale}-${width}x${height}.png`, animations: 'disabled' })
      report.push({ locale, viewport: `${width}x${height}`, slide: 4, frames, ...m })
    }

    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('http://127.0.0.1:3100/', { waitUntil: 'networkidle' })
    await waitForSlideImage(page, 'hero-industrial-tablet')
    const first = await page.evaluate(readPage)
    assert.equal(first.imgFilter, 'none', `${locale}: slide 1 must also render at original fidelity (${first.imgFilter})`)
    assert.equal(first.imgOpacity, 1, `${locale}: slide 1 background opacity must be 1 (${first.imgOpacity})`)
    assert.equal(first.specMode, 'none', `${locale}: slide 1 must not render STB specs`)
    assert.ok(first.scrim, `${locale}: slide 1 must carry the global text scrim`)
    report.push({ locale, viewport: '1920x1080', slide: 1, ...first })

    await context.close()
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  const stb = report.filter(r => r.slide === 4)
  console.log(`PASS: ${stb.length} set-top-box viewport checks + fixed frame across 4 slides + un-cropped STB master + slide-1 isolation`)
  console.log(stb.map(r => `${r.locale} ${r.viewport} filter=${r.imgFilter} opacity=${r.imgOpacity} specs=${r.specMode} contentBottom=${Math.round(r.contentBottom)} barTop=${Math.round(r.barTop)} frame=${Math.round(r.frames[0].width)}x${Math.round(r.frames[0].height)}`).join('\n'))
} finally {
  await browser.close()
}
