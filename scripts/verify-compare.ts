// 规格对比页与 API 的真实本地验收，仅允许访问本地实例；覆盖 en 默认 / zh 完整 / vi 回退 en。
// 运行：npx tsx scripts/verify-compare.ts
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
import {COMPARE_RULE_VERSION} from '../lib/spec-compare'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')

const partA = process.env.COMPARE_PART_A || 'F35SQA002G-WWT'
const partB = process.env.COMPARE_PART_B || 'FS35ND04G-S2Y2QWFI000'
const banned = ['兼容', '替代', 'drop-in', '百分比', '即插即用']
const verdicts = new Set(['match', 'differs', 'unknown'])
const CJK = /[\u4e00-\u9fff]/
const report: Record<string, unknown> = {}

type ComparePayload = {
  a?: {modelNumber: string}
  b?: {modelNumber: string}
  ruleVersion?: string
  fields?: {key: string; label?: string; verdict: string}[]
  basis?: string[]
  error?: string
}

const assertNoBanned = (text: string, scope: string) => {
  for (const word of banned) {
    assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, `${scope} 不应含 ${word}`)
  }
}

const localeHeaders = (locale: 'en' | 'zh' | 'vi'): Record<string, string> =>
  locale === 'en' ? {} : {cookie: `ic_site_locale=${locale}`}

async function getJson(url: string, locale: 'en' | 'zh' | 'vi' = 'en') {
  const response = await fetch(url, {headers: localeHeaders(locale)})
  const body = await response.json() as ComparePayload
  return {response, body}
}

const compareUrl = (a: string, b: string) =>
  `${base}/api/compare?parts=${encodeURIComponent(a)},${encodeURIComponent(b)}`

{
  const {response, body} = await getJson(compareUrl(partA, partB))
  assert.equal(response.status, 200, '真实料号应返回 200')
  assert.equal(body.a?.modelNumber, partA)
  assert.equal(body.b?.modelNumber, partB)
  assert.equal(body.ruleVersion, COMPARE_RULE_VERSION)
  assert.equal(body.fields?.length, 9, '应逐字段展示九项规格')
  const values = body.fields!.map((f) => f.verdict)
  assert.ok(values.every((v) => verdicts.has(v)), '判定只能为三态之一')
  assert.ok(values.includes('differs'), '真实料号对应至少出现一个差异字段')
  assert.ok(values.includes('unknown'), '真实料号对应保留 unknown 字段，不判等')
  assertNoBanned(JSON.stringify(body), 'API 对比结果')

  /* 默认语言为 en：字段标签与依据说明均为英文且不含中文。 */
  assert.equal(body.fields!.find((f) => f.key === 'capacity')?.label, 'Capacity', '默认 en 字段标签应为英文')
  assert.ok(body.basis?.some((line) => line.includes('Rule version')), '默认 en 依据说明应为英文')
  assert.equal(CJK.test(JSON.stringify(body)), false, '默认 en API 输出不应含中文')

  const same = await getJson(compareUrl(partA, partA))
  assert.equal(same.response.status, 200, '同料号对比应返回 200')
  assert.ok(same.body.fields!.every((f) => f.verdict === 'match' || f.verdict === 'unknown'),
    '同料号只能是 match 或缺值 unknown')

  const missingPart = 'IC-VERIFY-UNRECORDED-PN'
  const missing = await getJson(compareUrl(missingPart, partA))
  assert.equal(missing.response.status, 404, '未收录料号应返回 404')
  assert.ok(missing.body.error?.includes(missingPart), '错误应明确指出未收录料号')
  assertNoBanned(JSON.stringify(missing.body), 'API 错误结果')

  const bad = await fetch(`${base}/api/compare?parts=${encodeURIComponent(partA)}`)
  assert.equal(bad.status, 400, '只传一个料号应返回 400')

  /* zh：标签、依据与错误文案完整中文。 */
  const zhPair = await getJson(compareUrl(partA, partB), 'zh')
  assert.equal(zhPair.response.status, 200, 'zh 真实料号应返回 200')
  assert.equal(zhPair.body.fields!.find((f) => f.key === 'capacity')?.label, '容量', 'zh 字段标签应为中文')
  assert.ok(zhPair.body.basis?.some((line) => line.includes('规则版本')), 'zh 依据说明应为中文')
  const zhMissing = await getJson(compareUrl(missingPart, partA), 'zh')
  assert.equal(zhMissing.response.status, 404, 'zh 未收录料号应返回 404')
  assert.ok(zhMissing.body.error?.includes('未收录') && zhMissing.body.error?.includes(missingPart), 'zh 错误文案应为中文')
  const zhBadRes = await fetch(`${base}/api/compare?parts=${encodeURIComponent(partA)}`, {headers: localeHeaders('zh')})
  const zhBad = await zhBadRes.json() as ComparePayload
  assert.equal(zhBadRes.status, 400, 'zh 只传一个料号应返回 400')
  assert.ok(zhBad.error?.includes('请提供两个料号'), 'zh 400 错误文案应为中文')
  assertNoBanned(JSON.stringify(zhPair.body), 'zh API 对比结果')

  /* vi：未翻译文案回退 en，禁止回退中文。 */
  const viPair = await getJson(compareUrl(partA, partB), 'vi')
  assert.equal(viPair.response.status, 200, 'vi 真实料号应返回 200')
  assert.deepEqual(viPair.body, body, 'vi 结果应与 en 一致（回退 en）')
  const viMissing = await getJson(compareUrl(missingPart, partA), 'vi')
  assert.equal(viMissing.response.status, 404, 'vi 未收录料号应返回 404')
  assert.ok(viMissing.body.error?.includes('Part not recorded'), 'vi 错误文案应回退英文')
  assert.equal(CJK.test(JSON.stringify(viMissing.body)), false, 'vi 回退 en 时不应含中文')

  report.api = {
    pair: [partA, partB],
    fields: body.fields!.map((f) => [f.key, f.verdict]),
    basis: body.basis,
    samePartVerdicts: [...new Set(same.body.fields!.map((f) => f.verdict))],
    missingStatus: missing.response.status,
    badRequestStatus: bad.status,
    locales: {
      en: {label: body.fields![0].label, error: missing.body.error},
      zh: {label: zhPair.body.fields![0].label, error: zhMissing.body.error},
      vi: {label: viPair.body.fields![0].label, error: viMissing.body.error},
    },
  }
}

const LOCALES = [
  {
    locale: 'en' as const,
    headingIncludes: 'Specification Compare',
    titleIncludes: 'Specification Compare',
    verdictLabels: new Set(['MATCH', 'DIFFERS', 'UNKNOWN']),
    basisIncludes: 'Basis',
    htmlLang: 'en',
    allowChinese: false,
  },
  {
    locale: 'zh' as const,
    headingIncludes: '规格对比',
    titleIncludes: '规格对比',
    verdictLabels: new Set(['一致', '存在差异', '未知']),
    basisIncludes: '判定依据',
    htmlLang: 'zh',
    allowChinese: true,
  },
  {
    locale: 'vi' as const,
    headingIncludes: 'Specification Compare',
    titleIncludes: 'Specification Compare',
    verdictLabels: new Set(['MATCH', 'DIFFERS', 'UNKNOWN']),
    basisIncludes: 'Basis',
    htmlLang: 'vi',
    allowChinese: false,
  },
]

const browser = await chromium.launch({channel: 'chrome', headless: true})
try {
  await fs.mkdir('docs/verification', {recursive: true})

  for (const spec of LOCALES) {
    for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]] as const) {
      const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1})
      if (spec.locale !== 'en') {
        await context.addCookies([{name: 'ic_site_locale', value: spec.locale, url: base}])
      }
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

      await page.goto(`${base}/compare`, {waitUntil: 'networkidle'})
      const options = await page.locator('#models option').evaluateAll(
        (nodes) => nodes.map((node) => node.getAttribute('value'))
      )
      assert.ok(options.includes(partA) && options.includes(partB), `${spec.locale}/${name}: 下拉提示应来自真实料号`)

      await page.locator('input[name="a"]').fill(partA)
      await page.locator('input[name="b"]').fill(partB)
      await page.locator('button[type="submit"]').click()
      await page.waitForURL((url) =>
        url.searchParams.get('a') === partA && url.searchParams.get('b') === partB
      )
      await page.locator('.basis').waitFor()

      const state = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('table tbody tr')]
        return {
          title: document.title,
          heading: document.querySelector('h1')?.innerText ?? '',
          kicker: document.querySelector('.kicker')?.textContent?.trim() ?? '',
          headers: [...document.querySelectorAll('table thead th')].map((th) => th.textContent?.trim() ?? ''),
          labels: rows.map((row) => row.querySelector('td.label')?.textContent?.trim() ?? ''),
          rows: rows.length,
          verdicts: rows.map((row) => row.querySelector('td:last-child span')?.textContent?.trim() ?? ''),
          description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
          basis: document.querySelector('.basis')?.innerText ?? '',
          mainText: document.querySelector('main.wrap')?.innerText ?? '',
          bodyText: document.body.innerText,
          scrollWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          hasScrollContainer: Boolean(document.querySelector('.table-scroll')),
          htmlLang: document.documentElement.lang,
        }
      })

      const scope = `${spec.locale}/${name}`
      assert.ok(state.heading.includes(spec.headingIncludes), `${scope}: 页面标题应正确`)
      assert.ok(state.title.includes(spec.titleIncludes), `${scope}: metadata 标题应正确`)
      assert.ok(state.htmlLang.startsWith(spec.htmlLang), `${scope}: html lang 应为 ${spec.htmlLang}`)
      assert.ok(state.rows >= 9, `${scope}: 应展示逐字段对比表`)
      assert.ok(state.verdicts.every((v) => spec.verdictLabels.has(v)), `${scope}: 页面判定只能是三态之一`)
      assert.ok(state.basis.includes(COMPARE_RULE_VERSION), `${scope}: 页面应展示判定依据与规则版本`)
      assert.ok(state.basis.includes(spec.basisIncludes), `${scope}: 依据标题语言应正确`)
      assert.ok(state.robots.includes('noindex'), `${scope}: 对比页不应被索引`)
      assert.ok(state.hasScrollContainer, `${scope}: 宽表应放在可滚动容器内`)
      assert.ok(state.scrollWidth <= state.viewportWidth, `${scope}: 不应出现横向溢出`)
      if (spec.allowChinese) {
        assert.ok(CJK.test(state.mainText), `${scope}: zh 页面应显示中文文案`)
      } else {
        assert.equal(CJK.test(`${state.description} ${state.mainText}`), false, `${scope}: 回退英文时不应出现中文`)
      }
      /* 禁用词只针对对比页自身输出（main.wrap + metadata），站点全局导航不在对比结论范围内。 */
      assertNoBanned(`${state.description} ${state.mainText}`, `${scope}: 页面输出`)
      assert.deepEqual(errors, [], `${scope}: 浏览器不应报错`)

      await page.screenshot({path: `docs/verification/compare-${spec.locale}-${name}.png`, fullPage: true})
      report[`${spec.locale}-${name}`] = {
        viewport: `${width}×${height}`,
        htmlLang: state.htmlLang,
        heading: state.heading,
        headers: state.headers,
        labels: state.labels,
        rows: state.rows,
        verdicts: [...new Set(state.verdicts)],
        scrollWidth: state.scrollWidth,
        viewportWidth: state.viewportWidth,
        errors,
      }
      await context.close()
    }
  }
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ 规格对比页三语本地验收通过')
