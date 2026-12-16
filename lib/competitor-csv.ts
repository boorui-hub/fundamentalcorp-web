/* Storage Cross-Reference V1：竞品料号 CSV 模板、解析与校验（纯函数，可单测）。
   导入只生成 draft 记录；不自动发布，不允许公式注入前缀，错误定位到行号与字段。 */

import {
  COMPETITOR_BRANDS,
  normalizeCompetitorKey,
} from './cross-reference-search'

export const COMPETITOR_CSV_COLUMNS = [
  'manufacturer', 'part_number', 'category', 'capacity', 'interface', 'protocol', 'temperature',
  'package', 'voltage', 'dimensions', 'data_rate', 'nand_flash', 'bus_width',
  'component_configuration', 'sequential_read', 'sequential_write', 'random_read_iops',
  'random_write_iops', 'sustained_performance', 'reliability', 'boot_partition', 'rpmb',
  'emmc_class', 'pin_count', 'page_size', 'block_size', 'plane_configuration', 'ecc_capability',
  'ecc_requirement', 'bad_block_management', 'endurance', 'command_compatibility',
  'lifecycle_status', 'historical_status', 'lifecycle_source', 'source_type', 'source_name',
  'datasheet_url', 'datasheet_version', 'source_locator', 'source_checked_at', 'rights_status',
  'permitted_use', 'access_scope', 'retention_policy', 'evidence_status', 'notes',
] as const

export const REQUIRED_CSV_COLUMNS = [
  'manufacturer', 'part_number', 'category', 'lifecycle_status', 'historical_status',
  'source_type', 'source_name', 'datasheet_url', 'datasheet_version', 'source_checked_at',
  'access_scope', 'retention_policy',
] as const

export type CsvIssue = {
  line: number
  field: string
  message: string
}

export type CsvCompetitorRecord = {
  brand: string
  modelNumber: string
  normalizedKey: string
  category: string
  capacity: string | null
  interface: string | null
  protocol: string | null
  temperature: string | null
  package: string | null
  voltage: string | null
  dimensions: string | null
  dataRate: string | null
  nandFlash: string | null
  busWidth: string | null
  componentConfiguration: string | null
  sequentialRead: string | null
  sequentialWrite: string | null
  randomReadIops: string | null
  randomWriteIops: string | null
  sustainedPerformance: string | null
  reliability: string | null
  bootPartition: string | null
  rpmb: string | null
  emmcClass: string | null
  pinCount: string | null
  pageSize: string | null
  blockSize: string | null
  planeConfiguration: string | null
  eccCapability: string | null
  eccRequirement: string | null
  badBlockManagement: string | null
  endurance: string | null
  commandCompatibility: string | null
  lifecycle: string
  historicalStatus: string
  lifecycleSource: string | null
  sourceType: string
  sourceName: string
  sourceUrl: string
  sourceDocumentVersion: string
  sourceLocator: string | null
  collectedAt: string
  verificationStatus: string
  rightsStatus: string
  permittedUse: string[]
  accessScope: string
  retentionPolicy: string
  publicationStatus: 'draft'
  notes: string | null
}

const SOURCE_TYPES: Record<string, string> = {
  manufacturer_datasheet: 'manufacturer_datasheet',
  manufacturer_product_page: 'manufacturer_product_page',
  authorized_distributor_export: 'authorized_distributor_export',
  authorized_api: 'authorized_api',
  customer_authorized: 'customer_authorized',
  internal_test: 'internal_test',
  other_approved: 'other_approved',
  official_part_detail: 'manufacturer_product_page',
  official_part_detail_and_datasheet_listing: 'manufacturer_product_page',
  official_product_catalogue_pdf: 'manufacturer_datasheet',
  official_historical_catalogue_pdf: 'manufacturer_datasheet',
  official_product_series_page: 'manufacturer_product_page',
  official_datasheet_pdf: 'manufacturer_datasheet',
  official_product_page: 'manufacturer_product_page',
}

const LIFECYCLE_VALUES: Record<string, string> = {
  active: 'active',
  production: 'active',
  nrnd: 'nrnd',
  eol: 'eol',
  end_of_life: 'eol',
  discontinued: 'discontinued',
  contact_sales: 'unknown',
  unknown: 'unknown',
  unknown_current: 'unknown',
}

const HISTORICAL_VALUES = new Set(['current', 'historical', 'verify_lifecycle', 'unknown'])
const VERIFICATION_VALUES: Record<string, string> = {
  unverified: 'unverified',
  pending: 'unverified',
  pending_owner_review: 'unverified',
  source_checked: 'source_checked',
  rejected: 'rejected',
}
const RIGHTS_VALUES = new Set(['pending', 'approved', 'restricted'])
const PERMITTED_USES = new Set(['storage', 'internal_display', 'public_display'])
const CATEGORY_VALUES: Record<string, string> = {
  eMMC: 'eMMC',
  'SPI NAND': 'SPI NAND',
  SPI_NAND: 'SPI NAND',
  UFS: 'UFS',
}

export function competitorCsvTemplate(): string {
  return `${COMPETITOR_CSV_COLUMNS.join(',')}\n`
}

export function escapeCsvCell(value: unknown): string {
  const text = value == null ? '' : String(value)
  if (/^[=+@\t\r]/.test(text)) return `'${text}`
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

function parseCsvMatrix(text: string): {matrix: {line: number; cells: string[]}[]; issues: CsvIssue[]} {
  const source = text.replace(/^\uFEFF/, '')
  const matrix: {line: number; cells: string[]}[] = []
  const issues: CsvIssue[] = []
  let cells: string[] = []
  let cell = ''
  let inQuotes = false
  let line = 1
  let recordLine = 1
  let quoteStartLine = 1
  let i = 0
  while (i < source.length) {
    const char = source[i]!
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"'
          i += 2
          continue
        }
        inQuotes = false
        i++
        continue
      }
      if (char === '\n') line++
      cell += char
      i++
      continue
    }
    if (char === '"' && cell === '') {
      inQuotes = true
      quoteStartLine = line
      i++
      continue
    }
    if (char === ',') {
      cells.push(cell)
      cell = ''
      i++
      continue
    }
    if (char === '\r' || char === '\n') {
      if (char === '\r' && source[i + 1] === '\n') i++
      cells.push(cell)
      if (cells.some((value) => value.trim() !== '')) matrix.push({line: recordLine, cells})
      cells = []
      cell = ''
      line++
      recordLine = line
      i++
      continue
    }
    cell += char
    i++
  }
  if (inQuotes) {
    issues.push({line: quoteStartLine, field: 'row', message: '引号未闭合'})
  }
  cells.push(cell)
  if (cells.some((value) => value.trim() !== '')) matrix.push({line: recordLine, cells})
  return {matrix, issues}
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const nullable = (value: unknown): string | null => text(value) || null

export type ParsedCsvRow = {
  line: number
  cells: Record<string, string>
}

export function parseCompetitorCsv(textInput: string): {rows: ParsedCsvRow[]; issues: CsvIssue[]} {
  const {matrix, issues} = parseCsvMatrix(textInput)
  if (!matrix.length) {
    return {rows: [], issues: [...issues, {line: 1, field: 'header', message: 'CSV 为空或缺少表头'}]}
  }
  const headerRow = matrix[0]!
  const headers = headerRow.cells.map((value) => value.trim().toLowerCase())
  const seenHeaders = new Set<string>()
  for (const header of headers) {
    if (!header) continue
    if (seenHeaders.has(header)) issues.push({line: headerRow.line, field: header, message: '表头列重复'})
    seenHeaders.add(header)
  }
  for (const required of REQUIRED_CSV_COLUMNS) {
    if (!headers.includes(required)) issues.push({line: headerRow.line, field: required, message: '缺少必需列'})
  }
  const rows: ParsedCsvRow[] = []
  for (const row of matrix.slice(1)) {
    if (row.cells.length !== headers.length) {
      issues.push({
        line: row.line,
        field: 'row',
        message: `列数不匹配：期望 ${headers.length} 列，实际 ${row.cells.length} 列`,
      })
      continue
    }
    const cells: Record<string, string> = {}
    headers.forEach((header, index) => {
      if (header) cells[header] = row.cells[index] ?? ''
    })
    rows.push({line: row.line, cells})
  }
  return {rows, issues}
}

const FORMULA_PREFIX = /^[=+@\t\r]/

export function mapCompetitorCsvRow(cells: Record<string, string>, line: number): {record: CsvCompetitorRecord | null; issues: CsvIssue[]} {
  const issues: CsvIssue[] = []
  const add = (field: string, message: string) => issues.push({line, field, message})
  for (const key of Object.keys(cells)) {
    if (FORMULA_PREFIX.test(cells[key] ?? '')) add(key, '疑似公式注入前缀，拒绝导入')
  }
  const brand = text(cells.manufacturer)
  const modelNumber = text(cells.part_number)
  const category = CATEGORY_VALUES[text(cells.category)] ?? ''
  const sourceType = SOURCE_TYPES[text(cells.source_type)] ?? ''
  const sourceUrl = text(cells.datasheet_url)
  const sourceDocumentVersion = text(cells.datasheet_version)
  const collectedAtRaw = text(cells.source_checked_at)
  const lifecycle = LIFECYCLE_VALUES[text(cells.lifecycle_status)] ?? ''
  const historicalStatus = text(cells.historical_status)
  const accessScope = text(cells.access_scope)
  const retentionPolicy = text(cells.retention_policy)
  const verificationStatus = VERIFICATION_VALUES[text(cells.evidence_status) || 'unverified'] ?? ''
  const rightsStatus = text(cells.rights_status) || 'pending'
  const permittedUse = (text(cells.permitted_use) || 'storage')
    .split(/[;|]/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (!brand || !(COMPETITOR_BRANDS as readonly string[]).includes(brand)) add('manufacturer', '品牌必须为 Micron / Samsung / SK hynix')
  if (!modelNumber) add('part_number', '料号不能为空')
  if (!category) add('category', '品类必须为 eMMC / SPI NAND / UFS')
  if (!sourceType) add('source_type', '来源类型不在允许枚举内')
  if (!text(cells.source_name)) add('source_name', '来源名称不能为空')
  if (!sourceUrl || !/^https?:\/\//i.test(sourceUrl)) add('datasheet_url', '来源链接必须是 http(s) 链接')
  if (!sourceDocumentVersion) add('datasheet_version', '来源文档版本不能为空')
  const collectedDate = collectedAtRaw.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? ''
  if (!collectedDate || Number.isNaN(new Date(collectedDate).getTime())) add('source_checked_at', '日期格式应为 YYYY-MM-DD')
  if (!lifecycle) add('lifecycle_status', '生命周期不在允许枚举内')
  if (!HISTORICAL_VALUES.has(historicalStatus)) add('historical_status', '资料状态必须为 current / historical / verify_lifecycle / unknown')
  if (!verificationStatus) add('evidence_status', '证据状态不在允许枚举内')
  if (!RIGHTS_VALUES.has(rightsStatus)) add('rights_status', '授权状态必须为 pending / approved / restricted')
  if (!permittedUse.length || permittedUse.some((use) => !PERMITTED_USES.has(use))) add('permitted_use', '允许用途必须为 storage / internal_display / public_display')
  if (!accessScope) add('access_scope', '访问范围不能为空')
  if (!retentionPolicy) add('retention_policy', '保存期限策略不能为空')
  if (historicalStatus === 'historical' && lifecycle === 'active') add('lifecycle_status', '历史资料不得标记为 active')
  const normalizedKey = brand && modelNumber ? normalizeCompetitorKey(brand, modelNumber) : null
  if (brand && modelNumber && !normalizedKey) add('part_number', '料号缺少有效字母数字')

  if (issues.length) return {record: null, issues}

  const record: CsvCompetitorRecord = {
    brand,
    modelNumber,
    normalizedKey: normalizedKey!,
    category,
    capacity: nullable(cells.capacity),
    interface: nullable(cells.interface),
    protocol: nullable(cells.protocol),
    temperature: nullable(cells.temperature),
    package: nullable(cells.package),
    voltage: nullable(cells.voltage),
    dimensions: nullable(cells.dimensions),
    dataRate: nullable(cells.data_rate),
    nandFlash: nullable(cells.nand_flash),
    busWidth: nullable(cells.bus_width),
    componentConfiguration: nullable(cells.component_configuration),
    sequentialRead: nullable(cells.sequential_read),
    sequentialWrite: nullable(cells.sequential_write),
    randomReadIops: nullable(cells.random_read_iops),
    randomWriteIops: nullable(cells.random_write_iops),
    sustainedPerformance: nullable(cells.sustained_performance),
    reliability: nullable(cells.reliability),
    bootPartition: nullable(cells.boot_partition),
    rpmb: nullable(cells.rpmb),
    emmcClass: nullable(cells.emmc_class),
    pinCount: nullable(cells.pin_count),
    pageSize: nullable(cells.page_size),
    blockSize: nullable(cells.block_size),
    planeConfiguration: nullable(cells.plane_configuration),
    eccCapability: nullable(cells.ecc_capability),
    eccRequirement: nullable(cells.ecc_requirement),
    badBlockManagement: nullable(cells.bad_block_management),
    endurance: nullable(cells.endurance),
    commandCompatibility: nullable(cells.command_compatibility),
    lifecycle,
    historicalStatus,
    lifecycleSource: nullable(cells.lifecycle_source),
    sourceType,
    sourceName: text(cells.source_name),
    sourceUrl,
    sourceDocumentVersion,
    sourceLocator: nullable(cells.source_locator),
    collectedAt: collectedDate,
    verificationStatus,
    rightsStatus,
    permittedUse,
    accessScope,
    retentionPolicy,
    publicationStatus: 'draft',
    notes: nullable(cells.notes),
  }
  return {record, issues}
}

export type ValidatedCsvResult = {
  rows: {line: number; partNumber: string; record: CsvCompetitorRecord | null; issues: CsvIssue[]}[]
  issues: CsvIssue[]
  records: CsvCompetitorRecord[]
}

export function validateCompetitorCsv(textInput: string): ValidatedCsvResult {
  const parsed = parseCompetitorCsv(textInput)
  const issues: CsvIssue[] = [...parsed.issues]
  const rows: ValidatedCsvResult['rows'] = []
  const seenKeys = new Map<string, number>()
  const records: CsvCompetitorRecord[] = []
  for (const row of parsed.rows) {
    const mapped = mapCompetitorCsvRow(row.cells, row.line)
    const rowIssues = [...mapped.issues]
    if (mapped.record) {
      const priorLine = seenKeys.get(mapped.record.normalizedKey)
      if (priorLine) {
        rowIssues.push({line: row.line, field: 'part_number', message: `料号与第 ${priorLine} 行重复`})
      } else {
        seenKeys.set(mapped.record.normalizedKey, row.line)
      }
    }
    issues.push(...rowIssues)
    const record = rowIssues.length ? null : mapped.record
    rows.push({line: row.line, partNumber: text(row.cells.part_number), record, issues: rowIssues})
    if (record) records.push(record)
  }
  return {rows, issues, records}
}
