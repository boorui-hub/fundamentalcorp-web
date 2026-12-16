/* Storage Cross-Reference V1：官方公开资料竞品种子工作簿导入。
   仅允许本地测试实例；默认 dry-run；所有记录固定 draft + unverified + rightsStatus=pending，
   不自动发布、不伪造 Owner 核对/发布字段、不抓取外部站点。
   运行：
     npx tsx scripts/import-competitor-workbook.ts <seed.xlsx>
   本地替换旧种子草稿批次并写入：
     npx tsx scripts/import-competitor-workbook.ts <seed.xlsx> --apply --replace-previous-seed */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {
  COMPETITOR_BRANDS,
  normalizeCompetitorKey,
} from '../lib/cross-reference-search'

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])
const OLD_BATCH_ID = 'cross-reference-v1-2026-12-16'
const BATCH_ID = 'cross-reference-workbook-2026-12-16'

function assertLocalDatabase(uri: string | undefined): string {
  if (!uri) throw new Error('缺少 DATABASE_URI，拒绝连接数据库。')
  let host = ''
  try {
    host = new URL(uri).hostname.toLowerCase()
  } catch {
    throw new Error('DATABASE_URI 格式无法解析，拒绝执行。')
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(`导入脚本只允许本地测试实例，当前数据库主机为 ${host || 'unknown'}。`)
  }
  return host
}

type Row = Record<string, unknown>
const clean = (value: unknown): string | null => {
  if (value == null) return null
  const text = String(value).trim()
  return text ? text : null
}

function loadWorkbookSheets(workbookPath: string): Record<string, Row[]> {
  const extractor = path.resolve(process.cwd(), 'scripts/extract-seed-workbook.py')
  const output = execFileSync(process.env.PYTHON || 'python', [extractor, workbookPath], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  return JSON.parse(output) as Record<string, Row[]>
}

const SOURCE_TYPE_MAP: Record<string, string> = {
  official_part_detail: 'manufacturer_product_page',
  official_part_detail_and_datasheet_listing: 'manufacturer_product_page',
  official_product_catalogue_pdf: 'manufacturer_datasheet',
  official_historical_catalogue_pdf: 'manufacturer_datasheet',
  official_product_series_page: 'manufacturer_product_page',
  official_datasheet_pdf: 'manufacturer_datasheet',
  official_product_page: 'manufacturer_product_page',
  authorized_distributor_export: 'authorized_distributor_export',
  authorized_api: 'authorized_api',
  customer_authorized: 'customer_authorized',
  internal_test: 'internal_test',
  other_approved: 'other_approved',
}

const LIFECYCLE_MAP: Record<string, string> = {
  production: 'active',
  active: 'active',
  nrnd: 'nrnd',
  end_of_life: 'eol',
  eol: 'eol',
  discontinued: 'discontinued',
  contact_sales: 'unknown',
  unknown_current: 'unknown',
  unknown: 'unknown',
}

const ACCEPTED_PARAMETER_KEYS = new Set([
  'capacity', 'protocol_version', 'interface_mode', 'nand_technology', 'component_configuration',
  'vcc_v', 'vccq_v', 'io_voltage_raw', 'operating_temp_min_c', 'operating_temp_max_c',
  'operating_temp_raw', 'package_type', 'package_size_mm', 'pin_count', 'emmc_class',
  'seq_read_MBps', 'seq_write_MBps', 'random_read_iops', 'random_write_iops',
  'lifecycle_status', 'lifecycle_source_raw', 'historical_status_snapshot',
])

const toIsoDate = (value: unknown): string | null => {
  const text = clean(value)
  if (!text) return null
  const match = text.match(/\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : null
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
  const apply = args.includes('--apply')
  const replacePreviousSeed = args.includes('--replace-previous-seed')
  const workbookPath = args.find((arg) => !arg.startsWith('--'))
  if (!workbookPath) {
    throw new Error('用法：npx tsx scripts/import-competitor-workbook.ts <seed.xlsx> [--apply] [--replace-previous-seed]')
  }
  const dbHost = assertLocalDatabase(process.env.DATABASE_URI)

  const sheets = loadWorkbookSheets(path.resolve(workbookPath))
  const requireSheet = (name: string): Row[] => {
    const rows = sheets[name]
    if (!rows) throw new Error(`工作簿缺少 sheet：${name}`)
    return rows
  }
  const [partRows, parameterRows, evidenceRows, fieldEvidenceRows, seriesRows, coverageRows] = [
    requireSheet('Parts'),
    requireSheet('Part Parameters'),
    requireSheet('Evidence Sources'),
    requireSheet('Field Evidence'),
    requireSheet('Series Profiles'),
    requireSheet('Coverage'),
  ]

  const evidenceById = new Map<string, Row>()
  for (const row of evidenceRows) {
    const id = clean(row.source_id)
    if (id) evidenceById.set(id, row)
  }

  const parametersByPart = new Map<string, Row[]>()
  for (const row of parameterRows) {
    const partId = clean(row.part_id)
    if (!partId) continue
    const rows = parametersByPart.get(partId) ?? []
    rows.push(row)
    parametersByPart.set(partId, rows)
  }
  const evidenceKeys = new Set<string>()
  for (const row of fieldEvidenceRows) {
    const partId = clean(row.part_id)
    const key = clean(row.parameter_key)
    if (partId && key) evidenceKeys.add(`${partId}:${key}`)
  }

  const accepted: Row[] = []
  const blocked: {partId: string | null; modelNumber: string | null; problems: string[]}[] = []
  const warnings: string[] = []
  const seenKeys = new Map<string, string>()

  for (const part of partRows) {
    const problems: string[] = []
    const partId = clean(part.part_id)
    const brandRaw = clean(part.brand) ?? clean(part.manufacturer)
    const modelNumber = clean(part.part_number)
    const categoryRaw = clean(part.category)
    const category = categoryRaw === 'SPI_NAND' ? 'SPI NAND' : categoryRaw
    const sourceId = clean(part.source_id)
    const evidence = sourceId ? evidenceById.get(sourceId) : undefined
    const sourceUrl = clean(part.source_url) ?? clean(evidence?.source_url)
    const collectedAt = toIsoDate(part.source_checked_at) ?? toIsoDate(evidence?.checked_at)
    const documentVersion = clean(part.source_document_date) ?? clean(evidence?.document_date_or_revision)

    if (!partId) problems.push('part_id 不能为空')
    if (!brandRaw || !(COMPETITOR_BRANDS as readonly string[]).includes(brandRaw)) problems.push(`brand 不在批准品牌列表：${brandRaw ?? ''}`)
    if (!modelNumber) problems.push('part_number 不能为空')
    if (!category || !['eMMC', 'SPI NAND', 'UFS'].includes(category)) problems.push(`category 无效：${categoryRaw ?? ''}`)
    if (category === 'UFS') problems.push('UFS 仅内部测试，不得进入公开种子批次')
    if (!sourceId || !evidence) problems.push(`缺少 Evidence Sources 绑定：${sourceId ?? ''}`)
    if (!sourceUrl || !/^https?:\/\//i.test(sourceUrl)) problems.push('source_url 必须是 http(s) 链接')
    if (!documentVersion) problems.push('source_document_date 不能为空')
    if (!collectedAt) problems.push('source_checked_at 不是有效日期')
    if (evidence) {
      const evBrand = clean(evidence.brand)
      if (evBrand && evBrand !== brandRaw) problems.push(`来源品牌 ${evBrand} 与料号品牌 ${brandRaw ?? ''} 不一致`)
      const permission = clean(evidence.permission_status) ?? ''
      if (!permission) problems.push('来源权限状态不能为空')
      if (/restricted|prohibited|forbidden/i.test(permission)) problems.push(`来源权限不允许入库：${permission}`)
      if (!SOURCE_TYPE_MAP[clean(evidence.source_type) ?? '']) problems.push(`未知来源类型：${clean(evidence.source_type) ?? ''}`)
    }

    const params = partId ? parametersByPart.get(partId) ?? [] : []
    if (!params.length) problems.push('缺少 Part Parameters 参数记录')
    for (const param of params) {
      const key = clean(param.parameter_key) ?? ''
      if (!ACCEPTED_PARAMETER_KEYS.has(key)) problems.push(`未知参数键：${key}`)
      if (partId && !evidenceKeys.has(`${partId}:${key}`)) problems.push(`缺少字段证据绑定：${key}`)
      if (clean(param.value_status) && clean(param.value_status) !== 'known') problems.push(`参数 ${key} 值状态不是 known`)
    }

    const lifecycleRaw = clean(part.lifecycle_status) ?? ''
    const lifecycle = LIFECYCLE_MAP[lifecycleRaw]
    if (!lifecycle) problems.push(`未知生命周期：${lifecycleRaw}`)
    const sourceType = SOURCE_TYPE_MAP[clean(evidence?.source_type) ?? ''] ?? 'other_approved'
    const historicalStatus =
      clean(evidence?.source_type) === 'official_historical_catalogue_pdf'
        ? 'historical'
        : clean(evidence?.source_type) === 'official_product_catalogue_pdf'
          ? 'verify_lifecycle'
          : 'current'

    const key = brandRaw && modelNumber ? normalizeCompetitorKey(brandRaw, modelNumber) : null
    if (!key) problems.push('无法生成 normalizedKey')

    if (problems.length) {
      blocked.push({partId, modelNumber, problems})
      continue
    }

    const capacityValue = clean(part.capacity_value)
    const capacityUnit = clean(part.capacity_unit)
    const capacity = capacityValue && capacityUnit ? `${capacityValue} ${capacityUnit}` : null
    const vcc = clean(part.vcc_v)
    const vccq = clean(part.vccq_v)
    const voltage =
      clean(part.io_voltage_raw) ??
      (vcc || vccq ? `${vcc ? `VCC ${vcc} V` : ''}${vcc && vccq ? '; ' : ''}${vccq ? `VCCQ ${vccq} V` : ''}` : null)
    const notes = [
      clean(part.notes),
      `workbook_part_id=${partId}`,
      `source_id=${sourceId}`,
      `permission_status=${clean(evidence?.permission_status)}`,
      `verification_status=${clean(part.verification_status)}`,
      `record_status=${clean(part.record_status)}`,
      clean(part.lifecycle_source_raw) ? `lifecycle_source_raw=${clean(part.lifecycle_source_raw)}` : null,
    ].filter(Boolean).join(' | ')

    const record: Row = {
      publicationStatus: 'draft',
      brand: brandRaw,
      modelNumber,
      normalizedKey: key,
      category,
      capacity,
      interface: clean(part.interface_mode),
      protocol: clean(part.protocol_version),
      temperature: clean(part.operating_temp_raw),
      package: clean(part.package_type),
      voltage,
      dimensions: clean(part.package_size_mm),
      dataRate: null,
      nandFlash: clean(part.nand_technology),
      busWidth: null,
      componentConfiguration: clean(part.component_configuration),
      sequentialRead: clean(part.seq_read_MBps),
      sequentialWrite: clean(part.seq_write_MBps),
      randomReadIops: clean(part.random_read_iops),
      randomWriteIops: clean(part.random_write_iops),
      sustainedPerformance: null,
      reliability: null,
      bootPartition: null,
      rpmb: null,
      emmcClass: clean(part.emmc_class),
      pinCount: clean(part.pin_count),
      pageSize: null,
      blockSize: null,
      planeConfiguration: null,
      eccCapability: null,
      eccRequirement: null,
      badBlockManagement: null,
      endurance: null,
      commandCompatibility: null,
      lifecycle,
      historicalStatus,
      lifecycleSource: clean(part.lifecycle_source_raw),
      sourceType,
      sourceName: clean(evidence?.source_title) ?? sourceId,
      sourceUrl,
      sourceDocumentVersion: documentVersion,
      sourceLocator: clean(part.source_locator) ?? clean(evidence?.source_locator),
      collectedAt,
      verificationStatus: 'unverified',
      rightsStatus: 'pending',
      permittedUse: ['storage'],
      accessScope: `Public reference only; reuse rights not confirmed; source_id=${sourceId}`,
      retentionPolicy: 'Review annually; remove if source terms change',
      importBatchId: BATCH_ID,
      notes,
    }

    const signature = contentSignature(record)
    const previous = seenKeys.get(key!)
    if (previous) {
      if (previous === signature) warnings.push(`工作簿内重复记录：${key}`)
      else problems.push('工作簿内同一 normalizedKey 内容冲突')
      if (problems.length) {
        blocked.push({partId, modelNumber, problems})
      }
      continue
    }
    seenKeys.set(key!, signature)
    accepted.push(record)
  }

  // 系列级资料不得复制到具体 MPN，也不作为竞品料号入库；只报告数量与约束。
  const seriesSkipped = seriesRows.map((row) => clean(row.profile_id) ?? 'unknown')
  for (const row of seriesRows) {
    const type = clean(row.record_type) ?? ''
    if (type !== 'series_profile_not_mpn') warnings.push(`Series Profiles 存在非系列标记：${clean(row.profile_id)} (${type})`)
  }

  // Coverage 表与实际工作簿记录核对。
  const coverageActual = new Map<string, number>()
  for (const row of partRows) {
    const brand = clean(row.manufacturer) ?? clean(row.brand) ?? ''
    const category = clean(row.category) === 'SPI_NAND' ? 'SPI NAND' : clean(row.category) ?? ''
    const key = `${brand}:${category}`
    coverageActual.set(key, (coverageActual.get(key) ?? 0) + 1)
  }
  for (const row of coverageRows) {
    const brand = clean(row.brand) ?? ''
    const category = clean(row.category) ?? ''
    const expected = Number(row.exact_mpn_records ?? NaN)
    const actual = coverageActual.get(`${brand}:${category}`) ?? 0
    if (!Number.isNaN(expected) && expected !== actual) {
      warnings.push(`Coverage 数量不一致：${brand}/${category} 表内=${expected} 实际=${actual}`)
    }
  }

  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const existingRes = await payload.find({collection: 'competitor-parts', depth: 0, limit: 1000, pagination: false})
  const allExisting = existingRes.docs as unknown as Record<string, unknown>[]
  const previousBatch = allExisting.filter((doc) => doc.importBatchId === OLD_BATCH_ID)
  const currentBatchByKey = new Map<string, Record<string, unknown>>()
  for (const doc of allExisting) {
    if (doc.importBatchId === BATCH_ID && typeof doc.normalizedKey === 'string') currentBatchByKey.set(doc.normalizedKey, doc)
  }

  let replaceCandidateIds: (number | string)[] = []
  const replaceProblems: string[] = []
  if (previousBatch.length) {
    const unsafe = previousBatch.filter(
      (doc) => doc.publicationStatus !== 'draft' || doc.verificationStatus !== 'unverified' || doc.rightsStatus !== 'pending'
    )
    if (unsafe.length) replaceProblems.push(`旧种子批次存在非草稿/未核对/非 pending 记录 ${unsafe.length} 条，拒绝替换`)
    const previousIds = previousBatch.map((doc) => doc.id).filter((id): id is number | string => id != null)
    if (previousIds.length) {
      const refs = await payload.find({
        collection: 'cross-reference-candidates',
        depth: 0,
        limit: 1,
        pagination: false,
        where: {competitorPart: {in: previousIds}},
      })
      if (refs.totalDocs > 0) replaceProblems.push('旧种子批次已被候选关系引用，拒绝删除')
    }
    if (!replaceProblems.length) replaceCandidateIds = previousIds
  }

  const duplicate: string[] = []
  const conflict: string[] = []
  const toCreate: Row[] = []
  for (const record of accepted) {
    const key = String(record.normalizedKey)
    const existing = currentBatchByKey.get(key)
    if (!existing) {
      toCreate.push(record)
      continue
    }
    if (contentSignature(existing) === contentSignature(record)) duplicate.push(key)
    else conflict.push(key)
  }

  const summary = {
    mode: apply ? 'apply' : 'dry-run',
    workbook: workbookPath,
    databaseHost: dbHost,
    batchId: BATCH_ID,
    totals: {
      partRows: partRows.length,
      parameterRows: parameterRows.length,
      fieldEvidenceRows: fieldEvidenceRows.length,
      evidenceSources: evidenceRows.length,
      accepted: accepted.length,
      duplicates: duplicate.length,
      conflicts: conflict.length,
      blocked: blocked.length,
      seriesProfilesSkipped: seriesSkipped.length,
    },
    accepted: accepted.map((row) => ({
      key: row.normalizedKey,
      modelNumber: row.modelNumber,
      brand: row.brand,
      category: row.category,
      lifecycle: row.lifecycle,
      historicalStatus: row.historicalStatus,
      publicationStatus: row.publicationStatus,
      verificationStatus: row.verificationStatus,
      rightsStatus: row.rightsStatus,
    })),
    duplicate,
    conflict,
    blocked,
    warnings,
    skippedSeriesProfiles: seriesSkipped,
    previousSeedBatch: {
      count: previousBatch.length,
      wouldReplace: replaceCandidateIds.length,
      problems: replaceProblems,
    },
  }

  if (!apply) {
    console.log(JSON.stringify(summary, null, 2))
    console.log('\n Dry-run：未写入数据库。使用 --apply 仅会在本地实例创建 draft + unverified 记录；替换旧草稿批次需同时传入 --replace-previous-seed。')
    return
  }

  if (replaceProblems.length) throw new Error(`不能替换旧种子批次：${replaceProblems.join('；')}`)
  if (previousBatch.length && !replacePreviousSeed) {
    throw new Error(`发现旧种子草稿批次 ${previousBatch.length} 条；如确认替换请传入 --replace-previous-seed。`)
  }
  if (conflict.length) throw new Error(`当前批次已存在内容冲突记录：${conflict.join(', ')}`)

  for (const id of replaceCandidateIds) {
    await payload.delete({collection: 'competitor-parts', id, overrideAccess: true})
  }

  const created: {id: number | string; key: string | null}[] = []
  for (const record of toCreate) {
    const {normalizedKey: _normalizedKey, ...data} = record
    void _normalizedKey
    const doc = await payload.create({collection: 'competitor-parts', data: data as never, overrideAccess: true})
    created.push({id: doc.id, key: doc.normalizedKey ?? null})
  }
  console.log(JSON.stringify({...summary, replacedPreviousSeed: replaceCandidateIds.length, created: created.length, createdRecords: created}, null, 2))
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
