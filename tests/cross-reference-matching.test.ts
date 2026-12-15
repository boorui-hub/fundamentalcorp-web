import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  CANDIDATE_LABELS,
  RULE_VERSION,
  classifyCandidate,
  evaluateMatch,
  normalizeCapacity,
  normalizeInterfaceModes,
  normalizeProtocolVersion,
  normalizeTemperature,
  normalizeVoltage,
  parsePartIdentity,
  resolvePartNumber,
  type EmmcSpec,
  type EvidenceRef,
  type SpecValue,
  type ValidatedProject,
} from '../lib/cross-reference-matching'

const ev = (id: string): EvidenceRef => ({sourceId: id, locator: 'p1:t1', revision: 'Rev 1.0'})

const known = (value: unknown, source = 'datasheet-a'): SpecValue<any> => ({
  raw: String(value),
  value: value as any,
  evidence: ev(source),
})

const unknownField = (raw = ''): SpecValue<any> => ({raw, value: null, evidence: ev('datasheet-a')})
const conflictField = (raw = 'a / b'): SpecValue<any> => ({raw, value: 'x' as any, evidence: ev('datasheet-a'), conflict: true})

const temp = (min: number, max: number) => ({minC: min, maxC: max})
const volt = (vccMin: number, vccMax: number, vccqMin: number, vccqMax: number) => ({
  vcc: {min: vccMin, max: vccMax},
  vccq: {min: vccqMin, max: vccqMax},
})

const baseSpec = (overrides: Partial<EmmcSpec> = {}): EmmcSpec => ({
  partNumber: 'FEMDME004G-A8A39',
  normalizedPn: 'FEMDME004GA8A39',
  category: known('eMMC'),
  capacityGb: known(4),
  interfaceModes: known(['HS200', 'HS400']),
  protocolVersion: known('5.1'),
  packageCode: known('FBGA169'),
  ballCount: known(169),
  ballMap: known('BM-FBGA169-REV2'),
  voltage: known(volt(2.7, 3.6, 1.7, 1.95)),
  temperature: known(temp(-40, 85)),
  controller: known(['BOOT', 'RPMB']),
  lifecycle: 'active',
  supplyStatus: 'confirmed',
  ...overrides,
})

test('字段规范化只接受印出来的单一值，容量把 Gb 换算为 GB', () => {
  assert.equal(normalizeCapacity('32GB'), 32)
  assert.equal(normalizeCapacity('256Gb'), 32)
  assert.equal(normalizeCapacity('512 MB'), 0.5)
  assert.equal(normalizeCapacity(''), null)
  assert.equal(normalizeCapacity('64GB / 128GB'), null)
  assert.deepEqual(normalizeTemperature('-40°C ~ +85°C'), temp(-40, 85))
  assert.deepEqual(normalizeTemperature('0°C to 70°C'), temp(0, 70))
  assert.equal(normalizeTemperature('-40~85 / 0~70'), null)
  assert.deepEqual(normalizeVoltage('VCC 2.7-3.6V / VCCQ 1.7-1.95V'), volt(2.7, 3.6, 1.7, 1.95))
  assert.equal(normalizeVoltage('1.8V'), null)
  assert.deepEqual(normalizeInterfaceModes('HS200/HS400'), ['HS200', 'HS400'])
  assert.deepEqual(normalizeInterfaceModes('HS400'), ['HS400'])
  assert.equal(normalizeInterfaceModes('unknown'), null)
  assert.equal(normalizeProtocolVersion('eMMC 5.1'), '5.1')
  assert.equal(normalizeProtocolVersion('5.1 / 5.0'), null)
})

test('PN 身份解析保留原始码与后缀，规范化键不吞后缀，未登记码不猜', () => {
  const a = parsePartIdentity(' FEMDME004G-A8A39 ')
  assert.equal(a.raw, 'FEMDME004G-A8A39')
  assert.equal(a.suffix, 'A8A39')
  assert.equal(a.normalized, 'FEMDME004GA8A39')

  const registry = [
    {raw: 'FEMDME004G-A8A39', aliases: ['FEMDME004G-A8A3']},
    {raw: 'FEMDME004G-B8A39'},
  ]

  assert.deepEqual(
    resolvePartNumber('FEMDME004G-A8A39', registry).status,
    'exact',
  )
  assert.equal(resolvePartNumber('FEMDME004G-A8A3', registry).status, 'alias')
  assert.equal(resolvePartNumber('FEMDME004G', registry).status, 'clarify')
  assert.equal(resolvePartNumber('MEMDNN008G-W1N74', registry).status, 'request-datasheet')
})

test('跨品类永不产出候选类别', () => {
  const ref = baseSpec()
  const ufs = baseSpec({partNumber: 'FEUDNN064G', normalizedPn: 'FEUDNN064G', category: known('UFS')})
  const nand = baseSpec({partNumber: 'FS35ND04G', normalizedPn: 'FS35ND04G', category: known('SPI NAND')})
  assert.equal(classifyCandidate(ref, ufs).cls, 'no_verified_match')
  assert.equal(classifyCandidate(ref, nand).cls, 'no_verified_match')
})

test('缺 Ball Map 出处不得标为 Pin-to-Pin，关键字段 Unknown 或冲突归资料不足', () => {
  const ref = baseSpec()
  const noBallMap = baseSpec({ballMap: {...unknownField('N/A'), evidence: null}})
  assert.equal(classifyCandidate(ref, noBallMap).cls, 'insufficient_data')
  assert.equal(classifyCandidate(ref, baseSpec({voltage: unknownField('?')})).cls, 'insufficient_data')
  assert.equal(classifyCandidate(ref, baseSpec({temperature: conflictField()})).cls, 'insufficient_data')
  const result = evaluateMatch({reference: ref, candidates: [noBallMap]})
  assert.equal(result.candidates.length, 0)
})

test('硬门槛失败降级为功能候选，全部通过才是 Pin 级候选', () => {
  const ref = baseSpec()
  const functional = baseSpec({temperature: known(temp(0, 70))})
  assert.equal(classifyCandidate(ref, functional).cls, 'potential_functional_alternative')
  assert.equal(classifyCandidate(ref, baseSpec({supplyStatus: 'unknown'})).cls, 'potential_pin_to_pin_candidate')
})

test('容量与品类硬门槛失败直接排除，不进入任何候选类别', () => {
  const ref = baseSpec()
  assert.equal(classifyCandidate(ref, baseSpec({capacityGb: known(8)})).cls, 'no_verified_match')
  assert.equal(classifyCandidate(ref, baseSpec({category: unknownField()})).cls, 'no_verified_match')
})

test('只有完整且限定到项目配置的证据才产出 verified_for_specific_project', () => {
  const ref = baseSpec()
  const candidate = baseSpec()
  const project: ValidatedProject = {
    soc: 'SoC-X',
    pcbRevision: 'PCB rev2',
    firmware: 'FW 1.2.3',
    temperature: '-40~85°C',
    testEvidence: 'lab-report-2026-12',
    reviewer: 'FAE-1',
  }
  assert.equal(classifyCandidate(ref, candidate).cls, 'potential_pin_to_pin_candidate')
  const verified = classifyCandidate(ref, candidate, project)
  assert.equal(verified.cls, 'verified_for_specific_project')
  assert.match(verified.scope!, /SoC-X/)
  assert.match(verified.scope!, /PCB rev2/)
  assert.match(verified.scope!, /FW 1\.2\.3/)
  assert.equal(classifyCandidate(ref, candidate, {...project, reviewer: ''}).cls, 'potential_pin_to_pin_candidate')
})

test('EOL / NRND / 供货未知在结果中显式标志且不参与通过判定', () => {
  const ref = baseSpec()
  const eol = baseSpec({partNumber: 'OLD-1', normalizedPn: 'OLD1', lifecycle: 'EOL', supplyStatus: 'unavailable'})
  const nrnd = baseSpec({partNumber: 'NR-1', normalizedPn: 'NR1', lifecycle: 'NRND'})
  const result = evaluateMatch({reference: ref, candidates: [eol, nrnd]})
  assert.equal(result.candidates.length, 2)
  const eolFlag = result.candidates.find((c) => c.spec.normalizedPn === 'OLD1')!.lifecycleFlags
  assert.equal(eolFlag.eol, true)
  assert.equal(eolFlag.supplyUnknown, true)
  assert.equal(result.candidates.find((c) => c.spec.normalizedPn === 'NR1')!.lifecycleFlags.nrnd, true)
})

test('输出文案不含禁用词，五个类别名与规则版本齐全', () => {
  const labels = Object.values(CANDIDATE_LABELS).join(' | ')
  const forbidden = ['drop-in', '即插即用', '兼容', '已验证替代', '百分比', '百分百']
  for (const word of forbidden) assert.equal(labels.toLowerCase().includes(word.toLowerCase()), false, `类别文案不应含 ${word}`)
  assert.equal(Object.keys(CANDIDATE_LABELS).length, 5)
  assert.match(RULE_VERSION, /^emmc-/)
  assert.equal(RULE_VERSION, 'emmc-mvp-2026-12-15')
})

test('排序确定性：仅通过门槛的候选参与，同类按料号升序，basis 与规则版本可核验', () => {
  const ref = baseSpec()
  const candidates = [
    baseSpec({partNumber: 'ZZZ-1', normalizedPn: 'ZZZ1'}),
    baseSpec({partNumber: 'AAA-1', normalizedPn: 'AAA1'}),
    baseSpec({partNumber: 'BAD-1', normalizedPn: 'BAD1', capacityGb: known(64)}),
    baseSpec({partNumber: 'UNK-1', normalizedPn: 'UNK1', voltage: unknownField('?')}),
  ]
  const first = evaluateMatch({reference: ref, candidates})
  const second = evaluateMatch({reference: ref, candidates})
  assert.deepEqual(first, second)
  assert.equal(first.ruleVersion, RULE_VERSION)
  assert.deepEqual(first.candidates.map((c) => c.spec.normalizedPn), ['AAA1', 'ZZZ1'])
  for (const c of first.candidates) {
    assert.ok(c.basis.length > 0)
    assert.ok(c.basis.every((b) => /^gate:/.test(b)))
  }
  assert.deepEqual(
    first.excluded.map((e) => e.spec.normalizedPn),
    ['BAD1', 'UNK1'],
  )
})
