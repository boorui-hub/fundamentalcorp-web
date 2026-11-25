/* 把 datasheets/web 下按料号下载的官方规格书导入「技术资料」并公开下载。
   版本号与修订日期只取文档 Revision History 表里印出来的内容（lib/foresee-pn.ts），
   取不到就不入库，绝不用文件时间或猜测值填 required 字段。
   同名内容重复的文件（web/X.pdf 与 web/family/X__Y.pdf 是同一份 PDF）按 md5 去重，
   保留文件名里料号更多的那一份。

   默认 dry-run：
     npx tsx scripts/import-foresee-datasheets.ts
   执行：
     npx tsx scripts/import-foresee-datasheets.ts --apply
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {parseDatasheetMeta, partNumberTokens, resolveSeries, buildSeriesIndex, type SeriesRow} from '../lib/foresee-pn'

function pdfText(pdfPath: string): string {
  try {
    return execFileSync('pdftotext', ['-layout', pdfPath, '-'], {maxBuffer: 64 * 1024 * 1024}).toString('latin1')
  } catch {
    return ''
  }
}

/* 文件名本身就是官网下载按钮上的料号，family 名用 __ 连接多个料号。 */
function fileCodes(fileName: string): string[] {
  return path
    .basename(fileName, '.pdf')
    .split('__')
    .map((part) => part.trim().toUpperCase())
    .filter((part) => /^[A-Z][A-Z0-9]{4,}-[A-Z0-9]{2,}$/.test(part))
}

async function main() {
  const apply = process.argv.includes('--apply')
  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const baseDir = path.resolve(process.cwd(), 'datasheets')
  const candidates: string[] = []
  for (const dir of ['web', 'web/family']) {
    const entries = await fs.readdir(path.join(baseDir, dir), {withFileTypes: true}).catch(() => [])
    for (const entry of entries) if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) candidates.push(`${dir}/${entry.name}`)
  }

  const products = await payload.find({collection: 'products', limit: 500, depth: 0, locale: false})
  const idByPn = new Map<string, number>()
  for (const p of products.docs) if (p.modelNumber) idByPn.set(String(p.modelNumber).toUpperCase(), p.id as number)

  /* 资料挂系列后，系列下所有型号都能看到它（collections/assets.ts 的约定）。
     系列 id 优先取已归类型号身上的系列，料号在库里没有记录时退回订货码前缀规则。 */
  const seriesRows = await payload.find({collection: 'series', limit: 200, depth: 0, locale: false})
  const seriesBySlug = new Map<string, number>()
  const index = buildSeriesIndex(seriesRows.docs.map((s) => ({slug: String(s.slug), category: s.category ? String(s.category) : undefined}) as SeriesRow))
  for (const s of seriesRows.docs) seriesBySlug.set(String(s.slug), s.id as number)
  const seriesOfProduct = new Map<number, number[]>()
  for (const p of products.docs) {
    const rows: unknown[] = Array.isArray(p.series) ? (p.series as unknown[]) : p.series ? [p.series] : []
    const ids = rows.map((row) => (row && typeof row === 'object' ? (row as {value?: unknown}).value : row)).map(Number).filter((n) => Number.isFinite(n))
    if (ids.length) seriesOfProduct.set(p.id as number, ids)
  }

  /* md5 相同的只留料号最多的那份。 */
  const byHash = new Map<string, {file: string; codes: string[]; hash: string}>()
  const skippedAsDuplicate: string[] = []
  for (const rel of candidates.sort()) {
    const buf = await fs.readFile(path.join(baseDir, rel))
    const hash = crypto.createHash('md5').update(buf).digest('hex')
    const codes = fileCodes(rel)
    const current = byHash.get(hash)
    if (!current || codes.length > current.codes.length) {
      if (current) skippedAsDuplicate.push(`${current.file} ≡ ${rel}`)
      byHash.set(hash, {file: rel, codes, hash})
    } else {
      skippedAsDuplicate.push(`${rel} ≡ ${current.file}`)
    }
  }

  const mapPath = path.join(baseDir, 'import-map.json')
  const map: Record<string, number> = await fs.readFile(mapPath, 'utf-8').then(JSON.parse).catch(() => ({}))

  let imported = 0
  const blocked: string[] = []
  for (const doc of [...byHash.values()].sort((a, b) => a.file.localeCompare(b.file))) {
    const absPath = path.join(baseDir, doc.file)
    const buf = await fs.readFile(absPath)
    const text = pdfText(absPath)
    if (!text.trim()) {
      blocked.push(`${doc.file} — 没能提取文字层（检查 pdftotext 是否可用）`)
      continue
    }
    const meta = parseDatasheetMeta(text)
    if (!meta.releasedAt) {
      blocked.push(`${doc.file} — 文档里没有印出的修订日期（version=${meta.version ?? '无'}），required 字段无来源，不入库`)
      continue
    }

    const tokens = partNumberTokens(text)
    const productIds = new Set<number>()
    for (const code of doc.codes) if (idByPn.has(code)) productIds.add(idByPn.get(code)!)
    for (const token of tokens) if (idByPn.has(token)) productIds.add(idByPn.get(token)!)

    const seriesIds = new Set<number>()
    for (const id of productIds) for (const sid of seriesOfProduct.get(id) ?? []) seriesIds.add(sid)
    for (const code of doc.codes) {
      if (idByPn.has(code)) continue
      const {seriesSlug} = resolveSeries({modelNumber: code}, index)
      if (seriesSlug && seriesBySlug.has(seriesSlug)) seriesIds.add(seriesBySlug.get(seriesSlug)!)
    }

    const label = doc.codes.join(' / ') || [...tokens].slice(0, 2).join(' / ')
    const titleZh = `FORESEE ${label} 规格书`
    const titleEn = `FORESEE ${label} Datasheet`
    const docTitle = meta.titleLine ?? 'Datasheet'
    const summaryZh = `江波龙官方规格书，文档内标题「${docTitle}」，Revision History 标注版本 ${meta.version ?? '未印'}、日期 ${meta.releasedAt}。覆盖料号：${label}。`
    const summaryEn = `Official Longsys datasheet titled "${docTitle}", Revision History shows version ${meta.version ?? 'n/a'} dated ${meta.releasedAt}. Part numbers: ${label}.`

    const core = {
      publicationStatus: 'published' as const,
      distribution: 'public' as const,
      version: meta.version ?? meta.releasedAt,
      releasedAt: `${meta.releasedAt}T00:00:00.000Z`,
      products: [...productIds],
      series: [...seriesIds]
    }

    const existing = map[doc.file]
    if (!apply) {
      console.log(`would ${existing ? 'update' : 'create'} ${doc.file}  ${titleZh}  products=${productIds.size} series=${[...seriesIds].join(',') || '-'}`)
      continue
    }

    let id = existing
    if (id) {
      await payload.update({collection: 'documents', id, data: core, locale: false})
      await payload.update({collection: 'documents', id, data: {title: titleZh, summary: summaryZh}, locale: 'zh'})
      await payload.update({collection: 'documents', id, data: {title: titleEn, summary: summaryEn}, locale: 'en'})
      console.log(`updated   ${doc.file}  id=${id}  products=${productIds.size} series=${[...seriesIds].join(',') || '-'}  ${meta.version} ${meta.releasedAt}`)
    } else {
      const created = await payload.create({
        collection: 'documents',
        locale: 'zh',
        data: {...core, title: titleZh, summary: summaryZh},
        file: {data: buf, name: path.basename(doc.file), mimetype: 'application/pdf', size: buf.length}
      })
      id = created.id as number
      await payload.update({collection: 'documents', id, data: {title: titleEn, summary: summaryEn}, locale: 'en'})
      map[doc.file] = id
      await fs.writeFile(mapPath, JSON.stringify(map, null, 1), 'utf-8')
      console.log(`created   ${doc.file}  id=${id}  products=${productIds.size}  ${meta.version} ${meta.releasedAt}`)
    }
    imported++
  }

  if (skippedAsDuplicate.length) {
    console.log(`\n内容重复，按 md5 合并 ${skippedAsDuplicate.length} 份`)
    for (const line of skippedAsDuplicate) console.log(`  ${line}`)
  }
  if (blocked.length) {
    console.log(`\n缺 required 字段，未入库 ${blocked.length} 份`)
    for (const line of blocked) console.log(`  ${line}`)
  }
  console.log(`\n候选 ${candidates.length} 份 / 去重后 ${byHash.size} 份 / ${apply ? `已入库 ${imported} 份` : `可入库 ${byHash.size - blocked.length} 份（dry-run）`}`)
  if (!apply) console.log('dry-run：未写库。确认后加 --apply')
  await payload.destroy()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
