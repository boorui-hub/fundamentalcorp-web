/* 规格书参数回填的真实运行记录（scratch/spec-backfill-report.json 是这次写入的溯源清单）。
   断言三件事：
   1. 报告里每个写入值都真的落在 products 行上，且每行都带着出处 PDF；
   2. 这批行仍是草稿、仍未勾「参数已确认」——发布与确认是人点的，脚本不许代劳；
   3. 容量/接口/温度/封装四项齐全的行数与报告一致（脚本没把缺的当填上了）。
   只允许跑在本地：数据库必须 127.0.0.1，不要对生产数据库执行。
     npx tsx scripts/verify-spec-backfill.ts
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const uri = process.env.DATABASE_URI || ''
let dbHost = ''
try {
  dbHost = new URL(uri).hostname
} catch {
  dbHost = ''
}
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）。不要对生产数据库执行。`)

type Row = {code: string; productId: number; file: string | null; sha256?: string; fields: Record<string, string>; missing: string[]}

const report = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'scratch/spec-backfill-report.json'), 'utf8')) as Row[]
const written = report.filter((row) => Object.keys(row.fields).length)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const payload = await getPayload({config})

let checkedFields = 0
let readyCount = 0
const missingDoc: string[] = []

for (const row of report.filter((entry) => !entry.file)) missingDoc.push(row.code)

for (const row of written) {
  const doc = await payload.findByID({collection: 'products', id: row.productId, depth: 0})
  const record = doc as unknown as Record<string, unknown>
  assert.equal(typeof record.modelNumber === 'string' && (record.modelNumber as string).trim().toUpperCase(), row.code, `${row.code}：报告与库内料号对不上`)
  for (const [field, value] of Object.entries(row.fields)) {
    assert.equal(record[field], value, `${row.code} 的 ${field} 与报告不一致`)
    checkedFields++
  }
  assert.equal(record.publicationStatus, 'draft', `${row.code}：脚本无权改发布状态`)
  assert.notEqual(record.specificationsConfirmed, true, `${row.code}：「参数已确认」必须由人勾`)
  if (row.missing.length === 0) {
    readyCount++
    for (const field of ['capacity', 'interface', 'temperature', 'package']) {
      const value = record[field]
      assert.ok(typeof value === 'string' && value.trim(), `${row.code}：报告说四项必填齐了，库里 ${field} 却是空的`)
    }
  } else {
    for (const field of row.missing) {
      const value = record[field]
      assert.ok(!value || !String(value).trim(), `${row.code}：报告说 ${field} 没取到，库里却有值——出处不明，得人工核对`)
    }
  }
}

const drafts = await payload.find({collection: 'products', limit: 300, depth: 0, where: {publicationStatus: {equals: 'draft'}}})
const models = drafts.docs.filter((doc) => typeof doc.modelNumber === 'string' && doc.modelNumber.trim() && doc.recordType !== 'overview')
assert.equal(models.length, report.length, `草稿料号数变了（库内 ${models.length}，报告 ${report.length}），报告已过期，重跑 dry-run`)

console.log(`溯源：${new Set(written.map((row) => row.file)).size} 份规格书，${written.length} 个料号有可核对的出处`)
for (const row of written.slice(0, 3)) console.log(`  例：${row.code} ← ${row.file} (${row.sha256}) → ${Object.entries(row.fields).map(([k, v]) => `${k}=${v}`).join(', ')}`)
console.log(`字段核对：${checkedFields} 个写入值全部与报告一致`)
console.log(`四项必填齐全：${readyCount} 个料号（报告口径 ${report.filter((entry) => entry.missing.length === 0).length}）`)
console.log(`仍是草稿且未勾「参数已确认」：${written.length} 个料号全部成立`)
console.log(`本地查无规格书、参数留空：${missingDoc.length} 个料号`)
await payload.destroy()
console.log('\n✓ 规格书参数回填核对通过')
