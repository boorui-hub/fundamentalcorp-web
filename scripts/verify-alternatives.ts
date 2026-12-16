// Storage Cross-Reference `/alternatives` 页面与 `/api/alternatives` 的本地真实验收。
// 仅允许访问本地 3100 与本地数据库；测试夹具在结束时清理。
// 运行：npx tsx scripts/verify-alternatives.ts
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
import {crossReferenceCopy} from '../lib/cross-reference-copy'
import {CROSS_REFERENCE_RULE_VERSION} from '../lib/cross-reference-search'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地 3100 实例')

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])
function assertLocalDatabase(uri: string | undefined) {
  assert.ok(uri, '缺少 DATABASE_URI')
  const host = new URL(uri).hostname.toLowerCase()
  assert.ok(LOCAL_HOSTS.has(host), `验收脚本只允许本地数据库，当前主机 ${host}`)
}

const bannedPhrases = ['100% 平替', '完全兼容', '即插即用', 'drop-in', '兼容百分比', '兼容率', '100% 兼容']
const assertNoBanned = (text: string, scope: string) => {
  for (const phrase of bannedPhrases) {
    assert.equal(text.toLowerCase().includes(phrase.toLowerCase()), false, `${scope} 不应含禁用词 ${phrase}`)
  }
}

const idOf = (value: unknown): string | null => {
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as {id?: unknown}).id
    return id == null ? null : String(id)
  }
  return value == null ? null : String(value)
}
const idList = (value: unknown): string[] => {
  const rows = Array.isArray(value) ? value : value == null ? [] : [value]
  return rows.map(idOf).filter((id): id is string => id != null)
}

type Json = Record<string, any>

async function getJson(url: string) {
  const response = await fetch(url)
  const body = await response.json() as Json
  return {response, body}
}

assertLocalDatabase(process.env.DATABASE_URI)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const payload = await getPayload({config})

const suffix = Date.now().toString(36).toUpperCase()
const mainModel = `VERIFY-CR-EMMC-A-${suffix}`
const eolModel = `VERIFY-CR-EMMC-EOL-${suffix}`
const draftModel = `VERIFY-CR-EMMC-DRAFT-${suffix}`
const rejectedModel = `VERIFY-CR-EMMC-REJ-${suffix}`
const report: Record<string, unknown> = {suffix, base, ruleVersion: CROSS_REFERENCE_RULE_VERSION}

const cleanup: {collection: 'cross-reference-candidates' | 'competitor-parts'; id: number | string}[] = []

const sourceFields = (model: string) => ({
  brand: 'Micron' as const,
  modelNumber: model,
  category: 'eMMC' as const,
  sourceType: 'manufacturer_product_page' as const,
  sourceName: 'Local verification fixture',
  sourceUrl: 'https://example.test/local-cross-reference-verification',
  sourceDocumentVersion: 'verify-v1',
  collectedAt: '2026-12-16',
  verificationStatus: 'source_checked' as const,
  verifiedBy: 'verify-script@local.test',
  verifiedAt: new Date().toISOString(),
  publishedBy: 'verify-script@local.test',
  publishedAt: new Date().toISOString(),
  rightsStatus: 'approved' as const,
  permittedUse: ['storage', 'public_display'],
  accessScope: 'local verification fixture',
  retentionPolicy: 'delete after verification',
  notes: 'Temporary local verification fixture; removed by verify-alternatives.ts',
})

let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null

try {
  const eligibleRes = await payload.find({
    collection: 'products',
    depth: 0,
    limit: 500,
    pagination: false,
    where: {
      and: [
        {publicationStatus: {equals: 'published'}},
        {isSample: {not_equals: true}},
        {specificationsConfirmed: {equals: true}},
        {recordType: {equals: 'model'}},
        {category: {equals: 'eMMC'}},
      ],
    },
  })
  const eligible = eligibleRes.docs.filter((doc) => typeof doc.modelNumber === 'string' && doc.modelNumber.trim())
  assert.ok(eligible.length >= 1, '本地实例应存在可候选的公开 eMMC 自有型号')

  const docRes = await payload.find({
    collection: 'documents',
    depth: 0,
    limit: 500,
    pagination: false,
    where: {and: [{publicationStatus: {equals: 'published'}}, {distribution: {equals: 'public'}}]},
  })
  const publicDocs = docRes.docs.filter((doc) => Boolean(doc.url) && Boolean(doc.title))
  const hasDatasheet = (product: typeof eligible[number]) => {
    const productId = String(product.id)
    const seriesIds = new Set(idList(product.series))
    return publicDocs.some((doc) => idList(doc.products).includes(productId) || idList(doc.series).some((id) => seriesIds.has(id)))
  }
  const productA = eligible.find(hasDatasheet) ?? eligible[0]!
  const productB = eligible.find((item) => item.id !== productA.id)
  const productADatasheets = hasDatasheet(productA)
  report.ownProduct = {modelNumber: productA.modelNumber, id: productA.id, hasDatasheet: productADatasheets, eligibleCount: eligible.length}

  const safeText = (value: unknown, fallback = '') => (typeof value === 'string' && value.trim() ? value : fallback)

  const mainCompetitor = await payload.create({
    collection: 'competitor-parts',
    data: {
      ...sourceFields(mainModel),
      publicationStatus: 'published',
      lifecycle: 'active',
      historicalStatus: 'current',
      capacity: safeText(productA.capacity),
      interface: 'VERIFY-ALTERNATE-INTERFACE',
      protocol: '',
      temperature: safeText(productA.temperature),
      package: safeText(productA.package),
      voltage: '',
      dataRate: '',
      nandFlash: '',
      dimensions: '',
    },
    overrideAccess: true,
  })
  cleanup.push({collection: 'competitor-parts', id: mainCompetitor.id})

  const mainRelation = await payload.create({
    collection: 'cross-reference-candidates',
    data: {
      competitorPart: mainCompetitor.id,
      fundamentalProduct: productA.id,
      reviewStatus: 'candidate',
      publicationStatus: 'published',
      note: 'Temporary local verification relation',
      sortOrder: 0,
    },
    overrideAccess: true,
  })
  cleanup.push({collection: 'cross-reference-candidates', id: mainRelation.id})

  const eolCompetitor = await payload.create({
    collection: 'competitor-parts',
    data: {
      ...sourceFields(eolModel),
      publicationStatus: 'published',
      lifecycle: 'eol',
      historicalStatus: 'verify_lifecycle',
      capacity: safeText(productA.capacity),
    },
    overrideAccess: true,
  })
  cleanup.push({collection: 'competitor-parts', id: eolCompetitor.id})

  const eolRelation = await payload.create({
    collection: 'cross-reference-candidates',
    data: {
      competitorPart: eolCompetitor.id,
      fundamentalProduct: productA.id,
      reviewStatus: 'candidate',
      publicationStatus: 'published',
      note: 'Temporary local verification EOL relation',
      sortOrder: 0,
    },
    overrideAccess: true,
  })
  cleanup.push({collection: 'cross-reference-candidates', id: eolRelation.id})

  const draftCompetitor = await payload.create({
    collection: 'competitor-parts',
    data: {
      brand: 'Micron',
      modelNumber: draftModel,
      category: 'eMMC',
      publicationStatus: 'draft',
      lifecycle: 'unknown',
      historicalStatus: 'verify_lifecycle',
      sourceType: 'manufacturer_product_page',
      sourceName: 'Local draft verification fixture',
      sourceUrl: 'https://example.test/local-draft-verification',
      sourceDocumentVersion: 'verify-v1',
      collectedAt: '2026-12-16',
      verificationStatus: 'unverified',
      rightsStatus: 'pending',
      permittedUse: ['storage'],
      accessScope: 'local verification fixture',
      retentionPolicy: 'delete after verification',
      notes: 'Draft fixture must never be public',
    },
    overrideAccess: true,
  })
  cleanup.push({collection: 'competitor-parts', id: draftCompetitor.id})

  let rejectedRelationId: number | string | null = null
  if (productB) {
    const rejectedCompetitor = await payload.create({
      collection: 'competitor-parts',
      data: {
        ...sourceFields(rejectedModel),
        publicationStatus: 'published',
        lifecycle: 'active',
        historicalStatus: 'current',
      },
      overrideAccess: true,
    })
    cleanup.push({collection: 'competitor-parts', id: rejectedCompetitor.id})
    const rejectedRelation = await payload.create({
      collection: 'cross-reference-candidates',
      data: {
        competitorPart: rejectedCompetitor.id,
        fundamentalProduct: productB.id,
        reviewStatus: 'rejected',
        publicationStatus: 'draft',
        note: 'Temporary rejected relation, must not be public',
      },
      overrideAccess: true,
    })
    cleanup.push({collection: 'cross-reference-candidates', id: rejectedRelation.id})
    rejectedRelationId = rejectedRelation.id
  }

  const reject = async (scope: string, run: () => Promise<unknown>, pattern: RegExp) => {
    let failed = false
    try {
      await run()
    } catch (error) {
      failed = true
      const message = error instanceof Error ? error.message : String(error)
      assert.match(message, pattern, `${scope}: 错误信息应说明原因，实际：${message}`)
    }
    assert.equal(failed, true, `${scope}: 应被发布门拒绝`)
  }

  await reject(
    'UFS 公开发布',
    () => payload.create({
      collection: 'competitor-parts',
      data: {...sourceFields(`VERIFY-UFS-${suffix}`), category: 'UFS', publicationStatus: 'published', lifecycle: 'active', historicalStatus: 'current'},
      overrideAccess: true,
    }),
    /category|公开|不能发布/
  )
  await reject(
    '缺少 Owner 核对人的发布',
    () => payload.create({
      collection: 'competitor-parts',
      data: {
        ...sourceFields(`VERIFY-NO-OWNER-${suffix}`),
        verificationStatus: 'source_checked',
        verifiedBy: '',
        publishedBy: '',
        publicationStatus: 'published',
        lifecycle: 'unknown',
        historicalStatus: 'verify_lifecycle',
      },
      overrideAccess: true,
    }),
    /不能发布|verifiedBy|publishedBy/
  )

  const api = {
    competitor: await getJson(`${base}/api/alternatives?q=${encodeURIComponent(mainModel.toLowerCase())}`),
    reverse: await getJson(`${base}/api/alternatives?q=${encodeURIComponent(String(productA.modelNumber))}`),
    eol: await getJson(`${base}/api/alternatives?q=${encodeURIComponent(eolModel)}`),
    draft: await getJson(`${base}/api/alternatives?q=${encodeURIComponent(draftModel)}`),
    missing: await getJson(`${base}/api/alternatives?q=${encodeURIComponent(`NO-SUCH-PART-${suffix}`)}`),
    empty: await getJson(`${base}/api/alternatives?q=`),
  }

  assert.equal(api.competitor.response.status, 200, '公开竞品料号应返回 200')
  assert.equal(api.competitor.body.status, 'ok')
  assert.equal(api.competitor.body.direction, 'competitor-to-own')
  assert.equal(api.competitor.body.ruleVersion, CROSS_REFERENCE_RULE_VERSION)
  assert.equal(api.competitor.body.competitor.modelNumber, mainModel, '料号大小写原样保留')
  assert.equal(api.competitor.body.candidates.length, 1, '仅返回已发布且有效的候选')
  const candidate = api.competitor.body.candidates[0]
  assert.equal(candidate.ownProduct.modelNumber, productA.modelNumber)
  assert.equal(candidate.reviewStatus, 'candidate')
  assert.equal(candidate.summary, 'differences_present')
  assert.ok(candidate.differences.includes('interface'), '存在差异的字段应显式列出')
  assert.ok(candidate.unknowns.length >= 1, '缺失字段应为 unknown 并列出')
  assert.ok(candidate.fields.every((field: Json) => ['match', 'differs', 'unknown'].includes(field.verdict)))
  assert.equal(candidate.ruleVersion, CROSS_REFERENCE_RULE_VERSION)
  if (productADatasheets) assert.ok(candidate.ownProduct.datasheets.length > 0, '应返回已发布公开规格书链接')
  assertNoBanned(JSON.stringify(api.competitor.body), 'API 竞品查询响应')
  assert.equal(JSON.stringify(api.competitor.body).includes(`"${draftModel}"`), false, 'API 不应泄露草稿记录')

  assert.equal(api.reverse.response.status, 200, '公开自有型号应返回 200')
  assert.equal(api.reverse.body.status, 'ok')
  assert.equal(api.reverse.body.direction, 'own-to-competitor')
  assert.equal(api.reverse.body.ownProduct.modelNumber, productA.modelNumber)
  assert.ok(api.reverse.body.benchmarks.some((bench: Json) => bench.competitor.modelNumber === mainModel), '反向查询应返回对标竞品')
  assertNoBanned(JSON.stringify(api.reverse.body), 'API 反向查询响应')

  assert.equal(api.eol.response.status, 200)
  assert.equal(api.eol.body.competitor.eol, true, 'EOL 竞品必须标记 eol')
  assert.equal(api.eol.body.competitor.historical, true, '待核实生命周期的历史资料应标记 historical')
  assert.equal(api.eol.body.competitor.lifecycle, 'eol')
  assertNoBanned(JSON.stringify(api.eol.body), 'API EOL 查询响应')

  assert.equal(api.draft.response.status, 404, '草稿竞品不可公开查询')
  assert.equal(api.draft.body.status, 'not_found')
  assert.equal(api.missing.response.status, 404, '未收录料号应返回 404')
  assert.equal(api.missing.body.status, 'not_found')
  assert.equal(api.empty.response.status, 400, '空查询应返回 400')
  assertNoBanned(JSON.stringify([api.draft.body, api.missing.body]), 'API 未收录响应')

  report.api = {
    competitor: {
      status: api.competitor.response.status,
      direction: api.competitor.body.direction,
      candidateCount: api.competitor.body.candidates.length,
      verdicts: candidate.fields.map((field: Json) => [field.key, field.verdict]),
      differences: candidate.differences,
      unknowns: candidate.unknowns,
      summary: candidate.summary,
    },
    reverse: {
      status: api.reverse.response.status,
      direction: api.reverse.body.direction,
      benchmarkCount: api.reverse.body.benchmarks.length,
    },
    eol: {status: api.eol.response.status, eol: api.eol.body.competitor.eol, historical: api.eol.body.competitor.historical},
    draftStatus: api.draft.response.status,
    missingStatus: api.missing.response.status,
    emptyStatus: api.empty.response.status,
    rejectedRelationCreated: rejectedRelationId != null,
  }

  browser = await chromium.launch({channel: 'chrome', headless: true})
  await fs.mkdir('docs/verification', {recursive: true})
  const enCopy = crossReferenceCopy('en')
  const zhCopy = crossReferenceCopy('zh')
  const viCopy = crossReferenceCopy('vi')

  const collectPage = async (page: import('playwright').Page) => page.evaluate(() => {
    const tableScroll = document.querySelector('.crx-table-scroll')
    return {
      title: document.title,
      htmlLang: document.documentElement.lang,
      heading: document.querySelector('h1')?.textContent?.trim() ?? '',
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
      bodyText: document.body.innerText,
      scopedText: document.querySelector('.crx-wrap')?.textContent ?? '',
      cardCount: document.querySelectorAll('.crx-card').length,
      warningText: document.querySelector('.crx-warning')?.textContent?.trim() ?? '',
      historicalText: document.querySelector('.crx-historical')?.textContent?.trim() ?? '',
      hasScrollContainer: Boolean(tableScroll),
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      links: [...document.querySelectorAll('a')].map((a) => ({text: a.textContent?.trim() ?? '', href: a.getAttribute('href') ?? ''})),
      datasheetHref: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '').find((href) => href.includes('/api/documents/') || href.includes('/documents/')) ?? '',
    }
  })

  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]] as const) {
    const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1})
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

    await page.goto(`${base}/alternatives?q=${encodeURIComponent(mainModel)}`, {waitUntil: 'networkidle'})
    const state = await collectPage(page)
    assert.ok(state.heading.includes('Storage Cross-Reference'), `${name}: 应展示标题`)
    assert.ok(state.robots.includes('noindex') && state.robots.includes('follow'), `${name}: 结果页 robots 应为 noindex,follow`)
    assert.equal(state.htmlLang, 'en-US', `${name}: 默认语言应为 en`)
    assert.ok(state.bodyText.includes(enCopy.disclaimer), `${name}: 应展示固定英文免责声明`)
    assert.ok(state.bodyText.includes(enCopy.candidateNotice), `${name}: 应展示候选提示`)
    assert.ok(state.bodyText.includes(mainModel), `${name}: 应展示竞品料号`)
    assert.ok(state.bodyText.includes(String(productA.modelNumber)), `${name}: 应展示候选自有型号`)
    assert.ok(state.bodyText.includes(enCopy.verdictLabels.differs), `${name}: 应显式标示差异`)
    assert.ok(state.bodyText.includes(enCopy.verdictLabels.unknown), `${name}: 应显式标示未知`)
    assert.ok(state.bodyText.includes(enCopy.sourceUrlLabel), `${name}: 应展示来源链接信息`)
    assert.ok(state.bodyText.includes(productADatasheets ? enCopy.datasheetLabel : enCopy.productPageLabel), `${name}: 应展示规格书或产品页入口`)
    if (productADatasheets) assert.ok(state.datasheetHref, `${name}: 应有已发布公开规格书链接`)
    assert.ok(state.links.some((link) => link.href.startsWith('/inquiry')), `${name}: 应提供询盘/样品入口`)
    assert.ok(state.hasScrollContainer, `${name}: 对比表应有可滚动容器`)
    assert.ok(state.scrollWidth <= state.viewportWidth, `${name}: 不应出现整页横向溢出 (${state.scrollWidth} > ${state.viewportWidth})`)
    assertNoBanned(`${state.description} ${state.bodyText}`, `${name}: 页面输出`)
    assert.deepEqual(errors, [], `${name}: 浏览器不应报错`)

    const emptyPage = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1})
    await emptyPage.goto(`${base}/alternatives`, {waitUntil: 'networkidle'})
    const emptyState = await collectPage(emptyPage)
    assert.equal(emptyState.cardCount, 0, `${name}: 空查询不应伪造结果卡片`)
    assert.ok(emptyState.bodyText.includes(enCopy.disclaimer), `${name}: 空查询页应展示免责声明`)
    assert.ok(emptyState.scrollWidth <= emptyState.viewportWidth, `${name}: 空查询页不应横向溢出`)
    await emptyPage.close()

    const eolPage = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1})
    await eolPage.goto(`${base}/alternatives?q=${encodeURIComponent(eolModel)}`, {waitUntil: 'networkidle'})
    const eolState = await collectPage(eolPage)
    assert.ok(eolState.warningText.includes('EOL'), `${name}: EOL 应醒目标示`)
    assert.ok(eolState.historicalText.includes(enCopy.historicalLabels.verify_lifecycle), `${name}: 待核实资料应提示`)
    assert.ok(eolState.scrollWidth <= eolState.viewportWidth, `${name}: EOL 页不应横向溢出`)
    await eolPage.close()

    const missingPage = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1})
    await missingPage.goto(`${base}/alternatives?q=${encodeURIComponent(`NO-SUCH-PART-${suffix}`)}`, {waitUntil: 'networkidle'})
    const missingState = await collectPage(missingPage)
    assert.ok(missingState.bodyText.includes(enCopy.notFoundTitle), `${name}: 未收录应有明确提示`)
    assert.ok(missingState.bodyText.includes(enCopy.notFoundBody), `${name}: 未收录应说明后续入口`)
    assert.ok(missingState.links.some((link) => link.href.startsWith('/inquiry')), `${name}: 未收录页应提供询盘入口`)
    await missingPage.close()

    await page.screenshot({path: `docs/verification/alternatives-${name}.png`, fullPage: true})
    report[name] = {
      viewport: `${width}×${height}`,
      heading: state.heading,
      robots: state.robots,
      htmlLang: state.htmlLang,
      cardCount: state.cardCount,
      scrollWidth: state.scrollWidth,
      viewportWidth: state.viewportWidth,
      errors,
      eolWarning: eolState.warningText,
      historicalWarning: eolState.historicalText,
      emptyCards: emptyState.cardCount,
    }
    await page.close()
  }

  // i18n：zh 完整；vi 回退 en 且不出现中文界面文案；料号与判定结果不变。
  for (const locale of ['zh', 'vi'] as const) {
    const context = await browser.newContext({viewport: {width: 1440, height: 1000}})
    await context.addCookies([{name: 'ic_site_locale', value: locale, domain: '127.0.0.1', path: '/'}])
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto(`${base}/alternatives?q=${encodeURIComponent(mainModel)}`, {waitUntil: 'networkidle'})
    const state = await collectPage(page)
    const copy = locale === 'zh' ? zhCopy : viCopy
    assert.ok(state.bodyText.includes(copy.disclaimer), `${locale}: 应展示对应语言免责声明`)
    assert.ok(state.bodyText.includes(mainModel), `${locale}: 料号原样展示`)
    assert.ok(state.bodyText.includes(String(productA.modelNumber)), `${locale}: 自有料号原样展示`)
    assert.ok(state.bodyText.includes(copy.verdictLabels.differs), `${locale}: 判定标签随语言资源展示`)
    assert.deepEqual(errors, [], `${locale}: 浏览器不应报错`)
    if (locale === 'vi') {
      assert.ok(state.bodyText.includes(enCopy.disclaimer), 'vi 应回退英文免责声明')
      assert.equal(state.bodyText.includes(zhCopy.disclaimer), false, 'vi 不得回退中文免责声明')
      assert.equal(state.bodyText.includes(zhCopy.title), false, 'vi 不得回退中文标题')
      assert.equal(state.scopedText.includes(zhCopy.candidateNotice), false, 'vi 不得回退中文提示')
      assert.equal(/[\u4e00-\u9fff]/.test(state.scopedText), false, 'vi 页面本功能界面不应出现中文文案')
      assert.equal(viCopy.disclaimer, enCopy.disclaimer)
    } else {
      assert.ok(state.bodyText.includes(zhCopy.title), 'zh 应展示中文标题')
      assert.equal(state.bodyText.includes(enCopy.disclaimer), false, 'zh 不应回退英文免责声明')
      assert.equal(state.bodyText.includes(zhCopy.candidateNotice), true, 'zh 应展示中文候选提示')
    }
    assertNoBanned(state.bodyText, `${locale}: 页面输出`)
    report[`locale_${locale}`] = {htmlLang: state.htmlLang, disclaimer: copy.disclaimer, errors}
    await page.close()
    await context.close()
  }

  report.cleanup = {pending: cleanup.length}
} finally {
  if (browser) await browser.close()
  for (const item of [...cleanup].reverse()) {
    try {
      await payload.delete({collection: item.collection, id: item.id, overrideAccess: true})
    } catch (error) {
      console.error(`Cleanup failed for ${item.collection}/${item.id}:`, error instanceof Error ? error.message : error)
    }
  }
}

const leftovers = await payload.find({
  collection: 'competitor-parts',
  depth: 0,
  limit: 10,
  where: {modelNumber: {in: [mainModel, eolModel, draftModel, rejectedModel]}},
})
assert.equal(leftovers.totalDocs, 0, '测试夹具应已清理')
report.cleanup = {verifiedClean: true}

await fs.mkdir('docs/verification', {recursive: true})
await fs.writeFile('docs/verification/verify-alternatives.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify(report, null, 2))
console.log('\n✓ Storage Cross-Reference /alternatives 本地验收通过')
process.exit(0)
