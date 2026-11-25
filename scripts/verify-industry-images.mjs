import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'

const BASE = 'http://127.0.0.1:3100'
const out = 'docs/verification/industry-images'
await fs.mkdir(out, { recursive: true })

const md5 = async (file) => createHash('md5').update(await fs.readFile(file)).digest('hex')

// 3904 × 1088 母版按右侧 37% 裁切复核（scratch/probe-security-crop.mjs）：
// FORESEE 标签框左边缘在画面宽度 0.6775 处，枪机蓝色取景框左边缘在 0.753 处。
const LABEL_LEFT_FRAC = 0.6775
const CAMERA_LEFT_FRAC = 0.753

const SLIDES = [
  {
    pill: 1, counter: '02 / 11', slug: 'consumer', file: 'industry-feature-device-pos.jpg',
    source: 'scratch/industry-feature-device-pos.jpg', master: [2400, 1792],
    alt: { zh: 'POS 收银终端与手持数据采集器围绕 SPI NAND 芯片组网', en: 'POS terminals and handheld collectors built around SPI NAND' },
  },
  {
    pill: 8, counter: '09 / 11', slug: 'security', file: 'industry-security-surveillance.jpg',
    source: 'scratch/industry-security-surveillance.jpg', master: [3904, 1088], position: 'right',
    alt: { zh: '厂区走廊枪机监控与 FORESEE eMMC / MicroSD 存储卡', en: 'Factory-corridor bullet camera with FORESEE eMMC / MicroSD storage' },
  },
  {
    pill: 10, counter: '11 / 11', slug: 'ai-edge', file: 'industry-ai-edge-robot.jpg',
    source: 'scratch/industry-ai-edge-robot.jpg', master: [2400, 1792],
    alt: { zh: '人形机器人与四足机器人在实验车间协同调试', en: 'Humanoid and quadruped robots cooperating in a robotics lab' },
  },
  {
    pill: 9, counter: '10 / 11', slug: 'smart-car', file: 'industry-automotive-hbm.jpg',
    source: 'scratch/industry-automotive-hbm.jpg', master: [2400, 1792],
    alt: { zh: '智能座舱仪表台、中控屏与车载内存芯片', en: 'Smart cockpit dashboard, centre display and an in-vehicle memory chip' },
  },
  {
    // 这一屏 `useOwnImage`，配图是仓库里的静态资源而非 CMS 媒体（`tablet` 应用文档与「移动终端」共用，不能挂上去）。
    pill: 5, counter: '06 / 11', slug: 'commercial-electronics', file: 'commercial-terminal-kiosk.jpg',
    source: 'scratch/commercial-terminal-kiosk.jpg', asset: 'public/images/industry/commercial-terminal-kiosk.jpg',
    url: '/images/industry/commercial-terminal-kiosk.jpg', master: [2400, 1792],
    alt: {
      zh: '便利店自助收银终端与顾客结账场景，背景为电子菜单与叫号屏',
      en: 'Self-checkout terminal in a convenience store, with a digital menu and call board behind it',
    },
  },
]

// object-position 的水平分量归一化到 0（贴左）~ 1（贴右）。
const horizontalPositionFrac = (value) => {
  const keyword = { left: 0, center: 0.5, right: 1 }
  const tokens = value.trim().split(/\s+/)
  const horizontal = tokens.length > 1 ? tokens[0] : tokens[0]
  if (horizontal.includes('%')) return Number.parseFloat(horizontal) / 100
  if (horizontal.includes('px')) return Number.parseFloat(horizontal)
  return keyword[horizontal] ?? 0.5
}

const readCard = () => {
  const img = document.querySelector('#solutions article.industry-solution-card img')
  const counter = document.querySelector('#solutions article.industry-solution-card span')
  if (!img) return { missing: true }
  const cs = getComputedStyle(img)
  const rect = img.getBoundingClientRect()
  const box = img.parentElement
  const dimLayers = box ? [...box.querySelectorAll('div[aria-hidden="true"]')].filter(
    (d) => getComputedStyle(d).backgroundImage.includes('linear-gradient') || Number(getComputedStyle(d).opacity) < 1,
  ).length : 0
  return {
    src: img.getAttribute('src'),
    alt: img.getAttribute('alt'),
    complete: img.complete,
    natural: [img.naturalWidth, img.naturalHeight],
    rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    objectFit: cs.objectFit,
    objectPosition: cs.objectPosition,
    filter: cs.filter,
    opacity: Number(cs.opacity),
    dimLayers,
    counter: counter?.innerText,
    heading: document.querySelector('#solutions article h3')?.innerText,
    noOverflow: document.documentElement.scrollWidth <= innerWidth,
  }
}

const decodedUrl = (src) => {
  if (!src) return ''
  if (!src.startsWith('/_next/image')) return src
  return new URL(src, BASE).searchParams.get('url') || ''
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

try {
  // 素材本体必须是用户给的那张原图：磁盘文件与源文件逐字节一致，未经二次编码。
  for (const slide of SLIDES) {
    const asset = slide.asset || `public/media/${slide.file}`
    const [sourceHash, assetHash] = await Promise.all([md5(slide.source), md5(asset)])
    assert.equal(assetHash, sourceHash, `${asset} on disk differs from the supplied master ${slide.source}`)
  }

  for (const locale of ['zh', 'en']) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      locale: locale === 'zh' ? 'zh-CN' : 'en-US',
    })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: BASE }])
    const page = await context.newPage()

    for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 800], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
      await page.locator('#solutions').scrollIntoViewIfNeeded()

      for (const slide of SLIDES) {
        const tag = `${locale} ${width}x${height} ${slide.slug}`
        await page.locator('#solutions [role="group"] button[aria-pressed]').nth(slide.pill).click()
        await page.waitForFunction((file) => {
          const img = document.querySelector('#solutions article.industry-solution-card img')
          if (!img?.getAttribute('src')) return false
          const url = img.getAttribute('src').startsWith('/_next/image')
            ? new URL(img.getAttribute('src'), location.origin).searchParams.get('url') || ''
            : img.getAttribute('src')
          return url.includes(file) && img.complete && img.naturalWidth > 0
        }, slide.file)

        const card = await page.evaluate(readCard)
        assert.ok(!card.missing, `${tag}: carousel card image missing`)
        assert.ok(!card.src.includes('circuit'), `${tag}: still serving the old circuit.jpg (${card.src})`)
        assert.equal(decodedUrl(card.src), slide.url || `/api/media/file/${slide.file}`, `${tag}: served media`)
        assert.equal(card.alt, slide.alt[locale], `${tag}: alt must be the localized media description`)
        assert.equal(card.counter, slide.counter, `${tag}: slide counter`)
        assert.equal(card.objectFit, 'cover', `${tag}: image must keep cover, not stretch`)
        assert.equal(card.filter, 'none', `${tag}: image must render at original fidelity (filter ${card.filter})`)
        assert.equal(card.opacity, 1, `${tag}: image opacity must be 1 (${card.opacity})`)
        assert.equal(card.dimLayers, 0, `${tag}: a gradient/overlay layer is dimming the master (${card.dimLayers})`)
        assert.ok(card.noOverflow, `${tag}: horizontal overflow`)

        const [mw, mh] = slide.master
        const ratio = card.natural[0] / card.natural[1]
        assert.ok(Math.abs(ratio - mw / mh) / (mw / mh) < 0.02, `${tag}: delivered aspect ${ratio.toFixed(4)} != master ${(mw / mh).toFixed(4)}`)

        const scale = Math.max(card.rect.width / card.natural[0], card.rect.height / card.natural[1])
        const renderedWidth = card.natural[0] * scale
        const renderedHeight = card.natural[1] * scale
        // cover 会把源图放大到铺满框：交付宽度必须盖住放大后的渲染宽度，否则画面发糊。
        assert.ok(card.natural[0] >= renderedWidth * 0.9, `${tag}: delivered ${card.natural[0]}px must cover the ${renderedWidth.toFixed(0)}px rendered width (browser would upscale)`)
        const hCrop = 1 - card.rect.width / renderedWidth
        const vCrop = 1 - card.rect.height / renderedHeight
        const positionFrac = horizontalPositionFrac(card.objectPosition)
        // 被裁掉的宽度按锚点分配：贴右时全部让给画面左侧。
        const leftCrop = hCrop * positionFrac
        const visibleLeftFrac = leftCrop
        const rightEdgeFrac = 1 - hCrop * (1 - positionFrac)

        if (slide.position === 'right') {
          assert.equal(positionFrac, 1, `${tag}: wide banner must be anchored right, got ${card.objectPosition}`)
          // 通栏横幅高度方向必须完整保留，否则走廊透视会被切掉一截。
          assert.ok(vCrop < 0.01, `${tag}: wide banner lost ${(vCrop * 100).toFixed(1)}% vertically`)
          assert.ok(visibleLeftFrac <= CAMERA_LEFT_FRAC, `${tag}: camera cut off — visible strip starts at ${(visibleLeftFrac * 100).toFixed(1)}% > ${(CAMERA_LEFT_FRAC * 100).toFixed(1)}%`)
          assert.ok(rightEdgeFrac >= 0.995, `${tag}: right edge of the banner is not in frame`)
          if (width >= 1280) {
            assert.ok(visibleLeftFrac <= LABEL_LEFT_FRAC, `${tag}: FORESEE label cut off at ${width}px — strip starts at ${(visibleLeftFrac * 100).toFixed(1)}% > ${(LABEL_LEFT_FRAC * 100).toFixed(1)}%`)
          }
        } else {
          // 4:3 配图在 ~1.3:1 的卡片框里只裁掉极窄的一条，居中即可。
          assert.ok(hCrop < 0.06, `${tag}: card image lost ${(hCrop * 100).toFixed(1)}% horizontally`)
          assert.ok(vCrop < 0.06, `${tag}: card image lost ${(vCrop * 100).toFixed(1)}% vertically`)
        }

        await page.locator('#solutions article.industry-solution-card').screenshot({ path: `${out}/${locale}-${slide.slug}-${width}.png`, animations: 'disabled' })
        report.push({ locale, viewport: `${width}x${height}`, ...slide, card, crop: { hCrop, vCrop, leftCrop, visibleLeftFrac, rightEdgeFrac, stripSourcePx: card.natural[0] * (1 - hCrop) } })
      }
    }

    await context.close()
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  const wide = report.filter(r => r.slug === 'security')
  console.log(`PASS: ${report.length} industry-card checks across ${new Set(report.map(r => `${r.locale} ${r.viewport}`)).size} locale/viewport combinations`)
  console.log(wide.map(r => `${r.locale} ${r.viewport} strip=${(r.crop.visibleLeftFrac * 100).toFixed(1)}%..${(r.crop.rightEdgeFrac * 100).toFixed(1)}% delivered=${r.card.natural[0]}px visibleSource=${Math.round(r.crop.stripSourcePx)}px box=${Math.round(r.card.rect.width)}px vCrop=${(r.crop.vCrop * 100).toFixed(1)}% pos=${r.card.objectPosition}`).join('\n'))
} finally {
  await browser.close()
}
