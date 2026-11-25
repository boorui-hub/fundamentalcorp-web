import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

// 验证脚本只允许操作本地测试实例，禁止指向生产库/生产站点。
const BASE = 'http://127.0.0.1:3100'
assert.ok(BASE.startsWith('http://127.0.0.1'), 'verification must run against the local instance only')

const out = 'docs/verification/faq-rail'

/* 2026-10-23 用户要求删除 #faq 左栏的 2×2 指标块（样品寄送 / 车规等级 / RMA SLA / FAE 支持）。
   契约从"指标块必须渲染"变为"指标块必须不存在且左栏导航与问题列表不受影响"。 */
const REMOVED = {
  zh: ['样品寄送', '全球空运', '车规等级', 'AEC-Q100', 'RMA 初判 SLA', '初始 8D', 'FAE 直连支持', '1 对 1'],
  en: ['Sample Dispatch', 'Global Air', 'Automotive Grade', 'AEC-Q100', 'RMA Triage SLA', 'Initial 8D', 'FAE Direct Support', '1-on-1'],
  vi: ['Gửi mẫu', 'Hàng không toàn cầu', 'Cấp ô tô', 'AEC-Q100', 'SLA phân loại RMA', '8D ban đầu', 'Hỗ trợ FAE trực tiếp', '1-1'],
}

const readRail = () => {
  const section = document.querySelector('#faq')
  const rail = section?.querySelector('.tech-faq-rail')
  if (!section || !rail) return { missing: true }
  // 副标题本身合法地提到"样品寄送/车规认证"，比对残留指标文案时必须排除这一段。
  const subtitle = rail.querySelector('p')
  const railText = [...rail.childNodes]
    .filter((node) => !(node.nodeType === 1 && node === subtitle))
    .map((node) => node.textContent ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  return {
    railDl: rail.querySelectorAll('dl').length,
    railDt: rail.querySelectorAll('dt').length,
    railText,
    eyebrow: rail.querySelector('div')?.innerText.trim(),
    title: rail.querySelector('h2')?.innerText.replace(/\s+/g, ' ').trim(),
    tabs: rail.querySelectorAll('.tech-faq-tabs button').length,
    cards: section.querySelectorAll('.tech-faq-card').length,
    noOverflow: document.documentElement.scrollWidth <= innerWidth,
  }
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = []

try {
  await fs.mkdir(out, { recursive: true })

  for (const locale of ['zh', 'en', 'vi']) {
    for (const [width, height] of [[1920, 1080], [1440, 900], [390, 844]]) {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        locale: locale === 'zh' ? 'zh-CN' : locale === 'vi' ? 'vi-VN' : 'en-US',
      })
      await context.addCookies([{ name: 'ic_site_locale', value: locale, url: BASE }])
      const page = await context.newPage()
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
      await page.locator('#faq').scrollIntoViewIfNeeded()
      const tag = `${locale} ${width}x${height}`

      const rail = await page.evaluate(readRail)
      assert.ok(!rail.missing, `${tag}: #faq or .tech-faq-rail is missing`)
      assert.ok(rail.eyebrow?.includes('06'), `${tag}: rail eyebrow lost its section number (${rail.eyebrow})`)
      assert.ok(rail.title, `${tag}: rail headline is gone`)
      assert.equal(rail.railDl, 0, `${tag}: the metrics <dl> must be gone (${rail.railDl} left)`)
      assert.equal(rail.railDt, 0, `${tag}: metric labels must be gone (${rail.railDt} <dt> left)`)
      for (const text of REMOVED[locale]) {
        assert.ok(!rail.railText.includes(text), `${tag}: removed metric copy still rendered (${text})`)
      }

      assert.ok(rail.tabs >= 5, `${tag}: category nav expected >=5 tabs, found ${rail.tabs}`)
      assert.ok(rail.cards >= 5, `${tag}: expected the full question list, found ${rail.cards} cards`)
      assert.ok(rail.noOverflow, `${tag}: horizontal overflow`)

      // 指标块删除后左栏首屏不得留白：分类导航必须紧跟在副标题之后。
      const gap = await page.evaluate(() => {
        const rail = document.querySelector('#faq .tech-faq-rail')
        const subtitle = rail.querySelector('p')
        const nav = rail.querySelector('nav')
        return Math.round(nav.getBoundingClientRect().top - subtitle.getBoundingClientRect().bottom)
      })
      assert.ok(gap >= 0 && gap <= 60, `${tag}: unexpected ${gap}px gap left where the metrics block was`)

      // 分类筛选仍可用
      await page.screenshot({ path: `${out}/${tag.replace(' ', '-')}.png`, animations: 'disabled' })
      await page.locator('#faq .tech-faq-tabs button').nth(1).click()
      const filtered = await page.evaluate(() => document.querySelectorAll('#faq .tech-faq-card').length)
      assert.ok(filtered >= 1 && filtered < rail.cards, `${tag}: category filter broken (${filtered} of ${rail.cards})`)

      report.push({ tag, ...rail, gap, filtered })
      await context.close()
    }
  }

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log(`PASS: ${report.length} locale/viewport combinations, metrics block absent, nav + ${report[0].cards} questions intact`)
  for (const row of report) {
    console.log(`${row.tag} tabs=${row.tabs} cards=${row.cards} gap=${row.gap}px filtered=${row.filtered}`)
  }
} catch (error) {
  await fs.writeFile(`${out}/report.json`, JSON.stringify({ error: String(error), report }, null, 2))
  console.error(String(error))
  process.exitCode = 1
} finally {
  await browser.close()
}
