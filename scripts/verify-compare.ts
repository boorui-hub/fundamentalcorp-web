// 规格对比页与 API 的真实本地验收，仅允许访问本地实例。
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
const report: Record<string, unknown> = {}

type ComparePayload = {
  a?: {modelNumber: string}
  b?: {modelNumber: string}
  ruleVersion?: string
  fields?: {key: string; verdict: string}[]
  basis?: string[]
  error?: string
}

const assertNoBanned = (text: string, scope: string) => {
  for (const word of banned) {
    assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, `${scope} 不应含 ${word}`)
  }
}

async function getJson(url: string) {
  const response = await fetch(url)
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

  report.api = {
    pair: [partA, partB],
    fields: body.fields!.map((f) => [f.key, f.verdict]),
    basis: body.basis,
    samePartVerdicts: [...new Set(same.body.fields!.map((f) => f.verdict))],
    missingStatus: missing.response.status,
    badRequestStatus: bad.status,
  }
}

const browser = await chromium.launch({channel: 'chrome', headless: true})
try {
  await fs.mkdir('docs/verification', {recursive: true})

  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]] as const) {
    const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1})
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

    await page.goto(`${base}/compare`, {waitUntil: 'networkidle'})
    const options = await page.locator('#models option').evaluateAll(
      (nodes) => nodes.map((node) => node.getAttribute('value'))
    )
    assert.ok(options.includes(partA) && options.includes(partB), `${name}: 下拉提示应来自真实料号`)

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
        rows: rows.length,
        verdicts: rows.map((row) => row.querySelector('td:last-child span')?.textContent?.trim() ?? ''),
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
        basis: document.querySelector('.basis')?.innerText ?? '',
        bodyText: document.body.innerText,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        hasScrollContainer: Boolean(document.querySelector('.table-scroll')),
      }
    })

    assert.ok(state.heading.includes('规格对比'), `${name}: 页面标题应正确`)
    assert.ok(state.title.includes('规格对比'), `${name}: metadata 标题应正确`)
    assert.ok(state.rows >= 9, `${name}: 应展示逐字段对比表`)
    assert.ok(state.verdicts.every((v) => verdicts.has(v.toLowerCase())), `${name}: 页面判定只能是三态之一`)
    assert.ok(state.basis.includes(COMPARE_RULE_VERSION), `${name}: 页面应展示判定依据与规则版本`)
    assert.ok(state.robots.includes('noindex'), `${name}: 对比页不应被索引`)
    assert.ok(state.hasScrollContainer, `${name}: 宽表应放在可滚动容器内`)
    assert.ok(state.scrollWidth <= state.viewportWidth, `${name}: 不应出现横向溢出`)
    assertNoBanned(`${state.description} ${state.bodyText}`, `${name}: 页面输出`)
    assert.deepEqual(errors, [], `${name}: 浏览器不应报错`)

    await page.screenshot({path: `docs/verification/compare-${name}.png`, fullPage: true})
    report[name] = {
      viewport: `${width}×${height}`,
      heading: state.heading,
      rows: state.rows,
      verdicts: state.verdicts,
      scrollWidth: state.scrollWidth,
      viewportWidth: state.viewportWidth,
      errors,
    }
    await page.close()
  }
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ 规格对比页本地验收通过')
