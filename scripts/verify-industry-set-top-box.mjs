import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const BASE = 'http://127.0.0.1:3100'
const out = 'docs/verification/industry-set-top-box'
await fs.mkdir(out, { recursive: true })

const MASTER = { width: 3168, height: 1344 }
const FILE = 'set-top-box-foresee.jpg'
const OLD_FILE = 'set-top-box.png'
const INDEX = 6

const COPY = {
  zh: { label: '智慧终端', solution: '智慧终端与智能机顶盒存储方案' },
  en: { label: 'Smart Terminals', solution: 'Storage for Smart Terminals & Set-Top Boxes' },
}

const read = async () => {
  const card = document.querySelector('#solutions article.industry-solution-card')
  const img = card?.querySelector('img')
  const box = img?.getBoundingClientRect()
  const h3 = card?.querySelector('h3')
  const counter = [...(card?.querySelectorAll('span') || [])]
    .find(el => /^\d{2} \/ \d{2}$/.test(el.textContent.trim()))
  /* Chrome 对 srcset 命中的 <img> 可能报出与 currentSrc 不一致的 naturalWidth，
     因此清晰度按真正下载到的那份资源算。 */
  let servedWidth = 0
  let servedHeight = 0
  if (img?.currentSrc) {
    const blob = await (await fetch(img.currentSrc)).blob()
    const bmp = await createImageBitmap(blob)
    servedWidth = bmp.width
    servedHeight = bmp.height
  }
  return {
    width: innerWidth,
    dpr: devicePixelRatio,
    label: h3?.textContent.trim(),
    solution: h3?.nextElementSibling?.textContent.trim(),
    counter: counter?.textContent.trim(),
    alt: img?.getAttribute('alt'),
    src: decodeURIComponent(img?.currentSrc || img?.getAttribute('src') || ''),
    sizes: img?.getAttribute('sizes'),
    loaded: Boolean(img?.complete && img?.naturalWidth > 0),
    servedWidth,
    servedHeight,
    boxWidth: Math.round(box?.width || 0),
    boxHeight: Math.round(box?.height || 0),
    objectFit: img ? getComputedStyle(img).objectFit : null,
    objectPosition: img ? getComputedStyle(img).objectPosition : null,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
  }
}

const report = []
const browser = await chromium.launch({ channel: 'chrome', headless: true })

try {
  /* dpr=2 只在 1920 复核：sizes 放宽后高分屏会命中更大的候选，低分屏才是临界点。 */
  const RUNS = [
    { dpr: 1, viewports: [[1920, 1080], [2560, 1080], [1440, 900], [390, 844]] },
    { dpr: 2, viewports: [[1920, 1080]] },
  ]
  for (const [locale, copy] of Object.entries(COPY)) {
    for (const { dpr, viewports } of RUNS) {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: dpr,
      reducedMotion: 'reduce',
      locale: locale === 'zh' ? 'zh-CN' : 'en-US',
    })
    await context.addCookies([{ name: 'ic_site_locale', value: locale, url: BASE }])
    const page = await context.newPage()

    for (const [width, height] of viewports) {
      const tag = `${locale} dpr${dpr} ${width}x${height}`
      await page.setViewportSize({ width, height })
      await page.goto(BASE + '/', { waitUntil: 'networkidle' })
      await page.locator('#solutions').scrollIntoViewIfNeeded()
      await page.locator('#solutions [role="group"] button[aria-pressed]').nth(INDEX).click()
      await page.waitForFunction(() => {
        const img = document.querySelector('#solutions article.industry-solution-card img')
        return Boolean(img?.complete && img?.naturalWidth > 0)
          && document.querySelector('#solutions article.industry-solution-card')?.textContent.includes('07 / 11')
      }, null, { timeout: 20000 })
      const m = await page.evaluate(read)

      assert.equal(m.counter, `0${INDEX + 1} / 11`, `${tag}: counter`)
      assert.equal(m.label, copy.label, `${tag}: card label`)
      assert.equal(m.solution, copy.solution, `${tag}: solution line`)
      assert.ok(m.loaded, `${tag}: image not loaded`)
      assert.ok(m.src.includes(FILE), `${tag}: image must be the wide FORESEE master, got ${m.src}`)
      assert.ok(!m.src.includes(OLD_FILE), `${tag}: still serving the old 16:9 asset`)
      assert.equal(m.objectFit, 'cover', `${tag}: object-fit`)
      assert.ok(!m.overflow, `${tag}: horizontal overflow`)

      const servedRatio = m.servedWidth / m.servedHeight
      const masterRatio = MASTER.width / MASTER.height
      assert.ok(
        Math.abs(servedRatio - masterRatio) / masterRatio < 0.02,
        `${tag}: served ratio ${servedRatio.toFixed(3)} is not the 2.357 master`,
      )

      /* cover 下横向铺不满时按高放大：可见源条带宽 = 框宽 × 源高 / 框高。
         清晰度 = 交付高 / 框高 / dpr，低于 1 说明可见条带被上采样（发虚）。 */
      const strip = Math.round((m.boxWidth / m.boxHeight) * m.servedHeight)
      const cropPercent = 100 - (strip / m.servedWidth) * 100
      const sharpness = m.servedHeight / m.boxHeight / m.dpr
      assert.ok(sharpness >= 1, `${tag}: served image is upscaled (sharpness ${sharpness.toFixed(2)})`)
      assert.ok(m.alt && m.alt.length > 10, `${tag}: empty alt for locale ${locale}`)

      const entry = {
        locale, dpr, viewport: `${width}x${height}`, ...m,
        strip, cropPercent: Number(cropPercent.toFixed(1)),
        sharpness: Number(sharpness.toFixed(2)),
      }
      report.push(entry)
      await page.locator('#solutions article.industry-solution-card').screenshot({
        path: `${out}/${locale}-dpr${dpr}-${width}x${height}.png`, animations: 'disabled',
      })
      console.log(`${tag}: served=${m.servedWidth}x${m.servedHeight} box=${m.boxWidth}x${m.boxHeight} strip=${strip} crop=${cropPercent.toFixed(1)}% sharp=${sharpness.toFixed(2)} sizes="${m.sizes}"`)
    }
    await context.close()
    }
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} checks (zh/en × dpr1 1920/2560/1440/390 + dpr2 1920)`)
} finally {
  await browser.close()
}
