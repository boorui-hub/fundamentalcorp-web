/* 江波龙料号归类与官方规格书入库的真实运行记录。
   只读：不建表、不改数据，断言库内状态与本地 3100 前台渲染一致。
     npx tsx scripts/verify-foresee-catalog.ts
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())

const BASE = 'http://127.0.0.1:3100'
const uri = process.env.DATABASE_URI || ''
let dbHost = ''
try { dbHost = new URL(uri).hostname } catch { dbHost = '' }
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）。不要对生产数据库执行。`)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const {resolveSeries, buildSeriesIndex} = await import('../lib/foresee-pn')
const payload = await getPayload({config})

const seriesRows = await payload.find({collection: 'series', limit: 200, depth: 0, locale: false})
const rows: {slug: string; category?: string}[] = seriesRows.docs.map((s) => ({slug: String(s.slug), category: s.category ? String(s.category) : undefined}))
const index = buildSeriesIndex(rows)
const slugById = new Map<number, string>(seriesRows.docs.map((s) => [s.id as number, String(s.slug)]))

const products = await payload.find({collection: 'products', limit: 500, depth: 0, locale: false, where: {recordType: {equals: 'model'}}})
let mismatches = 0
let assigned = 0
let noModel = 0
const unassigned: string[] = []
for (const p of products.docs) {
  const modelNumber = p.modelNumber ? String(p.modelNumber) : null
  const category = p.category ? String(p.category) : null
  if (!modelNumber) { noModel++; continue }
  const current: number[] = (Array.isArray(p.series) ? (p.series as unknown[]) : p.series ? [p.series] : [])
    .map((row) => (row && typeof row === 'object' ? (row as {value?: unknown}).value : row)).map(Number).filter(Number.isFinite)
  const {seriesSlug, reason} = resolveSeries({category, modelNumber}, index)
  const expectedId = seriesSlug ? seriesRows.docs.find((s) => String(s.slug) === seriesSlug)?.id as number | undefined : undefined
  if (expectedId) {
    assigned++
    if (!current.includes(expectedId)) { mismatches++; console.log(`FAIL 应挂 ${seriesSlug} 但库内为空/不符: ${modelNumber}`) }
  } else if (current.length) {
    mismatches++; console.log(`FAIL 无文档依据却挂了系列: ${modelNumber} -> ${current.map((id) => slugById.get(id)).join(',')}`)
  } else {
    unassigned.push(`${modelNumber}［${category}］: ${reason}`)
  }
}
assert.equal(mismatches, 0, `系列归类与 lib/foresee-pn 判定不一致 ${mismatches} 条`)
console.log(`PASS 系列归类：${products.docs.length} 个型号里 ${products.docs.length - noModel} 个带料号的与判定规则全部一致（${assigned} 条已挂系列，${unassigned.length} 条按规则留空），另 ${noModel} 条是原型带来的无料号示例行，不参与料号判定`)
for (const line of unassigned) console.log(`  留空 ${line}`)

/* 官方规格书：import-map 里的每一份都必须已发布、公开下载、带印出的修订日期并挂到系列。 */
const allMap: Record<string, number> = JSON.parse(await fs.readFile(process.cwd() + '/datasheets/import-map.json', 'utf-8'))
/* 早期导入脚本把总览手册写在同一张表里（键不带 web/ 前缀），本次逐料号规格书才是断言对象。 */
const entries = Object.entries(allMap).filter(([file]) => file.startsWith('web/'))
assert.ok(entries.length >= 15, `逐料号规格书只有 ${entries.length} 条记录，少于预期的 15 份`)
const docs = await payload.find({collection: 'documents', limit: 200, depth: 1, locale: 'zh'})
const byId = new Map<number, (typeof docs.docs)[number]>(docs.docs.map((d) => [d.id as number, d]))
for (const [file, id] of entries) {
  const d = byId.get(id)
  assert.ok(d, `${file} 的 documents#${id} 查不到`)
  assert.equal(d!.publicationStatus, 'published', `${file} 未发布`)
  assert.equal(d!.distribution, 'public', `${file} 不是公开下载`)
  assert.ok(d!.releasedAt, `${file} 缺修订日期`)
  assert.ok(d!.url, `${file} 缺文件地址`)
  const seriesOfDoc = (d!.series ?? []).map((s) => (typeof s === 'object' ? (s as {id?: number}).id : s) as number)
  const productsOfDoc = (d!.products ?? []).map((p) => (typeof p === 'object' ? (p as {id?: number}).id : p) as number)
  assert.ok(seriesOfDoc.length || productsOfDoc.length, `${file} 既没挂系列也没挂型号`)
}
console.log(`PASS 官方规格书 ${entries.length} 份：已发布、公开下载、带印出的修订日期，且均已挂系列或型号`)

/* 前台渲染：资料库页与系列页必须真的看得到这些内容。 */
const get = async (path: string): Promise<string> => {
  const res = await fetch(BASE + path, {headers: {'Accept-Language': 'zh'}, cache: 'no-store'})
  assert.equal(res.status, 200, `GET ${path} -> ${res.status}`)
  return res.text()
}

const libraryHtml = await get('/documents')
const sample = entries.map(([, id]) => byId.get(id)!).filter(Boolean)
const shown = sample.filter((d) => libraryHtml.includes(String(d.title)))
assert.ok(shown.length >= entries.length - 1, `/documents 只渲染出 ${shown.length}/${entries.length} 份规格书标题`)
assert.ok(/\.pdf/.test(libraryHtml), '/documents 没有出现 PDF 下载链接')
console.log(`PASS /documents 渲染 ${shown.length}/${entries.length} 份 FORESEE 规格书并带下载链接`)

for (const row of rows) {
  const published = products.docs.filter((p) => {
    const current: number[] = (Array.isArray(p.series) ? (p.series as unknown[]) : p.series ? [p.series] : [])
      .map((x) => (x && typeof x === 'object' ? (x as {value?: unknown}).value : x)).map(Number).filter(Number.isFinite)
    const sid = seriesRows.docs.find((s) => String(s.slug) === row.slug)?.id as number
    return current.includes(sid) && p.publicationStatus === 'published' && p.modelNumber
  })
  if (!published.length) { console.log(`NOTE /products/series/${row.slug} 没有「带料号且已发布」的型号，前台列表页无可断言对象（该系列带料号的型号仍为草稿）`); continue }
  const html = await get(`/products/series/${row.slug}`)
  const missing = published.filter((p) => !html.includes(String(p.modelNumber)))
  assert.equal(missing.length, 0, `/products/series/${row.slug} 缺少已发布型号：${missing.map((m) => m.modelNumber).join(', ')}`)
  console.log(`PASS /products/series/${row.slug} 列出全部 ${published.length} 个已发布型号`)
}

const publishedWithDoc = sample.flatMap((d) => (d.products ?? []).map((p) => (typeof p === 'object' ? p : null)).filter(Boolean) as {id: number; slug?: string; modelNumber?: string; publicationStatus?: string; category?: string}[])
  .filter((p) => typeof p === 'object' && p.publicationStatus === 'published' && p.slug)
if (publishedWithDoc.length) {
  const target = publishedWithDoc[0]
  const html = await get(`/products/${target.slug}`)
  assert.ok(html.includes(String(target.modelNumber)), `/products/${target.slug} 页面没有渲染型号 ${target.modelNumber}`)
  const ownDoc = sample.find((d) => (d.products ?? []).some((p) => typeof p === 'object' && p.id === target.id))
  assert.ok(ownDoc, `型号 ${target.modelNumber} 已发布但没有直接关联的规格书`)
  assert.ok(html.includes(String(ownDoc!.title)), `/products/${target.slug} 详情页没有渲染该型号的规格书「${ownDoc!.title}」`)
  console.log(`PASS /products/${target.slug} 详情页渲染型号并列出规格书「${ownDoc!.title}」（${ownDoc!.version}）`)
} else {
  console.log('NOTE 挂到规格书的型号都还是草稿，详情页不出规格书入口属预期（补齐参数后才发布）')
}

await payload.destroy()
console.log('\n全部断言通过。')
