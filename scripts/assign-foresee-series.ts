/* 把 XLSX 导入的江波龙料号归到对应系列。
   归类依据全部来自 lib/foresee-pn.ts 的订货码规则（官方 PDF 与选型手册里真实出现的料号段）；
   没有依据的料号保持未归类并在报告里列出，交人工回原表核对，不按容量或字形猜。

   默认只出报告不写库：
     npx tsx scripts/assign-foresee-series.ts
   确认后执行：
     npx tsx scripts/assign-foresee-series.ts --apply
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import {buildSeriesIndex, resolveSeries} from '../lib/foresee-pn'

/* 官方文档里出现、但库里还没有记录的料号，补成草稿占位（不填参数、不发布）。 */
const MISSING_MODELS: Array<{pn: string; category: 'eMMC' | 'UFS' | 'SPI NAND' | 'LPDDR' | 'ePOP'; evidence: string}> = [
  {pn: 'FEMDNN032G-A3A55', category: 'eMMC', evidence: '官方选型手册商规 eMMC 段与本地规格书 web/FEMDNN032G-A3A55.pdf'},
  {pn: 'F35SQA512M-WWR', category: 'SPI NAND', evidence: '本地规格书 web/family/F35SQA512M-WWR__F35SQA512M-WWT.pdf 正文订货码表'}
]

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function main() {
  const apply = process.argv.includes('--apply')
  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const seriesDocs = await payload.find({collection: 'series', limit: 200, depth: 0, locale: false})
  const rows = seriesDocs.docs.map((s) => ({slug: String(s.slug), category: (s.category as string | null) ?? null}))
  const index = buildSeriesIndex(rows)
  const idBySlug = new Map(seriesDocs.docs.map((s) => [String(s.slug), s.id as number]))
  console.log(`series in db: ${rows.map((r) => `${r.slug}(${r.category})`).join(', ')}`)

  if (apply) {
    for (const missing of MISSING_MODELS) {
      const found = await payload.find({collection: 'products', where: {modelNumber: {equals: missing.pn}}, limit: 1, locale: false})
      if (found.totalDocs > 0) {
        console.log(`exists   ${missing.pn} id=${found.docs[0].id}`)
        continue
      }
      const created = await payload.create({
        collection: 'products',
        locale: false,
        data: {
          recordType: 'model',
          name: missing.pn,
          slug: slugify(missing.pn),
          category: missing.category,
          modelNumber: missing.pn,
          publicationStatus: 'draft',
          isSample: true,
          specificationsConfirmed: false
        }
      })
      console.log(`created  ${missing.pn} [${missing.category}] id=${created.id}  依据：${missing.evidence}`)
    }
  } else {
    for (const missing of MISSING_MODELS) {
      const found = await payload.find({collection: 'products', where: {modelNumber: {equals: missing.pn}}, limit: 1, locale: false})
      console.log(`would create ${missing.pn} [${missing.category}]  依据：${missing.evidence}${found.totalDocs ? '（已存在）' : ''}`)
    }
  }

  const products = await payload.find({collection: 'products', where: {recordType: {equals: 'model'}}, limit: 500, depth: 0, locale: false})
  const slugOfId = new Map(seriesDocs.docs.map((s) => [String(s.id), String(s.slug)]))

  const assigned: string[] = []
  const unresolved: string[] = []
  const disagree: string[] = []
  let changes = 0

  for (const product of products.docs) {
    const modelNumber = product.modelNumber ? String(product.modelNumber) : null
    if (!modelNumber) continue
    const category = (product.category as string | null) ?? null
    const resolution = resolveSeries({category, modelNumber}, index)
    const current = product.series ? slugOfId.get(String(product.series)) ?? null : null

    if (!resolution.seriesSlug) {
      if (!current) unresolved.push(`${product.id} ${modelNumber} [${category ?? '无分类'}] — ${resolution.reason}`)
      continue
    }

    const targetId = idBySlug.get(resolution.seriesSlug)
    if (targetId === undefined) {
      unresolved.push(`${product.id} ${modelNumber} — 规则指向 ${resolution.seriesSlug}，但库里没有该系列`)
      continue
    }

    if (current === resolution.seriesSlug) {
      assigned.push(`${product.id} ${modelNumber} [${category ?? '-'}] = ${current}（已一致）`)
      continue
    }
    if (current) {
      disagree.push(`${product.id} ${modelNumber} [${category ?? '-'}] 现为 ${current}，规则判为 ${resolution.seriesSlug} — ${resolution.reason}`)
      continue
    }

    assigned.push(`${product.id} ${modelNumber} [${category ?? '-'}] → ${resolution.seriesSlug}（${resolution.reason}）`)
    if (apply) await payload.update({collection: 'products', id: product.id as number, locale: false, data: {series: targetId}})
    changes++
  }

  console.log(`\n可归类 ${assigned.length} 条（本次写入 ${apply ? changes : 0}${apply ? '' : '，dry-run'}）`)
  for (const line of assigned) console.log(`  ${line}`)
  if (disagree.length) {
    console.log(`\n与现有归类不一致 ${disagree.length} 条（只报告，不覆盖）`)
    for (const line of disagree) console.log(`  ${line}`)
  }
  if (unresolved.length) {
    console.log(`\n无文档依据，保持未归类 ${unresolved.length} 条`)
    for (const line of unresolved) console.log(`  ${line}`)
  }
  if (!apply) console.log('\ndry-run：未写库。确认后加 --apply')
  await payload.destroy()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
