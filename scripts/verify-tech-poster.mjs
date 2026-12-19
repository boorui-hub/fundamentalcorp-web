import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'

// 验证脚本只允许操作本地测试实例，禁止指向生产库/生产站点。
const BASE = 'http://127.0.0.1:3100'
assert.ok(BASE.startsWith('http://127.0.0.1'), 'verification must run against the local instance only')

const out = 'docs/verification/tech-poster'
await fs.mkdir(out, { recursive: true })
const MASTER = 'scratch/tech-chip-exploded-v3.jpg'
const ASSET = 'public/media/tech-chip-exploded-v3.jpg'
const FILE = 'tech-chip-exploded-v3.jpg'
const VARIANT_PREFIX = '/media/variants/tech-chip-exploded-v3-'
const RATIO = 1600 / 1200
const ALT = {
  zh: '存储芯片封装爆炸视图：外壳、裸片堆叠、基板与焊球阵列四层结构',
  en: 'Exploded view of a memory chip package: lid, die stack, substrate and solder-ball grid array',
}
const CAPTION = { zh: 'IC 芯片 // 架构蓝图', en: 'IC CHIP // ARCHITECTURAL BLUEPRINT' }
const LAYERS = { zh: '04 层功能结构', en: '04 FUNCTIONAL LAYERS' }
const DOCS = { zh: '规格书与技术资料库', en: 'Datasheets & Technical Documents' }

const md5 = async (file) => createHash('md5').update(await fs.readFile(file)).digest('hex')

const readPanel = () => {
  const img = document.querySelector('#technology img')
  if (!img) return { missing: true }
  const cs = getComputedStyle(img)
  const rect = img.getBoundingClientRect()
  const box = img.parentElement
  const dimLayers = box
    ? [...box.querySelectorAll('div[aria-hidden="true"], div.absolute')].filter((d) => {
        const s = getComputedStyle(d)
        return s.backgroundImage.includes('linear-gradient') || Number(s.opacity) < 1
      }).length
    : 0
  const section = document.querySelector('#technology')
  return {
    src: img.getAttribute('src'),
    currentSrc: img.currentSrc,
    alt: img.getAttribute('alt'),
    complete: img.complete,
    natural: [img.naturalWidth, img.naturalHeight],
    rect: { width: rect.width, height: rect.height },
    objectFit: cs.objectFit,
    filter: cs.filter,
    opacity: Number(cs.opacity),
    dimLayers,
    footerBar: !!document.querySelector('#technology .border-t'),
    docsCard: !!document.querySelector('#technology a[href="/documents"]'),
    text: section.innerText.replace(/\s+/g, ' ').trim(),
    noOverflow: document.documentElement.scrollWidth <= innerWidth,
    pageImgs: [...document.querySelectorAll('#technology img')].length,
  }
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

try {
  // 素材本体必须是用户给的那张原图：磁盘文件逐字节一致，未经二次编码。
  assert.equal(await md5(ASSET), await md5(MASTER), `${ASSET} differs from the supplied master ${MASTER}`)

  for (const locale of ['zh', 'en']) {
    for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 800], [390, 844]]) {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        locale: locale === 'zh' ? 'zh-CN' : 'en-US',
      })
      await context.addCookies([{ name: 'ic_site_locale', value: locale, url: BASE }])
      const page = await context.newPage()
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
      await page.locator('#technology').scrollIntoViewIfNeeded()
      await page.waitForSelector('#technology img')
      const tag = `${locale} ${width}x${height}`

      const panel = await page.evaluate(readPanel)
      assert.ok(!panel.missing, `${tag}: #technology has no image`)
      assert.equal(panel.pageImgs, 1, `${tag}: expected a single blueprint image, found ${panel.pageImgs}`)
      assert.ok(!/tech-chip-exploded(?:\.png|-v2\.jpg)/.test(panel.src), `${tag}: still pointing at the replaced poster (${panel.src})`)
      assert.ok(!/tech-chip-exploded(?:\.png|-v2\.jpg)/.test(panel.currentSrc), `${tag}: currentSrc still the replaced poster (${panel.currentSrc})`)
      assert.ok(
        panel.src.includes(VARIANT_PREFIX)
          ? true
          : panel.src.includes('/_next/image')
            ? new URL(panel.src, BASE).searchParams.get('url') === `/api/media/file/${FILE}`
            : panel.src.includes(FILE),
        `${tag}: served asset is not ${FILE} (${panel.src})`,
      )
      assert.ok(panel.complete && panel.natural[0] > 0, `${tag}: poster did not decode`)
      assert.equal(panel.alt, ALT[locale], `${tag}: localized alt`)
      assert.equal(panel.objectFit, 'contain', `${tag}: contain shows the whole master; anything else crops it`)
      assert.equal(panel.filter, 'none', `${tag}: a filter is darkening the master`)
      assert.equal(panel.opacity, 1, `${tag}: the master is faded`)
      assert.equal(panel.dimLayers, 0, `${tag}: an overlay layer is dimming the master (${panel.dimLayers})`)
      assert.ok(panel.noOverflow, `${tag}: horizontal overflow`)
      // 2026-10-23 用户要求删除蓝图面板底部说明条与右下角资料库卡片，
      // 契约从"必须存在"变为"必须不存在"，因此断言反向收紧而非放宽。
      assert.equal(panel.footerBar, false, `${tag}: the blueprint caption bar must be gone`)
      assert.equal(panel.docsCard, false, `${tag}: the /documents card must be gone`)
      for (const [label, text] of [['caption bar', CAPTION], ['layer count', LAYERS], ['documents card', DOCS]]) {
        assert.ok(!panel.text.includes(text[locale]), `${tag}: ${label} copy still rendered (${text[locale]})`)
      }

      // Chrome 对 srcset 命中的 <img> 报出的 naturalWidth 未必等于真正下载的那份，
      // 所以按 currentSrc 实际取一次字节再解尺寸。
      const delivered = await page.evaluate(async (url) => {
        const res = await fetch(url)
        const blob = await res.blob()
        const bitmap = await createImageBitmap(blob)
        return { width: bitmap.width, height: bitmap.height, status: res.status, type: blob.type }
      }, panel.currentSrc || panel.src)
      assert.equal(delivered.status, 200, `${tag}: delivered poster request failed`)
      assert.ok(delivered.width > 0 && delivered.height > 0, `${tag}: delivered poster did not decode`)
      const ratio = delivered.width / delivered.height
      assert.ok(
        Math.abs(ratio - RATIO) / RATIO < 0.02,
        `${tag}: delivered aspect ${ratio.toFixed(4)} != master ${RATIO.toFixed(4)} (optimizer cropped it)`,
      )
      // object-contain 按短边贴合：交付分辨率必须不低于画面在页面上占的那条边，否则就是放大发虚。
      const contentWidth = Math.min(panel.rect.width, (panel.rect.height * delivered.width) / delivered.height)
      assert.ok(
        delivered.width >= contentWidth * 0.9,
        `${tag}: optimizer delivered ${delivered.width}px for a ${contentWidth.toFixed(0)}px-wide render`,
      )

      report.push({ tag, ...panel, delivered: { ...delivered, contentWidth: Math.round(contentWidth) } })
      await page.screenshot({ path: `${out}/${tag.replace(' ', '-')}.png`, animations: 'disabled' })
      await context.close()
    }
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length * 13} blueprint-poster checks across ${report.length} locale/viewport combinations`)
  for (const row of report) {
    console.log(`${row.tag} box=${Math.round(row.rect.width)}x${Math.round(row.rect.height)} delivered=${row.delivered.width}x${row.delivered.height} content=${Math.round(row.delivered.contentWidth)}px`)
  }
} catch (error) {
  await fs.writeFile(`${out}/report.json`, JSON.stringify({ error: String(error), report }, null, 2))
  console.error(String(error))
  process.exitCode = 1
} finally {
  await browser.close()
}
