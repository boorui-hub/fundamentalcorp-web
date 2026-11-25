/* 按官方规格书回填草稿型号的参数（容量/接口/温度/封装/电压/尺寸/位宽/速率/协议）。
   只认文档里印出来的字面量：lib/datasheet-specs.ts 取不到就留空，绝不按系列惯例补数。
   不碰发布状态，也不勾「参数已确认」——那两下是人点的，脚本只打印发布就绪清单。

   默认 dry-run：
     npx tsx scripts/backfill-part-specs.ts
   只跑某几个料号：
     npx tsx scripts/backfill-part-specs.ts --only=FEMDNN032G-A3A55,FLXC4008G-30
   执行：
     npx tsx scripts/backfill-part-specs.ts --apply

   仅操作本地库：DATABASE_URI 必须指向 127.0.0.1/localhost，否则直接退出。
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {compact, extractSpecs, hasDataRow, mentionCount, missingRequiredFields, type SpecField, type SpecHit} from '../lib/datasheet-specs'

const FIELD_LABEL: Record<SpecField, string> = {
  capacity: '容量',
  interface: '接口',
  protocol: '协议',
  temperature: '工作温度',
  package: '封装',
  voltage: '工作电压',
  dimensions: '尺寸',
  dataRate: '速率',
  bitWidth: '位宽',
}
const WRITE_FIELDS: SpecField[] = ['capacity', 'interface', 'protocol', 'temperature', 'package', 'voltage', 'dimensions', 'dataRate', 'bitWidth']

function assertLocalDatabase(): void {
  const uri = process.env.DATABASE_URI ?? ''
  if (!/127\.0\.0\.1|localhost/.test(uri)) throw new Error('本脚本只允许操作本地测试库（DATABASE_URI 未指向 127.0.0.1/localhost）。')
}

/* pdftotext 输出的 ° 是单字节 0xB0，必须按 latin1 解，否则温度一律匹配不上。 */
function pdfText(pdfPath: string): string {
  try {
    return execFileSync('pdftotext', ['-layout', pdfPath, '-'], {maxBuffer: 64 * 1024 * 1024}).toString('latin1').replace(/\r/g, '')
  } catch {
    return ''
  }
}

function allPdfs(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return allPdfs(full)
    return entry.name.toLowerCase().endsWith('.pdf') ? [full] : []
  })
}

function sha256(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12)
}

type Doc = {file: string; text: string; codes: string[]; bodyCodes: number}

/* 文档承载关系：文件名 + 正文反复印这个码（单颗料规格书的页眉/订货表）→ 这份文档就是它的；
   否则退一步，要求在选型表里真的排成一行数据。LCSC 有过一次把整本产品目录当成 C18199807 的
   规格书发出来，只认文件名的话参数会安到别的型号头上。
   排序按「越具体越优先」：文件名带这个码的文档排前，其次比正文里印了多少个别的料号——
   单颗料规格书只印一两个码，产品目录印几百个，拿目录去覆盖规格书等于自降证据等级。 */
function pickDocument(code: string, docs: Doc[]): Doc | null {
  const target = compact(code)
  const named = docs.filter((doc) => doc.codes.map(compact).includes(target) && mentionCount(doc.text, code) >= 2)
  const pool = named.length ? named : docs.filter((doc) => hasDataRow(doc.text, code))
  return pool.sort((a, b) => Number(!a.codes.length) - Number(!b.codes.length) || a.bodyCodes - b.bodyCodes || a.codes.length - b.codes.length)[0] ?? null
}

async function main(): Promise<void> {
  assertLocalDatabase()
  const apply = process.argv.includes('--apply')
  const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length).split(',').map((value) => value.trim().toUpperCase()).filter(Boolean)

  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const docs: Doc[] = allPdfs(path.resolve(process.cwd(), 'datasheets')).map((file) => {
    const text = pdfText(file)
    const codes = path
      .basename(file, '.pdf')
      .split(/__|-Rev|_/)
      .map((part) => part.trim())
      .filter((part) => /^[A-Z][A-Z0-9]{5,}-[A-Z0-9]{2,}$/i.test(part))
    return {file, text, codes, bodyCodes: new Set(text.match(/[A-Z0-9]{7,}-[A-Z0-9]{2,}/g) ?? []).size}
  })
  console.log(`本地规格书 ${docs.length} 份，正文文本已抽取（latin1 解码）`)

  const products = await payload.find({collection: 'products', limit: 300, depth: 0, where: {publicationStatus: {equals: 'draft'}}})
  const models = products.docs.filter((doc) => typeof doc.modelNumber === 'string' && doc.modelNumber.trim() && doc.recordType !== 'overview')
  const targets = only?.length ? models.filter((doc) => only.includes(compact(doc.modelNumber ?? ''))) : models

  const report: Array<Record<string, unknown>> = []
  let ready = 0
  let filled = 0
  let noDoc = 0

  for (const product of targets) {
    const code = (product.modelNumber ?? '').trim().toUpperCase()
    const doc = pickDocument(code, docs)
    if (!doc) {
      noDoc++
      console.log(`\n${code}  ✗ 本地没有能取到参数的规格书`)
      report.push({code, productId: product.id, file: null, fields: {}, missing: ['capacity', 'interface', 'temperature', 'package']})
      continue
    }
    const hit = extractSpecs(doc.text, code)
    const missing = missingRequiredFields(hit)
    const data: Record<string, string> = {}
    const kept: SpecField[] = []
    for (const field of WRITE_FIELDS) {
      const value = (hit as Partial<Record<SpecField, SpecHit>>)[field]?.value
      if (!value) continue
      const current = (product as unknown as Record<string, unknown>)[field]
      // 库里已有值说明人工填过，脚本一律不覆盖。
      if (typeof current === 'string' && current.trim()) {
        kept.push(field)
        continue
      }
      data[field] = value
    }
    if (missing.length === 0) ready++
    filled += Object.keys(data).length
    console.log(`\n${code}  ← ${path.relative(process.cwd(), doc.file)} (${sha256(doc.file)})`)
    for (const field of WRITE_FIELDS) {
      const entry = (hit as Partial<Record<SpecField, SpecHit>>)[field]
      if (!entry) continue
      console.log(`   ${FIELD_LABEL[field].padEnd(5)} ${entry.value.padEnd(34)} ← ${entry.line.slice(0, 92)}${kept.includes(field) ? '（库内已有人工值，保留）' : ''}`)
    }
    if (missing.length) console.log(`   仍缺：${missing.map((field) => FIELD_LABEL[field]).join('、')}（文档没印出来或一次印了两种值，不猜）`)
    if (apply && Object.keys(data).length) {
      await payload.update({collection: 'products', id: product.id, data})
    }
    report.push({code, productId: product.id, file: path.relative(process.cwd(), doc.file), sha256: sha256(doc.file), fields: data, missing})
  }

  fs.writeFileSync(path.resolve(process.cwd(), 'scratch/spec-backfill-report.json'), JSON.stringify(report, null, 1), 'utf8')
  console.log(`\n目标 ${targets.length} 个料号；本次可写入 ${filled} 个字段；四项必填齐全 ${ready} 个；本地无规格书 ${noDoc} 个`)
  console.log(apply ? '已写入 products（未改发布状态、未勾参数已确认）。' : 'dry-run：加 --apply 才写库。溯源清单：scratch/spec-backfill-report.json')
  await payload.destroy()
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
