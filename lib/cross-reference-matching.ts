/* 跨品牌 eMMC 替代引擎的确定性规则内核。
   输入全部是调用方显式传入的、带出处的 typed 规格值；本模块不读数据库、不读 CMS、
   不猜料号、不编造规格。规划依据见 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/
   05_Matching_Engine/MATCHING_RULES.md 与 10_OpenSpec/.../cross-reference-domain/spec.md。

   三条硬边界：
   1. 每个字段必须同时有值与出处；缺值/缺出处/厂商冲突一律不计 Pass。
   2. 相似度、参数相同或单一项目通过都不产出 verified_for_specific_project。
   3. 不输出兼容百分比或单一分数，也不使用 drop-in / 兼容 / 即插即用这类措辞。 */

export const RULE_VERSION = 'emmc-mvp-2026-12-15'

export type EvidenceRef = {sourceId: string; locator?: string; revision?: string}
export type SpecValue<T> = {
  raw: string | null
  value: T | null
  evidence: EvidenceRef | null
  conflict?: boolean
}
export type VoltageProfile = {vcc: {min: number; max: number}; vccq: {min: number; max: number}}
export type TemperatureRange = {minC: number; maxC: number}

export type EmmcSpec = {
  partNumber: string
  normalizedPn: string
  category: SpecValue<string>
  capacityGb: SpecValue<number>
  interfaceModes: SpecValue<string[]>
  protocolVersion: SpecValue<string>
  packageCode: SpecValue<string>
  ballCount: SpecValue<number>
  ballMap: SpecValue<string>
  voltage: SpecValue<VoltageProfile>
  temperature: SpecValue<TemperatureRange>
  controller: SpecValue<string[]>
  lifecycle: 'active' | 'NRND' | 'EOL' | 'unknown'
  supplyStatus: 'confirmed' | 'on_request' | 'unavailable' | 'unknown'
}

export type ValidatedProject = {
  soc: string
  pcbRevision: string
  firmware: string
  temperature: string
  testEvidence: string
  reviewer: string
}

export type CandidateClass =
  | 'potential_pin_to_pin_candidate'
  | 'potential_functional_alternative'
  | 'verified_for_specific_project'
  | 'insufficient_data'
  | 'no_verified_match'

/* 客户可见文案固定为五个类别名，不含 drop-in / 兼容 / 即插即用 / 已验证替代 / 百分比。 */
export const CANDIDATE_LABELS: Record<CandidateClass, string> = {
  potential_pin_to_pin_candidate: '潜在 PIN 级候选（需板级验证）',
  potential_functional_alternative: '潜在功能替代（需调整设计）',
  verified_for_specific_project: '仅限特定项目验证通过',
  insufficient_data: '资料不足，无法判定',
  no_verified_match: '无足够证据支持替代'
}

type GateKey =
  | 'category' | 'capacity' | 'interfaceModes' | 'protocolVersion'
  | 'packageCode' | 'ballCount' | 'ballMap' | 'voltage' | 'temperature' | 'controller'
type GateState = 'pass' | 'fail' | 'unknown'
type GateResult = {key: GateKey; state: GateState}

export type Classification = {
  cls: CandidateClass
  reason: string
  scope?: string
  gates: GateResult[]
  basis: string[]
}

export type LifecycleFlags = {eol: boolean; nrnd: boolean; supplyUnknown: boolean}

export type RankedCandidate = {
  spec: EmmcSpec
  cls: CandidateClass
  scope?: string
  basis: string[]
  lifecycleFlags: LifecycleFlags
}

export type ExcludedCandidate = {spec: EmmcSpec; cls: CandidateClass; reason: string}

export type MatchResult = {
  reference: string
  ruleVersion: string
  candidates: RankedCandidate[]
  excluded: ExcludedCandidate[]
}

const sameSet = <T>(a: T[], b: T[]): boolean => {
  if (a.length !== b.length) return false
  const left = [...a].sort()
  const right = [...b].sort()
  return left.every((value, index) => value === right[index])
}

const sameValue = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return sameSet(a, b)
  if (a && b && typeof a === 'object' && typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b)
  return a === b
}

const distinct = <T>(items: T[]): T[] => [...new Set(items)]

/* 规范化：只接受印出来的单一值；出现第二种读法就返回 null 交人工，不挑一个。 */
export function normalizeCapacity(raw: string | null | undefined): number | null {
  if (!raw) return null
  const values: number[] = []
  for (const match of String(raw).matchAll(/(\d+(?:\.\d+)?)\s*(GB|Gb|MB|Mb)/g)) {
    const amount = Number(match[1])
    const factor = match[2] === 'GB' ? 1 : match[2] === 'Gb' ? 1 / 8 : match[2] === 'MB' ? 1 / 1024 : 1 / 8192
    values.push(amount * factor)
  }
  const unique = distinct(values)
  return unique.length === 1 ? unique[0] : null
}

export function normalizeTemperature(raw: string | null | undefined): TemperatureRange | null {
  if (!raw) return null
  const pairs: string[] = []
  for (const match of String(raw).matchAll(/(-?\d{1,3})\s*(?:°\s*)?C?\s*(?:~|to|-)\s*\+?(\d{1,3})/gi)) {
    pairs.push(`${Number(match[1])}:${Number(match[2])}`)
  }
  const unique = distinct(pairs)
  if (unique.length !== 1) return null
  const [minC, maxC] = unique[0].split(':').map(Number)
  return {minC: minC!, maxC: maxC!}
}

export function normalizeVoltage(raw: string | null | undefined): VoltageProfile | null {
  if (!raw) return null
  const text = String(raw)
  /* VCCQ 必须单列；正则里的 VCC 不会命中 VCCQ（Q 不是数字），两条轨各自只认印出的范围。 */
  const rail = (name: 'VCC' | 'VCCQ'): {min: number; max: number} | null => {
    const values: string[] = []
    for (const match of text.matchAll(new RegExp(`${name}\\s*(\\d+(?:\\.\\d+)?)\\s*-\\s*(\\d+(?:\\.\\d+)?)\\s*V`, 'gi'))) {
      values.push(`${Number(match[1])}:${Number(match[2])}`)
    }
    const unique = distinct(values)
    if (unique.length !== 1) return null
    const [min, max] = unique[0].split(':').map(Number)
    return {min: min!, max: max!}
  }
  const vcc = rail('VCC')
  const vccq = rail('VCCQ')
  if (!vcc || !vccq) return null
  return {vcc, vccq}
}

export function normalizeInterfaceModes(raw: string | null | undefined): string[] | null {
  if (!raw || /unknown/i.test(String(raw))) return null
  const modes = distinct(
    [...String(raw).matchAll(/\bHS\d{2,3}\b/gi)].map((m) => m[0].toUpperCase())
  )
  return modes.length ? modes : null
}

export function normalizeProtocolVersion(raw: string | null | undefined): string | null {
  if (!raw) return null
  const versions = distinct([...String(raw).matchAll(/\b\d+\.\d+\b/g)].map((m) => m[0]))
  return versions.length === 1 ? versions[0] : null
}

/* 原始码、规范化键、后缀分开保存；规范化只去掉分隔符，不吞后缀。 */
export function parsePartIdentity(raw: string | null | undefined): {raw: string; normalized: string; suffix: string | null} {
  const source = String(raw ?? '').trim()
  const dash = source.lastIndexOf('-')
  return {
    raw: source,
    suffix: dash >= 0 ? source.slice(dash + 1) : null,
    normalized: source.toUpperCase().replace(/[^A-Z0-9]/g, '')
  }
}

type RegistryEntry = {raw: string; aliases?: string[]}
export type PnResolution = {status: 'exact' | 'alias' | 'clarify' | 'request-datasheet'}

export function resolvePartNumber(raw: string | null | undefined, registry: RegistryEntry[]): PnResolution {
  const identity = parsePartIdentity(raw)
  if (!identity.normalized) return {status: 'request-datasheet'}

  const exact = registry.some((entry) => parsePartIdentity(entry.raw).normalized === identity.normalized)
  if (exact) return {status: 'exact'}

  const alias = registry.some((entry) =>
    (entry.aliases ?? []).some((value) => parsePartIdentity(value).normalized === identity.normalized)
  )
  if (alias) return {status: 'alias'}

  /* 只给了主码而库里存在多个不同后缀 → 要求澄清，绝不自动合并后缀。 */
  if (!identity.suffix) {
    const candidates = registry.filter((entry) =>
      parsePartIdentity(entry.raw).normalized.startsWith(identity.normalized)
    )
    if (candidates.length) return {status: 'clarify'}
  }
  return {status: 'request-datasheet'}
}

const stateOf = (ref: SpecValue<any> | undefined, cand: SpecValue<any> | undefined, equal: (a: any, b: any) => boolean = (a, b) => a === b): GateState => {
  if (!ref || !cand) return 'unknown'
  if (ref.conflict || cand.conflict) return 'unknown'
  if (ref.value == null || cand.value == null) return 'unknown'
  if (!ref.evidence || !cand.evidence) return 'unknown'
  return equal(ref.value, cand.value) ? 'pass' : 'fail'
}

const evaluateGates = (ref: EmmcSpec, cand: EmmcSpec): GateResult[] => {
  const gate = (key: GateKey, state: GateState): GateResult => ({key, state})
  return [
    gate('category', stateOf(ref.category, cand.category)),
    gate('capacity', stateOf(ref.capacityGb, cand.capacityGb)),
    gate('interfaceModes', stateOf(ref.interfaceModes, cand.interfaceModes, sameValue)),
    gate('protocolVersion', stateOf(ref.protocolVersion, cand.protocolVersion)),
    gate('packageCode', stateOf(ref.packageCode, cand.packageCode)),
    gate('ballCount', stateOf(ref.ballCount, cand.ballCount)),
    gate('ballMap', stateOf(ref.ballMap, cand.ballMap)),
    gate('voltage', stateOf(ref.voltage, cand.voltage, sameValue)),
    gate('temperature', stateOf(ref.temperature, cand.temperature, sameValue)),
    gate('controller', stateOf(ref.controller, cand.controller, sameValue)),
  ]
}

const completeProject = (project?: ValidatedProject): boolean => {
  if (!project) return false
  return [project.soc, project.pcbRevision, project.firmware, project.temperature, project.testEvidence, project.reviewer]
    .every((field) => typeof field === 'string' && field.trim().length > 0)
}

export function classifyCandidate(ref: EmmcSpec, cand: EmmcSpec, validatedProject?: ValidatedProject): Classification {
  const gates = evaluateGates(ref, cand)
  const basis = gates.map((g) => `gate:${g.key}=${g.state}`)
  const state = (key: GateKey): GateState => gates.find((g) => g.key === key)!.state
  const degradeKeys: GateKey[] = ['interfaceModes', 'protocolVersion', 'packageCode', 'ballCount', 'ballMap', 'voltage', 'temperature', 'controller']

  /* 品类不构成身份，直接排除；容量值不同是 blocking 失败。 */
  if (state('category') !== 'pass') {
    return {cls: 'no_verified_match', reason: '品类不一致或品类字段无出处，不能进入替代候选', gates, basis}
  }
  if (state('capacity') === 'fail') {
    return {cls: 'no_verified_match', reason: '容量不同，不能成立替代候选', gates, basis}
  }
  if (state('capacity') === 'unknown') {
    return {cls: 'insufficient_data', reason: '容量缺值、缺出处或厂商资料冲突', gates, basis}
  }
  if (degradeKeys.some((key) => state(key) === 'unknown')) {
    const missing = degradeKeys.filter((key) => state(key) === 'unknown').join(', ')
    return {cls: 'insufficient_data', reason: `关键字段缺值、缺出处或资料冲突：${missing}`, gates, basis}
  }
  if (degradeKeys.some((key) => state(key) === 'fail')) {
    const failed = degradeKeys.filter((key) => state(key) === 'fail').join(', ')
    return {cls: 'potential_functional_alternative', reason: `需重新设计或调整：${failed}`, gates, basis}
  }

  if (completeProject(validatedProject)) {
    const p = validatedProject!
    const scope = `仅在本项目配置下成立：SoC ${p.soc}；PCB ${p.pcbRevision}；固件 ${p.firmware}；温度 ${p.temperature}；证据 ${p.testEvidence}；审核 ${p.reviewer}`
    return {cls: 'verified_for_specific_project', reason: '具备限定到具体项目配置的审核证据', scope, gates, basis}
  }
  return {cls: 'potential_pin_to_pin_candidate', reason: '全部硬性门槛通过，仍需板级验证', gates, basis}
}

const lifecycleFlags = (spec: EmmcSpec): LifecycleFlags => ({
  eol: spec.lifecycle === 'EOL',
  nrnd: spec.lifecycle === 'NRND',
  supplyUnknown: spec.supplyStatus === 'unknown' || spec.supplyStatus === 'unavailable'
})

export function evaluateMatch(input: {
  reference: EmmcSpec
  candidates: EmmcSpec[]
  validatedProjects?: Record<string, ValidatedProject>
}): MatchResult {
  const candidates: RankedCandidate[] = []
  const excluded: ExcludedCandidate[] = []

  for (const cand of input.candidates) {
    const verdict = classifyCandidate(input.reference, cand, input.validatedProjects?.[cand.normalizedPn])
    if (verdict.cls === 'no_verified_match' || verdict.cls === 'insufficient_data') {
      excluded.push({spec: cand, cls: verdict.cls, reason: verdict.reason})
      continue
    }
    candidates.push({
      spec: cand,
      cls: verdict.cls,
      scope: verdict.scope,
      basis: verdict.basis,
      lifecycleFlags: lifecycleFlags(cand)
    })
  }

  candidates.sort((a, b) => a.spec.normalizedPn.localeCompare(b.spec.normalizedPn))
  return {reference: input.reference.normalizedPn, ruleVersion: RULE_VERSION, candidates, excluded}
}
