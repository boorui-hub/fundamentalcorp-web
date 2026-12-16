/* Storage Cross-Reference V1：竞品料号 CSV 脚本级导入流水线。
   - 生成模板：npx tsx scripts/import-competitor-csv.ts --template scripts/competitor-parts-template.csv
   - 校验预览（默认，不写库）：npx tsx scripts/import-competitor-csv.ts <file.csv>
   - 写入本地草稿（仅 draft/unverified/pending 默认值，不自动发布）：npx tsx scripts/import-competitor-csv.ts <file.csv> --commit
   只允许本地测试实例；错误按行号与字段输出；公式注入/重复/冲突/blocked 不入库。 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import fs from 'node:fs/promises'
import {
  competitorCsvTemplate,
  validateCompetitorCsv,
  type CsvCompetitorRecord,
} from '../lib/competitor-csv'

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])
const BATCH_ID = 'cross-reference-csv-import'

function assertLocalDatabase(uri: string | undefined): string {
  if (!uri) throw new Error('缺少 DATABASE_URI，拒绝连接数据库。')
  let host = ''
  try {
    host = new URL(uri).hostname.toLowerCase()
  } catch {
    throw new Error('DATABASE_URI 格式无法解析，拒绝执行。')
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(`CSV 导入只允许本地测试实例，当前数据库主机为 ${host || 'unknown'}。`)
  }
  return host
}

const contentSignature = (row: Record<string, unknown>) => {
  const keys = [
    'brand', 'modelNumber', 'category', 'capacity', 'interface', 'protocol', 'temperature', 'package',
    'voltage', 'dimensions', 'dataRate', 'nandFlash', 'busWidth', 'componentConfiguration',
    'sequentialRead', 'sequentialWrite', 'randomReadIops', 'randomWriteIops', 'sustainedPerformance',
    'reliability', 'bootPartition', 'rpmb', 'emmcClass', 'pinCount', 'pageSize', 'blockSize',
    'planeConfiguration', 'eccCapability', 'eccRequirement', 'badBlockManagement', 'endurance',
    'commandCompatibility', 'lifecycle', 'historicalStatus', 'lifecycleSource', 'sourceType',
    'sourceName', 'sourceUrl', 'sourceDocumentVersion', 'sourceLocator', 'collectedAt', 'rightsStatus',
    'accessScope', 'retentionPolicy', 'notes', 'publicationStatus', 'verificationStatus', 'permittedUse',
  ]
  const normalize = (key: string, value: unknown) => {
    if (Array.isArray(value)) return [...value].map(String).sort()
    if (value == null) return ''
    const text = String(value)
    if (key === 'collectedAt') {
      const date = new Date(text)
      if (!Number.isNaN(date.getTime())) {
        return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
      }
      return text
    }
    return text
  }
  return JSON.stringify(keys.map((key) => normalize(key, row[key])))
}

async function main() {
  const args = process.argv.slice(2)
  const templateIndex = args.indexOf('--template')
  if (templateIndex >= 0) {
    const target = args[templateIndex + 1]
    if (!target) throw new Error('用法：--template <output.csv>')
    await fs.writeFile(target, competitorCsvTemplate(), 'utf8')
    console.log(JSON.stringify({mode: 'template', output: target, columns: competitorCsvTemplate().trim().split(',').length}))
    return
  }
  const commit = args.includes('--commit')
  const csvPath = args.find((arg) => !arg.startsWith('--'))
  if (!csvPath) {
    throw new Error('用法：npx tsx scripts/import-competitor-csv.ts <file.csv> [--commit]，或 --template <output.csv>')
  }
  const dbHost = assertLocalDatabase(process.env.DATABASE_URI)
  const input = await fs.readFile(csvPath, 'utf8')
  const validated = validateCompetitorCsv(input)

  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})
  const existingRes = await payload.find({collection: 'competitor-parts', depth: 0, limit: 1000, pagination: false})
  const existingByKey = new Map<string, Record<string, unknown>>()
  for (const doc of existingRes.docs) {
    if (doc.normalizedKey) existingByKey.set(String(doc.normalizedKey), doc as unknown as Record<string, unknown>)
  }

  const accepted: CsvCompetitorRecord[] = []
  const duplicate: string[] = []
  const conflict: string[] = []
  const blockedRows: {line: number; partNumber: string; issues: {field: string; message: string}[]}[] = []
  for (const row of validated.rows) {
    if (!row.record) {
      blockedRows.push({
        line: row.line,
        partNumber: row.partNumber,
        issues: row.issues.map((issue) => ({field: issue.field, message: issue.message})),
      })
      continue
    }
    const existing = existingByKey.get(row.record.normalizedKey)
    if (!existing) {
      accepted.push(row.record)
      continue
    }
    if (contentSignature(existing) === contentSignature(row.record as unknown as Record<string, unknown>)) duplicate.push(row.record.normalizedKey)
    else conflict.push(row.record.normalizedKey)
  }

  const summary = {
    mode: commit ? 'commit' : 'preview',
    file: csvPath,
    databaseHost: dbHost,
    totals: {
      rows: validated.rows.length,
      accepted: accepted.length,
      duplicate: duplicate.length,
      conflict: conflict.length,
      blocked: blockedRows.length,
      parseIssues: validated.issues.length,
    },
    headerIssues: validated.issues.filter((issue) => issue.line === 1),
    blocked: blockedRows,
    duplicate,
    conflict,
    accepted: accepted.map((record) => ({
      key: record.normalizedKey,
      modelNumber: record.modelNumber,
      brand: record.brand,
      category: record.category,
      lifecycle: record.lifecycle,
      historicalStatus: record.historicalStatus,
      publicationStatus: record.publicationStatus,
    })),
  }

  if (!commit) {
    console.log(JSON.stringify(summary, null, 2))
    console.log('\n Preview：未写入数据库。使用 --commit 仅会在本地实例创建 draft 记录，不自动发布。')
    if (validated.issues.length) process.exitCode = 1
    return
  }
  if (validated.issues.length) throw new Error(`CSV 存在校验错误，拒绝写入（${validated.issues.length} 项）。`)
  if (conflict.length) throw new Error(`存在内容冲突记录，拒绝写入：${conflict.join(', ')}`)

  const created: {id: number | string; key: string}[] = []
  for (const record of accepted) {
    const {normalizedKey: _normalizedKey, ...rest} = record
    void _normalizedKey
    const doc = await payload.create({
      collection: 'competitor-parts',
      data: {...rest, normalizedKey: record.normalizedKey, importBatchId: BATCH_ID} as never,
      overrideAccess: true,
    })
    created.push({id: doc.id, key: record.normalizedKey})
  }
  console.log(JSON.stringify({...summary, created: created.length, createdRecords: created}, null, 2))
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
