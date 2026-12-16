import test from 'node:test'
import assert from 'node:assert/strict'
import {
  COMPETITOR_CSV_COLUMNS,
  REQUIRED_CSV_COLUMNS,
  competitorCsvTemplate,
  escapeCsvCell,
  mapCompetitorCsvRow,
  parseCompetitorCsv,
  validateCompetitorCsv,
} from '../lib/competitor-csv'

const headers = [...COMPETITOR_CSV_COLUMNS]

const row = (overrides: Record<string, string> = {}) => {
  const base: Record<string, string> = {
    manufacturer: 'Micron',
    part_number: 'TEST-CSV-256G',
    category: 'eMMC',
    capacity: '256 GB',
    interface: 'HS400',
    protocol: 'eMMC 5.1',
    temperature: '-40°C to +85°C',
    package: '153-ball WFBGA',
    voltage: 'VCC 2.7-3.6V VCCQ 1.7-1.95V',
    dimensions: '11.5 x 13 x 1.3',
    data_rate: '',
    nand_flash: 'TLC',
    bus_width: 'x8',
    component_configuration: '256Gb x8',
    sequential_read: '400',
    sequential_write: '300',
    random_read_iops: '',
    random_write_iops: '',
    sustained_performance: '',
    reliability: '',
    boot_partition: '',
    rpmb: '',
    emmc_class: '',
    pin_count: '153',
    page_size: '',
    block_size: '',
    plane_configuration: '',
    ecc_capability: '',
    ecc_requirement: '',
    bad_block_management: '',
    endurance: '',
    command_compatibility: '',
    lifecycle_status: 'production',
    historical_status: 'current',
    lifecycle_source: 'Production',
    source_type: 'manufacturer_product_page',
    source_name: 'Micron official part detail',
    datasheet_url: 'https://example.test/micron/test-csv-256g',
    datasheet_version: '2025-01-10',
    source_locator: 'Specifications table',
    source_checked_at: '2026-12-16',
    rights_status: 'pending',
    permitted_use: 'storage',
    access_scope: 'internal evaluation only',
    retention_policy: 'review annually',
    evidence_status: 'unverified',
    notes: 'test row',
    ...overrides,
  }
  return headers.map((header) => escapeCsvCell(base[header] ?? '')).join(',')
}

const csvWith = (...rows: string[]) => `${headers.join(',')}\n${rows.join('\n')}\n`

test('CSV 模板只包含表头与必需列，不填充虚构数据', () => {
  const template = competitorCsvTemplate()
  assert.equal(template.trim(), COMPETITOR_CSV_COLUMNS.join(','))
  for (const required of REQUIRED_CSV_COLUMNS) assert.ok(template.includes(required), `模板缺列 ${required}`)
  assert.equal(template.trim().split('\n').length, 1)
})

test('CSV 解析支持 BOM、引号、逗号、转义引号与多行字段', () => {
  const input = `\uFEFF${headers.join(',')}\r\n${row({notes: 'line one, "quoted"\nline two'})}\r\n`
  const parsed = parseCompetitorCsv(input)
  assert.deepEqual(parsed.issues, [])
  assert.equal(parsed.rows.length, 1)
  assert.equal(parsed.rows[0]!.line, 2)
  assert.equal(parsed.rows[0]!.cells.notes, 'line one, "quoted"\nline two')
  const validated = validateCompetitorCsv(input)
  assert.deepEqual(validated.issues, [])
  assert.equal(validated.records.length, 1)
  assert.equal(validated.records[0]!.normalizedKey, 'micron:TESTCSV256G')
  assert.equal(validated.records[0]!.publicationStatus, 'draft')
})

test('CSV 校验按行号与字段报告错误，包含缺列、列数不匹配、非法 URL 与历史资料 active 冲突', () => {
  const missingHeader = `manufacturer,part_number\nMicron,TEST\n`
  const parsed = parseCompetitorCsv(missingHeader)
  assert.ok(parsed.issues.some((issue) => issue.line === 1 && issue.field === 'category'))
  assert.ok(parsed.issues.some((issue) => issue.field === 'datasheet_url'))

  const wrongColumns = `${headers.join(',')}\nMicron,ONLY-TWO\n`
  const mismatch = parseCompetitorCsv(wrongColumns)
  assert.ok(mismatch.issues.some((issue) => issue.line === 2 && issue.message.includes('列数不匹配')))

  const bad = csvWith(
    row({datasheet_url: 'ftp://bad.test/x', lifecycle_status: 'active', historical_status: 'historical'}),
    row({part_number: 'TEST-CSV-SECOND', category: 'DDR4', evidence_status: 'mystery'})
  )
  const result = validateCompetitorCsv(bad)
  const row2 = result.rows.find((item) => item.line === 2)!
  assert.ok(row2.issues.some((issue) => issue.field === 'datasheet_url'))
  assert.ok(row2.issues.some((issue) => issue.message.includes('历史资料不得标记为 active')))
  const row3 = result.rows.find((item) => item.line === 3)!
  assert.ok(row3.issues.some((issue) => issue.field === 'category'))
  assert.ok(row3.issues.some((issue) => issue.field === 'evidence_status'))
  assert.equal(result.records.length, 0)
})

test('CSV 拒绝公式注入前缀并拦截重复料号', () => {
  assert.equal(escapeCsvCell('=CMD()'), "'=CMD()")
  assert.equal(escapeCsvCell('+1+1'), "'+1+1")
  assert.equal(escapeCsvCell('-40°C to +85°C'), '-40°C to +85°C')

  const injectedLine = row({notes: '__RAW_FORMULA__'}).replace(
    '__RAW_FORMULA__',
    '"=HYPERLINK(""http://evil"")"'
  )
  const injected = csvWith(injectedLine)
  const injectedResult = validateCompetitorCsv(injected)
  assert.ok(injectedResult.issues.some((issue) => issue.line === 2 && issue.field === 'notes' && issue.message.includes('公式注入')))
  assert.equal(injectedResult.records.length, 0)

  const duplicate = csvWith(row(), row({capacity: '512 GB'}))
  const duplicateResult = validateCompetitorCsv(duplicate)
  assert.ok(duplicateResult.issues.some((issue) => issue.line === 3 && issue.field === 'part_number' && issue.message.includes('重复')))
})

test('CSV 字段映射：别名、生命周期/证据/授权枚举与缺失保持 null', () => {
  const mapped = mapCompetitorCsvRow({
    manufacturer: 'SK hynix',
    part_number: 'H26M41208HPR',
    category: 'SPI_NAND',
    lifecycle_status: 'contact_sales',
    historical_status: 'verify_lifecycle',
    source_type: 'official_product_catalogue_pdf',
    source_name: 'SK hynix 2020 eMMC catalog',
    datasheet_url: 'https://product.skhynix.com/download.do?attNo=266',
    datasheet_version: '2020-11-18',
    source_checked_at: '2026-12-16',
    access_scope: 'internal review',
    retention_policy: 'review annually',
    evidence_status: 'pending_owner_review',
    permitted_use: 'storage;internal_display',
  }, 2)
  assert.deepEqual(mapped.issues, [])
  const record = mapped.record!
  assert.equal(record.category, 'SPI NAND')
  assert.equal(record.lifecycle, 'unknown')
  assert.equal(record.historicalStatus, 'verify_lifecycle')
  assert.equal(record.sourceType, 'manufacturer_datasheet')
  assert.equal(record.verificationStatus, 'unverified')
  assert.equal(record.rightsStatus, 'pending')
  assert.deepEqual(record.permittedUse, ['storage', 'internal_display'])
  assert.equal(record.capacity, null)
  assert.equal(record.publicationStatus, 'draft')
})
