import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  ADVANCED_RULE_VERSION,
  ADVANCED_CATEGORIES,
  categoryCompatible,
  categoryRulesFor,
  classifyAdvancedCandidate,
  type AdvancedCategory,
  type AdvancedFieldValue,
} from '../lib/advanced-memory'

const evidence = {sourceId: 'datasheet-1', locator: 'p.1', revision: 'rev1'}

const field = (value: string | number | string[] | null | undefined, evidenceRef: typeof evidence | null = evidence): AdvancedFieldValue => ({
  raw: value == null ? null : String(value),
  value,
  evidence: evidenceRef,
})

const completeFields = (category: AdvancedCategory, overrides: Record<string, AdvancedFieldValue> = {}) => {
  const rules = categoryRulesFor(category)
  assert.ok(rules, `${category} 应有规则`)
  const values: Record<string, AdvancedFieldValue> = {}
  for (const item of rules.fields) values[item.key] = field(`${item.key}-value`)
  return {...values, ...overrides}
}

test('类别门：规范化后必须完全一致，跨类别与未知类别一律拒绝', () => {
  assert.ok(ADVANCED_RULE_VERSION.length > 0)
  assert.equal(categoryCompatible('UFS', 'ufs'), true)
  assert.equal(categoryCompatible('SPI NAND', 'SPI  NAND'), true)
  assert.equal(categoryCompatible(' eMMC ', 'emmc'), true)
  assert.equal(categoryCompatible('eMMC', 'UFS'), false)
  assert.equal(categoryCompatible('UFS', 'LPDDR'), false)
  assert.equal(categoryCompatible('eMCP', 'uMCP'), false)
  assert.equal(categoryCompatible('LPDDR', 'LPDDR/DRAM'), false)
  assert.equal(categoryCompatible('Unknown', 'Unknown'), false)
  assert.equal(categoryCompatible('', ''), false)
})

test('高级类别规则覆盖规划字段，eMCP/uMCP/ePOP 标记整器件，全部需人工审核', () => {
  for (const category of ADVANCED_CATEGORIES) {
    const rules = categoryRulesFor(category)
    assert.ok(rules, `${category} 应有规则`)
    assert.equal(rules.category, category)
    assert.equal(rules.manualReviewRequired, true)
    assert.ok(rules.fields.length > 0)
    for (const item of rules.fields) {
      assert.ok(item.label.trim().length > 0)
      assert.ok(['hard_gate', 'degrading', 'informative'].includes(item.criticality))
    }
  }

  const keys = (category: AdvancedCategory) => categoryRulesFor(category)!.fields.map((f) => f.key)
  for (const key of [
    'ufsVersion', 'gear', 'lane', 'hsGear', 'capacity', 'package', 'ballMap',
    'powerRails', 'termination', 'writeBooster', 'hpb', 'temperature', 'controllerSupport', 'firmwareSupport',
  ]) assert.ok(keys('UFS').includes(key), `UFS 应含 ${key}`)

  for (const key of [
    'generation', 'dataRate', 'density', 'busWidth', 'organization',
    'package', 'ballMap', 'vdd', 'vddq', 'vdd2', 'timing', 'refresh', 'temperature', 'controllerTraining',
  ]) assert.ok(keys('LPDDR').includes(key), `LPDDR 应含 ${key}`)

  for (const category of ['eMCP', 'uMCP', 'ePOP'] as const) {
    assert.equal(categoryRulesFor(category)!.wholeDevice, true)
    for (const key of ['nandDensity', 'dramDensity', 'package', 'ballMap', 'interface', 'capacityMapping', 'powerDomains', 'timing', 'platformInit']) {
      assert.ok(keys(category).includes(key), `${category} 应含 ${key}`)
    }
  }
  for (const category of ['UFS', 'LPDDR', 'SPI NAND', 'SSD', 'DRAM Module', 'Memory Card'] as const) {
    assert.equal(categoryRulesFor(category)!.wholeDevice, false)
  }

  for (const key of [
    'protocol', 'density', 'pageSize', 'blockSize', 'eccCapability', 'eccRequirement',
    'badBlockManagement', 'statusRegister', 'readWriteTiming', 'voltage', 'package', 'temperature', 'controllerDriver',
  ]) assert.ok(keys('SPI NAND').includes(key), `SPI NAND 应含 ${key}`)

  assert.ok(keys('SSD').includes('tbwEndurance'))
  assert.ok(keys('DRAM Module').includes('rank'))
  assert.ok(keys('Memory Card').includes('uhs'))
  assert.equal(categoryRulesFor('eMMC'), null)
  assert.equal(categoryRulesFor('Parallel NAND'), null)
  assert.equal(categoryRulesFor('Unknown'), null)
})

test('UFS：全部门槛通过仅得 Pin-to-Pin 候选并需人工审核；缺 Ball Map/证据不通过', () => {
  const pass = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS'),
  })
  assert.equal(pass.cls, 'potential_pin_to_pin_candidate')
  assert.equal(pass.manualReviewRequired, true)
  assert.equal(pass.wholeDevice, false)
  assert.ok(pass.basis.some((line) => line.includes(ADVANCED_RULE_VERSION)))

  const versionFail = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS', {ufsVersion: field('UFS 4.0')}),
  })
  assert.equal(versionFail.cls, 'no_verified_match')
  assert.ok(versionFail.reason.includes('ufsVersion'))

  const noBallMapValue = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS', {ballMap: field(null)}),
  })
  assert.equal(noBallMapValue.cls, 'insufficient_data')

  const noBallMapEvidence = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS', {ballMap: field('ballMap-value', null)}),
  })
  assert.equal(noBallMapEvidence.cls, 'insufficient_data')
})

test('LPDDR：硬门槛失败无匹配，degrading 失败降为功能候选，缺关键值资料不足', () => {
  const pass = classifyAdvancedCandidate({
    referenceCategory: 'LPDDR',
    candidateCategory: 'LPDDR',
    reference: completeFields('LPDDR'),
    candidate: completeFields('LPDDR'),
  })
  assert.equal(pass.cls, 'potential_pin_to_pin_candidate')
  assert.equal(pass.manualReviewRequired, true)

  const hardFail = classifyAdvancedCandidate({
    referenceCategory: 'LPDDR',
    candidateCategory: 'LPDDR',
    reference: completeFields('LPDDR'),
    candidate: completeFields('LPDDR', {dataRate: field('6400')}),
  })
  assert.equal(hardFail.cls, 'no_verified_match')

  const degrade = classifyAdvancedCandidate({
    referenceCategory: 'LPDDR',
    candidateCategory: 'LPDDR',
    reference: completeFields('LPDDR'),
    candidate: completeFields('LPDDR', {controllerTraining: field('different training')}),
  })
  assert.equal(degrade.cls, 'potential_functional_alternative')

  const missingPower = classifyAdvancedCandidate({
    referenceCategory: 'LPDDR',
    candidateCategory: 'LPDDR',
    reference: completeFields('LPDDR'),
    candidate: completeFields('LPDDR', {vdd2: field(null)}),
  })
  assert.equal(missingPower.cls, 'insufficient_data')
})

test('eMCP/uMCP/ePOP 必须整器件评估：NAND 相同但 DRAM 不同或缺失不得通过', () => {
  for (const category of ['eMCP', 'uMCP', 'ePOP'] as const) {
    const pass = classifyAdvancedCandidate({
      referenceCategory: category,
      candidateCategory: category,
      reference: completeFields(category),
      candidate: completeFields(category),
    })
    assert.equal(pass.cls, 'potential_pin_to_pin_candidate', `${category} 完整资料应通过`)
    assert.equal(pass.wholeDevice, true)
    assert.equal(pass.manualReviewRequired, true)

    const dramDiffers = classifyAdvancedCandidate({
      referenceCategory: category,
      candidateCategory: category,
      reference: completeFields(category),
      candidate: completeFields(category, {dramDensity: field('different-dram')}),
    })
    assert.equal(dramDiffers.cls, 'no_verified_match', `${category} DRAM 不同不应通过`)
    assert.ok(dramDiffers.reason.includes('dramDensity'))

    const dramMissing = classifyAdvancedCandidate({
      referenceCategory: category,
      candidateCategory: category,
      reference: completeFields(category),
      candidate: completeFields(category, {dramDensity: field(null)}),
    })
    assert.equal(dramMissing.cls, 'insufficient_data', `${category} DRAM 缺失不应通过`)
  }

  const mixed = classifyAdvancedCandidate({
    referenceCategory: 'eMCP',
    candidateCategory: 'uMCP',
    reference: completeFields('eMCP'),
    candidate: completeFields('uMCP'),
  })
  assert.equal(mixed.cls, 'no_verified_match')
})

test('SPI NAND：ECC 硬门槛、封装证据与驱动降级按规则判定', () => {
  const pass = classifyAdvancedCandidate({
    referenceCategory: 'SPI NAND',
    candidateCategory: 'SPI NAND',
    reference: completeFields('SPI NAND'),
    candidate: completeFields('SPI NAND'),
  })
  assert.equal(pass.cls, 'potential_pin_to_pin_candidate')

  const eccFail = classifyAdvancedCandidate({
    referenceCategory: 'SPI NAND',
    candidateCategory: 'SPI NAND',
    reference: completeFields('SPI NAND'),
    candidate: completeFields('SPI NAND', {eccCapability: field('4-bit')}),
  })
  assert.equal(eccFail.cls, 'no_verified_match')

  const eccUnknown = classifyAdvancedCandidate({
    referenceCategory: 'SPI NAND',
    candidateCategory: 'SPI NAND',
    reference: completeFields('SPI NAND'),
    candidate: completeFields('SPI NAND', {eccCapability: field('8-bit', null)}),
  })
  assert.equal(eccUnknown.cls, 'insufficient_data')

  const driverDegrade = classifyAdvancedCandidate({
    referenceCategory: 'SPI NAND',
    candidateCategory: 'SPI NAND',
    reference: completeFields('SPI NAND'),
    candidate: completeFields('SPI NAND', {controllerDriver: field('vendor driver')}),
  })
  assert.equal(driverDegrade.cls, 'potential_functional_alternative')
})

test('缺值/缺出处/conflict 均按 unknown 处理，不计 Pass', () => {
  const base = completeFields('UFS')
  const cases: Record<string, AdvancedFieldValue>[] = [
    {...base, gear: field(null)},
    {...base, gear: field('Gear4', null)},
    {...base, gear: {...field('Gear4'), conflict: true}},
    {...base, lane: {raw: '2', value: '2', evidence, conflict: true}},
  ]
  for (const candidate of cases) {
    const result = classifyAdvancedCandidate({
      referenceCategory: 'UFS',
      candidateCategory: 'UFS',
      reference: base,
      candidate,
    })
    assert.equal(result.cls, 'insufficient_data')
  }

  const empty = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: {},
    candidate: {},
  })
  assert.equal(empty.cls, 'insufficient_data')
})

test('跨类别拒绝；已知但无扩展规则的类别需人工审核；未知/空类别拒绝', () => {
  const cross = classifyAdvancedCandidate({
    referenceCategory: 'eMMC',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS'),
  })
  assert.equal(cross.cls, 'no_verified_match')

  const parallel = classifyAdvancedCandidate({
    referenceCategory: 'Parallel NAND',
    candidateCategory: 'Parallel NAND',
    reference: {},
    candidate: {},
  })
  assert.equal(parallel.cls, 'insufficient_data')
  assert.equal(parallel.manualReviewRequired, true)

  const emmc = classifyAdvancedCandidate({
    referenceCategory: 'eMMC',
    candidateCategory: 'eMMC',
    reference: {},
    candidate: {},
  })
  assert.equal(emmc.cls, 'insufficient_data')
  assert.equal(emmc.manualReviewRequired, true)

  const unknown = classifyAdvancedCandidate({
    referenceCategory: 'Unknown',
    candidateCategory: 'Unknown',
    reference: {},
    candidate: {},
  })
  assert.equal(unknown.cls, 'no_verified_match')

  const blank = classifyAdvancedCandidate({
    referenceCategory: '',
    candidateCategory: '',
    reference: {},
    candidate: {},
  })
  assert.equal(blank.cls, 'no_verified_match')
})

test('输出依据不含禁用词或单一分数', () => {
  const result = classifyAdvancedCandidate({
    referenceCategory: 'UFS',
    candidateCategory: 'UFS',
    reference: completeFields('UFS'),
    candidate: completeFields('UFS', {gear: field('Gear4')}),
  })
  const text = `${result.reason}\n${result.basis.join('\n')}`
  for (const word of ['兼容', '替代', 'drop-in', '百分比', '即插即用']) {
    assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, `输出不应含 ${word}`)
  }
  assert.equal(/\bscore\b/i.test(text), false)
})
