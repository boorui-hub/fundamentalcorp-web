/* 高级存储类别扩展契约内核（规划 change 10: ufs-lpddr-and-advanced-memory-expansion）。
   纯函数、零运行时依赖：不读 DB/CMS、不生成规格或证据、不替代人工审核。
   依据 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/05_Matching_Engine/MATCHING_RULES.md §4-7。
   复用 C05 CandidateClass 分类语义；eMMC 规则仍归 cross-reference-matching.ts。 */
import type {CandidateClass} from './cross-reference-matching'

export const ADVANCED_RULE_VERSION = 'advanced-memory-2026-12-16'

export const ADVANCED_CATEGORIES = [
  'UFS',
  'LPDDR',
  'eMCP',
  'uMCP',
  'ePOP',
  'SPI NAND',
  'SSD',
  'DRAM Module',
  'Memory Card',
] as const

export type AdvancedCategory = (typeof ADVANCED_CATEGORIES)[number]

const KNOWN_CATEGORIES = [
  'eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP',
  ...ADVANCED_CATEGORIES,
]

const normalizeCategory = (value: string | null | undefined): string =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')

/* 类别门：规范化后必须完全一致，且属于已知类别；不跨 eMMC/UFS/LPDDR/eMCP 等混配。 */
export function categoryCompatible(referenceCategory: string, candidateCategory: string): boolean {
  const left = normalizeCategory(referenceCategory)
  const right = normalizeCategory(candidateCategory)
  if (!left || left !== right) return false
  return KNOWN_CATEGORIES.map(normalizeCategory).includes(left)
}

export type FieldCriticality = 'hard_gate' | 'degrading' | 'informative'

export type CategoryFieldRule = {
  key: string
  label: string
  criticality: FieldCriticality
  pinToPinRequired?: boolean
}

export type CategoryRuleSet = {
  category: AdvancedCategory
  wholeDevice: boolean
  manualReviewRequired: boolean
  fields: CategoryFieldRule[]
}

const rule = (
  key: string,
  label: string,
  criticality: FieldCriticality,
  pinToPinRequired = false
): CategoryFieldRule => ({key, label, criticality, pinToPinRequired})

const RULES: Record<AdvancedCategory, CategoryRuleSet> = {
  UFS: {
    category: 'UFS',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('ufsVersion', 'UFS/JEDEC version', 'hard_gate', true),
      rule('capacity', 'Capacity', 'hard_gate', true),
      rule('gear', 'Gear', 'hard_gate', true),
      rule('lane', 'Lane', 'hard_gate', true),
      rule('hsGear', 'HS-Gear', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('ballCount', 'Ball count', 'hard_gate', true),
      rule('ballMap', 'Ball map', 'hard_gate', true),
      rule('powerRails', 'Power rails', 'hard_gate', true),
      rule('termination', 'Termination requirement', 'degrading', true),
      rule('writeBooster', 'WriteBooster', 'informative'),
      rule('hpb', 'HPB', 'informative'),
      rule('temperature', 'Operating temperature', 'degrading', true),
      rule('controllerSupport', 'Host controller support', 'degrading'),
      rule('firmwareSupport', 'Firmware support', 'degrading'),
    ],
  },
  LPDDR: {
    category: 'LPDDR',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('generation', 'Generation', 'hard_gate', true),
      rule('dataRate', 'Data rate', 'hard_gate', true),
      rule('density', 'Density', 'hard_gate', true),
      rule('busWidth', 'Bus width', 'hard_gate', true),
      rule('organization', 'Organization', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('ballMap', 'Ball map', 'hard_gate', true),
      rule('vdd', 'VDD', 'hard_gate', true),
      rule('vddq', 'VDDQ', 'hard_gate', true),
      rule('vdd2', 'VDD2', 'hard_gate', true),
      rule('timing', 'Timing parameters', 'hard_gate', true),
      rule('refresh', 'Refresh behavior', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading', true),
      rule('controllerTraining', 'Host training support', 'degrading'),
    ],
  },
  eMCP: {
    category: 'eMCP',
    wholeDevice: true,
    manualReviewRequired: true,
    fields: [
      rule('nandDensity', 'NAND density', 'hard_gate', true),
      rule('dramDensity', 'DRAM density', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('ballMap', 'Ball map', 'hard_gate', true),
      rule('interface', 'Interface', 'hard_gate', true),
      rule('capacityMapping', 'Capacity mapping', 'hard_gate', true),
      rule('powerDomains', 'Power domains', 'hard_gate', true),
      rule('timing', 'Timing', 'hard_gate', true),
      rule('platformInit', 'Platform initialization', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading', true),
    ],
  },
  uMCP: {
    category: 'uMCP',
    wholeDevice: true,
    manualReviewRequired: true,
    fields: [
      rule('nandDensity', 'NAND density', 'hard_gate', true),
      rule('dramDensity', 'DRAM density', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('ballMap', 'Ball map', 'hard_gate', true),
      rule('interface', 'Interface', 'hard_gate', true),
      rule('capacityMapping', 'Capacity mapping', 'hard_gate', true),
      rule('powerDomains', 'Power domains', 'hard_gate', true),
      rule('timing', 'Timing', 'hard_gate', true),
      rule('platformInit', 'Platform initialization', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading', true),
    ],
  },
  ePOP: {
    category: 'ePOP',
    wholeDevice: true,
    manualReviewRequired: true,
    fields: [
      rule('nandDensity', 'NAND density', 'hard_gate', true),
      rule('dramDensity', 'DRAM density', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('ballMap', 'Ball map', 'hard_gate', true),
      rule('interface', 'Interface', 'hard_gate', true),
      rule('capacityMapping', 'Capacity mapping', 'hard_gate', true),
      rule('powerDomains', 'Power domains', 'hard_gate', true),
      rule('timing', 'Timing', 'hard_gate', true),
      rule('platformInit', 'Platform initialization', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading', true),
    ],
  },
  'SPI NAND': {
    category: 'SPI NAND',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('protocol', 'Protocol', 'hard_gate', true),
      rule('density', 'Density', 'hard_gate', true),
      rule('pageSize', 'Page size', 'degrading'),
      rule('blockSize', 'Block size', 'degrading'),
      rule('eccCapability', 'ECC capability', 'hard_gate', true),
      rule('eccRequirement', 'ECC requirement', 'hard_gate', true),
      rule('badBlockManagement', 'Bad block management', 'degrading'),
      rule('statusRegister', 'Status register', 'degrading'),
      rule('readWriteTiming', 'Read/write timing', 'degrading'),
      rule('voltage', 'Voltage', 'hard_gate', true),
      rule('package', 'Package', 'hard_gate', true),
      rule('temperature', 'Operating temperature', 'degrading', true),
      rule('controllerDriver', 'Host driver support', 'degrading'),
    ],
  },
  SSD: {
    category: 'SSD',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('interfaceProtocol', 'Interface/protocol', 'hard_gate', true),
      rule('formFactor', 'Form factor', 'hard_gate', true),
      rule('capacity', 'Capacity', 'hard_gate', true),
      rule('nandType', 'NAND type', 'degrading'),
      rule('controller', 'Controller', 'degrading'),
      rule('firmware', 'Firmware', 'degrading'),
      rule('tbwEndurance', 'TBW/endurance', 'degrading'),
      rule('ecc', 'ECC', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading'),
    ],
  },
  'DRAM Module': {
    category: 'DRAM Module',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('memoryType', 'Memory type', 'hard_gate', true),
      rule('formFactor', 'Form factor', 'hard_gate', true),
      rule('capacity', 'Capacity', 'hard_gate', true),
      rule('rank', 'Rank', 'hard_gate', true),
      rule('busWidth', 'Bus width', 'hard_gate', true),
      rule('speed', 'Speed', 'hard_gate', true),
      rule('spd', 'SPD', 'degrading'),
      rule('ecc', 'ECC', 'degrading'),
      rule('temperature', 'Operating temperature', 'degrading'),
    ],
  },
  'Memory Card': {
    category: 'Memory Card',
    wholeDevice: false,
    manualReviewRequired: true,
    fields: [
      rule('interface', 'Interface', 'hard_gate', true),
      rule('formFactor', 'Form factor', 'hard_gate', true),
      rule('capacity', 'Capacity', 'hard_gate', true),
      rule('speedClass', 'Speed class', 'hard_gate', true),
      rule('uhs', 'UHS', 'hard_gate', true),
      rule('controller', 'Controller', 'informative'),
      rule('temperature', 'Operating temperature', 'degrading'),
    ],
  },
}

export function categoryRulesFor(category: string | null | undefined): CategoryRuleSet | null {
  const key = normalizeCategory(category)
  if (!key) return null
  const found = (Object.keys(RULES) as AdvancedCategory[]).find((name) => normalizeCategory(name) === key)
  return found ? RULES[found] : null
}

export type AdvancedFieldValue = {
  raw?: string | null
  value: string | number | string[] | null | undefined
  evidence?: {sourceId: string; locator?: string; revision?: string} | null
  conflict?: boolean
}

export type GateState = 'pass' | 'fail' | 'unknown'

export type AdvancedFieldGate = {
  key: string
  state: GateState
  criticality: FieldCriticality
  pinToPinRequired: boolean
}

export type AdvancedClassification = {
  category: AdvancedCategory | null
  cls: CandidateClass
  reason: string
  manualReviewRequired: true
  wholeDevice: boolean
  gates: AdvancedFieldGate[]
  basis: string[]
}

const trimmed = (value: unknown): string => String(value ?? '').trim()

const hasValue = (value: unknown): boolean => {
  if (value == null) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  return true
}

const hasEvidence = (evidence: AdvancedFieldValue['evidence']): boolean =>
  Boolean(evidence && trimmed(evidence.sourceId).length > 0)

const normalizeScalar = (value: unknown): unknown => (typeof value === 'string' ? value.trim() : value)

const sameValue = (left: AdvancedFieldValue['value'], right: AdvancedFieldValue['value']): boolean => {
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false
    const a = left.map(normalizeScalar).map((v) => JSON.stringify(v)).sort()
    const b = right.map(normalizeScalar).map((v) => JSON.stringify(v)).sort()
    return a.every((value, index) => value === b[index])
  }
  return normalizeScalar(left) === normalizeScalar(right)
}

const stateOf = (
  reference: AdvancedFieldValue | undefined,
  candidate: AdvancedFieldValue | undefined
): GateState => {
  if (!reference || !candidate) return 'unknown'
  if (reference.conflict === true || candidate.conflict === true) return 'unknown'
  if (!hasValue(reference.value) || !hasValue(candidate.value)) return 'unknown'
  if (!hasEvidence(reference.evidence) || !hasEvidence(candidate.evidence)) return 'unknown'
  return sameValue(reference.value, candidate.value) ? 'pass' : 'fail'
}

const failedKeys = (gates: AdvancedFieldGate[]): string => gates.map((gate) => gate.key).join(', ')

export function classifyAdvancedCandidate(input: {
  referenceCategory: string
  candidateCategory: string
  reference: Record<string, AdvancedFieldValue | undefined> | null | undefined
  candidate: Record<string, AdvancedFieldValue | undefined> | null | undefined
}): AdvancedClassification {
  const baseBasis = [`规则版本 ${ADVANCED_RULE_VERSION}`]

  if (!categoryCompatible(input.referenceCategory, input.candidateCategory)) {
    return {
      category: null,
      cls: 'no_verified_match',
      reason: '品类不一致或缺少有效品类，不能套用扩展规则',
      manualReviewRequired: true,
      wholeDevice: false,
      gates: [],
      basis: [...baseBasis, `category=rejected`],
    }
  }

  const rules = categoryRulesFor(input.referenceCategory)
  if (!rules) {
    return {
      category: null,
      cls: 'insufficient_data',
      reason: '该类别尚无扩展规则，需人工审核',
      manualReviewRequired: true,
      wholeDevice: false,
      gates: [],
      basis: [...baseBasis, `category=${normalizeCategory(input.referenceCategory)}`, 'rules=missing'],
    }
  }

  const reference = input.reference ?? {}
  const candidate = input.candidate ?? {}
  const gates: AdvancedFieldGate[] = rules.fields.map((fieldRule) => ({
    key: fieldRule.key,
    state: stateOf(reference[fieldRule.key], candidate[fieldRule.key]),
    criticality: fieldRule.criticality,
    pinToPinRequired: fieldRule.pinToPinRequired === true,
  }))
  const basis = [
    ...baseBasis,
    `category=${rules.category}`,
    `wholeDevice=${rules.wholeDevice}`,
    'manualReviewRequired=true',
    ...gates.map((gate) => `gate:${gate.key}=${gate.state}(${gate.criticality})`),
  ]
  const result = (
    cls: CandidateClass,
    reason: string
  ): AdvancedClassification => ({
    category: rules.category,
    cls,
    reason,
    manualReviewRequired: true,
    wholeDevice: rules.wholeDevice,
    gates,
    basis,
  })

  const hardFail = gates.filter((gate) => gate.criticality === 'hard_gate' && gate.state === 'fail')
  if (hardFail.length) return result('no_verified_match', `硬性门槛失败：${failedKeys(hardFail)}`)

  const hardUnknown = gates.filter((gate) => gate.criticality === 'hard_gate' && gate.state === 'unknown')
  if (hardUnknown.length) return result('insufficient_data', `硬性门槛缺值、缺出处或资料冲突：${failedKeys(hardUnknown)}`)

  const pinFail = gates.filter((gate) => gate.pinToPinRequired && gate.state === 'fail')
  if (pinFail.length) return result('potential_functional_alternative', `需重新设计或调整：${failedKeys(pinFail)}`)

  const pinUnknown = gates.filter((gate) => gate.pinToPinRequired && gate.state === 'unknown')
  if (pinUnknown.length) return result('insufficient_data', `板级验证所需字段缺失：${failedKeys(pinUnknown)}`)

  const degradeFail = gates.filter((gate) => gate.criticality === 'degrading' && gate.state === 'fail')
  if (degradeFail.length) return result('potential_functional_alternative', `需重新设计或调整：${failedKeys(degradeFail)}`)

  const nonInfoUnknown = gates.filter((gate) => gate.criticality !== 'informative' && gate.state === 'unknown')
  if (nonInfoUnknown.length) return result('insufficient_data', `关键字段缺值、缺出处或资料冲突：${failedKeys(nonInfoUnknown)}`)

  return result('potential_pin_to_pin_candidate', '全部硬性门槛通过，仍需板级验证与人工审核')
}
