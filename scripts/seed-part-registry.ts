/* 把后台「料号档案」(part-records) 灌成与代码判定一致的状态。
   一行一个原厂料号：品牌、判定结论、判定依据都由 lib/foresee-pn.ts 的规则算出（Collection 钩子也会重算），
   脚本只补三样代码给不出的东西：站内型号/系列/规格书的关联、发布边界、以及人工登记的例外结论。

   默认 dry-run：
     npx tsx scripts/seed-part-registry.ts
   执行：
     npx tsx scripts/seed-part-registry.ts --apply

   只在本地开发库跑（NODE_ENV=development 让 Payload push 建表）；生产库禁止。
 */
process.env.NODE_ENV = 'development'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import {registryKey, registryVerdict} from '../lib/part-registry'

/* 人工比对官方目录与分销商清单后确认「此料号不存在」的行：代码只能给到"查无该订货码段"，
   结论级别（not-found）必须由人写，并带上出处。用户 2026-10-24 提供的截图码即属此类。 */
const NOT_FOUND_ROWS: {modelNumber: string; category: string; note: string; sourceUrl: string}[] = [
  {modelNumber:'MEMDNN016G-W1C78', category:'eMMC', note:'官方选型手册与立创/华秋目录均查无 MEMDN* 订货码段；商规 eMMC 的真实前缀是 FEMDNN（如 FEMDNN016G-58A43），疑为抄录时漏了首字母 F。', sourceUrl:'https://list.szlcsc.com/brand/12230.html'},
  {modelNumber:'MEMDNN008G-W1N74', category:'eMMC', note:'同上：查无 MEMDN* 段，商规 eMMC 8Gbit 的真实码为 FEMDNN008G-08A39 / FEMDNN008G-A3A55。', sourceUrl:'https://list.szlcsc.com/brand/12230.html'},
  {modelNumber:'MEMDNN016G-W1N84', category:'eMMC', note:'同上：查无 MEMDN* 段，16Gbit 商规 eMMC 的真实码为 FEMDNN016G-58A43 / -58A46。', sourceUrl:'https://item.szlcsc.com/762855.html'},
  {modelNumber:'MEMDNN064G-M1D03', category:'eMMC', note:'同上：查无 MEMDN* 段，64Gbit 商规 eMMC 的真实码为 FEMDNN064G-A3A56 / -C9A61 / -C9C99。', sourceUrl:'https://item.szlcsc.com/5694102.html'},
  {modelNumber:'FL5K2004G-60', category:'LPDDR', note:'查无 FL5K* 段；LPDDR4X 2GBit×4 的真实码为 FLXC2004G-30，容量段 2004 与官方一致。', sourceUrl:'https://www.longsys.com/products/embedded-storage/lpddr.html'},
  {modelNumber:'FL5K4006G-62', category:'LPDDR', note:'查无 FL5K* 段；LPDDR4X 4GBit×6 的真实码为 FLXC4006G-20。', sourceUrl:'https://www.longsys.com/products/embedded-storage/lpddr.html'},
  {modelNumber:'FL5K4008G-60', category:'LPDDR', note:'查无 FL5K* 段；LPDDR4X 4GBit×8 的真实码为 FLXC4008G-30（站内已有该型号）。', sourceUrl:'https://www.longsys.com/products/embedded-storage/lpddr.html'}
]

/* 本地有 PDF 但因文档没印出修订日期而未入技术资料库的料号，登记原因而不是删掉。 */
const DATASHEET_BLOCKED: Record<string, string> = {
  'F35SQB004G-WWT': '本地有官方 PDF（Rev 1.0），但文档里没有印出的修订日期，按规则未入技术资料库。',
  'FEMDNN128G-C9C76': '本地有 family 规格书（与 FEMDNN128G-A3V01 同一份，Rev 1.0），无印出修订日期，未入技术资料库。',
  'FEMDNN128G-A3V01': '同上：与 FEMDNN128G-C9C76 共用一份官方 PDF，缺印出的修订日期，未入技术资料库。'
}

async function main() {
  const apply = process.argv.includes('--apply')
  const uri = process.env.DATABASE_URI || ''
  if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(new URL(uri).hostname)) {
    throw new Error('只允许对 127.0.0.1 本地实例写入')
  }

  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const products = await payload.find({collection: 'products', limit: 500, depth: 0, locale: false})
  const seriesDocs = await payload.find({collection: 'series', limit: 100, depth: 0, locale: false})
  const documents = await payload.find({collection: 'documents', limit: 200, depth: 1, locale: false})

  const seriesIdBySlug = new Map<string, number>()
  for (const s of seriesDocs.docs) seriesIdBySlug.set(s.slug, s.id as number)

  /* 规格书可以挂型号也可以挂系列，两种都算这行的关联资料。 */
  const docsByProduct = new Map<number, number[]>()
  const docsBySeries = new Map<number, number[]>()
  for (const doc of documents.docs) {
    if (doc.publicationStatus !== 'published' || doc.distribution !== 'public') continue
    const id = doc.id as number
    for (const p of doc.products ?? []) {
      const pid = typeof p === 'object' ? p.id : p
      docsByProduct.set(pid, [...(docsByProduct.get(pid) ?? []), id])
    }
    for (const s of doc.series ?? []) {
      const sid = typeof s === 'object' ? s.id : s
      docsBySeries.set(sid, [...(docsBySeries.get(sid) ?? []), id])
    }
  }

  const existing = await payload.find({collection: 'part-records', limit: 1000, depth: 0, locale: false})
  const idByKey = new Map<string, number>()
  for (const row of existing.docs) if (row.normalizedKey) idByKey.set(row.normalizedKey, row.id as number)

  const plan: {key: string | null; data: Record<string, unknown>; why: string}[] = []

  for (const product of products.docs) {
    const modelNumber = String(product.modelNumber ?? '').trim()
    /* 原型带来的系列概览行不是料号，跳过。 */
    if (!modelNumber || product.recordType === 'overview') continue

    const code = registryVerdict({modelNumber, category: product.category, brand: 'FORESEE'})
    const seriesId = code.seriesSlug ? seriesIdBySlug.get(code.seriesSlug) ?? null : null
    const docIds = [...new Set([...(docsByProduct.get(product.id as number) ?? []), ...(seriesId ? docsBySeries.get(seriesId) ?? [] : [])])]
    const blocked = DATASHEET_BLOCKED[code.modelNumber]

    /* 发布边界：站内型号已发布 + 参数已确认 + 归进了系列 + 挂了公开规格书，
       这四个条件都成立时，档案行不新增任何对外事实，可以自动发布；其余留草稿等人工核验。 */
    const publishable =
      product.publicationStatus === 'published' &&
      product.specificationsConfirmed === true &&
      code.verdict === 'own-series' &&
      docIds.length > 0

    plan.push({
      key: registryKey(code.brand, code.modelNumber),
      data: {
        publicationStatus: publishable ? 'published' : 'draft',
        brand: code.brand,
        modelNumber: code.modelNumber,
        category: product.category ?? undefined,
        verdict: code.verdict,
        series: seriesId ?? undefined,
        product: product.id as number,
        documents: docIds,
        verified: publishable,
        notes: [
          publishable ? '站内型号已发布、参数已确认并关联公开规格书，档案随之外发。' : `站内型号为${product.publicationStatus === 'published' ? '已发布' : '草稿'}，${docIds.length ? '已关联公开规格书' : '暂无公开规格书'}，待人工核验后发布。`,
          blocked,
          code.verdict === 'other-brand' ? '该料号属其他原厂，站内系列不承载，参数请以跨品牌资料库为准。' : undefined
        ].filter(Boolean).join(' ')
      },
      why: `${code.verdict}${publishable ? ' → 发布' : ' → 草稿'} product=${product.id}${docIds.length ? ` docs=${docIds.length}` : ''}`
    })
  }

  for (const row of NOT_FOUND_ROWS) {
    const code = registryVerdict({modelNumber: row.modelNumber, category: row.category, brand: 'FORESEE'})
    plan.push({
      key: registryKey('FORESEE', code.modelNumber),
      data: {
        publicationStatus: 'draft',
        brand: 'FORESEE',
        modelNumber: code.modelNumber,
        category: row.category,
        verdict: 'not-found',
        verified: false,
        sourceUrl: row.sourceUrl,
        notes: row.note
      },
      why: `not-found（代码判为 ${code.verdict}，人工结论覆盖）`
    })
  }

  const byVerdict = new Map<string, number>()
  let wouldPublish = 0
  for (const item of plan) {
    const verdict = String(item.data.verdict)
    byVerdict.set(verdict, (byVerdict.get(verdict) ?? 0) + 1)
    if (item.data.publicationStatus === 'published') wouldPublish++
  }

  if (!apply) {
    console.log(`将写入 ${plan.length} 行（已存在 ${idByKey.size} 行，按归一化键 upsert）`)
    for (const [verdict, count] of [...byVerdict].sort()) console.log(`  ${verdict.padEnd(12)} ${count}`)
    console.log(`  自动发布 ${wouldPublish} 行，其余留草稿`)
    console.log('\n样例：')
    for (const item of plan.filter((i) => i.data.verdict !== 'own-series').slice(0, 30)) {
      console.log(`  ${String(item.data.modelNumber).padEnd(22)} ${item.why ?? ''}`)
    }
    console.log('\ndry-run：未写库。确认后加 --apply')
    await payload.destroy()
    return
  }

  let created = 0
  let updated = 0
  const failed: string[] = []
  for (const item of plan) {
    if (!item.key) {
      failed.push(`${String(item.data.modelNumber)} — 无归一化键`)
      continue
    }
    try {
      const id = idByKey.get(item.key)
      if (id) {
        await payload.update({collection: 'part-records', id, data: item.data, locale: false})
        updated++
      } else {
        await payload.create({collection: 'part-records', data: item.data, locale: false})
        created++
      }
    } catch (err) {
      failed.push(`${String(item.data.modelNumber)} — ${(err as Error).message.split('\n')[0]}`)
    }
  }
  console.log(`\n新建 ${created} 行 / 更新 ${updated} 行 / 失败 ${failed.length} 行`)
  for (const line of failed) console.log(`  失败 ${line}`)
  console.log(`判定分布：${[...byVerdict].map(([k, v]) => `${k}=${v}`).join(' ')}`)
  await payload.destroy()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
