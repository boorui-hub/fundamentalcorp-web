import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  classifyBrand,
  classifyRecord,
  completenessOf,
  isPubliclyRecommendable,
  normalizeBrandKey,
  supplyObservation,
  type MasterRecord,
  type Specification,
} from '../lib/product-master'

const spec = (value: unknown, source = 'official-datasheet', reviewed = true): Specification => ({
  value,
  source,
  reviewed,
})

const baseRecord = (overrides: Partial<MasterRecord> = {}): MasterRecord => ({
  rawPartNumber: 'FEMDME004G-A8A39',
  brand: 'FORESEE',
  recordType: 'exact',
  draft: false,
  isSample: false,
  specificationsConfirmed: true,
  lifecycle: 'production',
  supplyStatus: 'confirmed',
  specifications: {
    capacity: spec('4GB'),
    interface: spec('HS400'),
    temperature: spec('-40~85°C'),
    package: spec('FBGA169'),
    ballMap: spec('BM-169'),
    voltage: spec('VCC 2.7-3.6V / VCCQ 1.7-1.95V'),
  },
  ...overrides,
})

test('品牌归一：FORESEE / H-FLASH 为独立自有品牌，竞品品牌不混入', () => {
  assert.equal(normalizeBrandKey(' foresee '), 'foresee')
  assert.equal(normalizeBrandKey('H-FLASH'), 'h-flash')
  assert.equal(normalizeBrandKey('H-FLASN'), 'h-flasn')
  assert.equal(normalizeBrandKey('  Samsung  '), 'samsung')

  assert.deepEqual(classifyBrand('FEMDME004G-A8A39', 'FORESEE'), {origin: 'own', brand: 'FORESEE'})
  assert.deepEqual(classifyBrand('K4E6E304EB-EGCG', 'Samsung'), {origin: 'competitor', brand: 'Samsung'})
  assert.deepEqual(classifyBrand('H9CCNNNCLTMLAR-NUM', 'SK hynix'), {origin: 'competitor', brand: 'SK hynix'})
  assert.deepEqual(classifyBrand('MT52L256M32D1PF', 'Micron'), {origin: 'competitor', brand: 'Micron'})
  assert.deepEqual(classifyBrand('', 'UnknownBrand'), {origin: 'unknown', brand: 'UnknownBrand'})
})

test('h-flash 品牌存在但没有产品数据：不编造，空输入返回空集', () => {
  assert.deepEqual(classifyBrand('', 'H-FLASH'), {origin: 'own', brand: 'H-FLASH'})
  assert.deepEqual(
    [baseRecord({brand: 'FORESEE'}), baseRecord({brand: 'Samsung'})]
      .filter((r) => classifyBrand(r.rawPartNumber, r.brand).brand === 'H-FLASH'),
    []
  )
})

test('记录分类：精确 PN 保留后缀；系列级 / 概览不可订货', () => {
  assert.equal(classifyRecord(baseRecord()), 'exact-orderable')
  assert.equal(classifyRecord(baseRecord({recordType: 'series-level'})), 'series-level')
  assert.equal(classifyRecord(baseRecord({rawPartNumber: 'eMMC Family', recordType: 'overview'})), 'series-level')
  assert.equal(classifyRecord(baseRecord({suffixAmbiguous: true})), 'needs-clarification')
  assert.equal(classifyRecord(baseRecord({specificationsConfirmed: false})), 'unconfirmed')
})

test('Draft / Sample / 未确认参数不得进入可公开推荐集', () => {
  assert.equal(isPubliclyRecommendable(baseRecord()), true)
  assert.equal(isPubliclyRecommendable(baseRecord({draft: true})), false)
  assert.equal(isPubliclyRecommendable(baseRecord({isSample: true})), false)
  assert.equal(isPubliclyRecommendable(baseRecord({specificationsConfirmed: false})), false)
  assert.equal(isPubliclyRecommendable(baseRecord({recordType: 'series-level'})), false)
  assert.equal(isPubliclyRecommendable(baseRecord({lifecycle: 'eol'})), false)
})

test('规格完整度：关键字段缺值或缺出处 → insufficient，不计 Pass', () => {
  const full = completenessOf(baseRecord())
  assert.equal(full.state, 'complete')
  assert.deepEqual(full.missing, [])

  const missingBallMap = completenessOf(baseRecord({specifications: {...baseRecord().specifications, ballMap: undefined}}))
  assert.equal(missingBallMap.state, 'insufficient')
  assert.ok(missingBallMap.missing.includes('ballMap'))

  const noSource = completenessOf(baseRecord({specifications: {...baseRecord().specifications, voltage: spec('1.8V', '', true)}}))
  assert.equal(noSource.state, 'insufficient')
  assert.ok(noSource.missing.includes('voltage'))

  const unreviewed = completenessOf(baseRecord({specifications: {...baseRecord().specifications, temperature: spec('-40~85°C', 'datasheet', false)}}))
  assert.equal(unreviewed.state, 'insufficient')
  assert.ok(unreviewed.missing.includes('temperature'))
})

test('供货状态独立：带时间戳与来源，变化不改技术结论', () => {
  const a = supplyObservation({status: 'in_stock', at: '2026-12-15T00:00:00Z', source: 'erp'})
  const b = supplyObservation({status: 'allocation', at: '2026-12-16T00:00:00Z', source: 'erp'})
  assert.equal(a.status, 'in_stock')
  assert.equal(b.status, 'allocation')
  assert.equal(b.at, '2026-12-16T00:00:00Z')
  assert.equal(b.source, 'erp')
  assert.equal(completenessOf(baseRecord({supplyStatus: 'unknown'})).state, 'complete')
  assert.equal(
    classifyRecord(baseRecord({supplyStatus: 'in_stock'})),
    classifyRecord(baseRecord({supplyStatus: 'unknown'}))
  )
})
