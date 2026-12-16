import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  competitorKey,
  importRow,
  qualityReport,
  type ImportSource,
  type CompetitorRow,
} from '../lib/competitor-catalog'

const licensedSource: ImportSource = {
  id: 'src-1',
  sourceType: 'authorized_distributor',
  rightsBasis: 'licensed_storage',
  permittedUse: 'internal_governed_match',
  accessScope: 'internal',
  retentionPolicy: '7y-governed',
  revision: '2026-12',
}

const row = (overrides: Partial<CompetitorRow> = {}): CompetitorRow => ({
  brand: 'Samsung',
  modelNumber: 'K4E6E304EB-EGCG',
  category: 'LPDDR',
  capacity: '4Gb',
  interface: 'LPDDR3',
  temperature: '-25~85°C',
  package: 'FBGA',
  verified: true,
  sourceId: 'src-1',
  ...overrides,
})

test('规范化键与 CrossBrandParts 一致：brand:COMPACT，大写去分隔符', () => {
  assert.equal(competitorKey('Samsung', 'K4E6E304EB-EGCG'), 'samsung:K4E6E304EBEGCG')
  assert.equal(competitorKey('SK hynix', 'H9CCNNNCLTMLAR-NUM'), 'sk hynix:H9CCNNNCLTMLARNUM')
  assert.equal(competitorKey('Micron', 'MT52L256M32D1PF-107'), 'micron:MT52L256M32D1PF107')
  assert.equal(competitorKey('', 'K4E'), null)
  assert.equal(competitorKey('Samsung', ''), null)
})

test('来源权利元数据不全或不允许落库 → blocked，不进入待入库集', () => {
  const ok = importRow(row(), [licensedSource], [])
  assert.equal(ok.status, 'accepted')

  const noRights = importRow(row(), [], [])
  assert.equal(noRights.status, 'blocked')
  assert.match(noRights.reason!, /来源/)

  const pending = importRow(row({sourceId: 'src-2'}), [{...licensedSource, id: 'src-2', rightsBasis: 'pending_review'}], [])
  assert.equal(pending.status, 'blocked')

  const customer = importRow(row({sourceId: 'src-3'}), [{
    ...licensedSource, id: 'src-3', sourceType: 'customer_supplied', rightsBasis: 'customer_authorized', accessScope: 'case_private',
  }], [])
  assert.equal(customer.status, 'accepted')
  assert.equal(customer.publishable, false)
})

test('同键同内容重复导入 → duplicate；同键不同内容 → conflict，不静默覆盖', () => {
  const hash = importRow(row(), [licensedSource], []).hash!
  assert.equal(hash.length > 0, true)
  const dup = importRow(row(), [licensedSource], [{key: 'samsung:K4E6E304EBEGCG', hash}])
  assert.equal(dup.status, 'duplicate')
  const conflict = importRow(row({capacity: '8Gb'}), [licensedSource], [{key: 'samsung:K4E6E304EBEGCG', hash}])
  assert.equal(conflict.status, 'conflict')
  assert.match(conflict.reason!, /冲突/)
})

test('发布资格：verified + 权利允许 + 关键规格齐全才 publishable', () => {
  assert.equal(importRow(row(), [licensedSource], []).publishable, true)
  assert.equal(importRow(row({verified: false}), [licensedSource], []).publishable, false)
  assert.equal(importRow(row({temperature: ''}), [licensedSource], []).publishable, false)
  assert.equal(importRow(row({package: ''}), [licensedSource], []).publishable, false)
})

test('数据质量报告：按状态汇总，空输入返回空报告不编造', () => {
  const empty = qualityReport([], [], [])
  assert.equal(empty.total, 0)
  assert.deepEqual(empty.byStatus, {})

  const report = qualityReport(
    [row(), row({brand: 'Micron', modelNumber: 'MT52L256M32D1PF'}), row({modelNumber: ''})],
    [licensedSource],
    []
  )
  assert.equal(report.total, 3)
  assert.equal((report.byStatus.accepted ?? 0) >= 1, true)
  assert.equal((report.byStatus.blocked ?? 0) >= 1, true)
  assert.ok(report.reasons.length > 0)
})

test('品牌枚举来自真实 collection：未登记品牌标 unknown 但不编造', () => {
  assert.equal(importRow(row({brand: 'Samsung'}), [licensedSource], []).status, 'accepted')
  assert.equal(importRow(row({brand: 'UnknownBrand'}), [licensedSource], []).status, 'blocked')
})
