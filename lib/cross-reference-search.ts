/* Storage Cross-Reference V1 的纯函数内核：料号归一、来源/授权/发布门、按品类三态对比、
   候选排序、双向搜索响应与生命周期/历史状态标记。不读数据库、不抓取外部数据、不编造参数。 */

import {
  normalizeCapacity,
  normalizeInterfaceModes,
  normalizeProtocolVersion,
  normalizeTemperature,
  normalizeVoltage,
} from './cross-reference-matching'

export const CROSS_REFERENCE_RULE_VERSION = 'cross-reference-v1-2026-12-16'

export const PUBLIC_CATEGORIES = ['eMMC', 'SPI NAND'] as const
export const INTERNAL_TEST_CATEGORIES = ['UFS'] as const
export const COMPETITOR_BRANDS = ['Micron', 'Samsung', 'SK hynix'] as const

export type Verdict = 'match' | 'differs' | 'unknown'
export type MatchSummary = 'parameter_consistent' | 'differences_present' | 'insufficient_data'
export type ReviewStatus =
  | 'candidate'
  | 'parameter_checked'
  | 'engineering_review'
  | 'approved'
  | 'rejected'

const REVIEW_RANK: Record<ReviewStatus, number> = {
  rejected: -1,
  candidate: 1,
  parameter_checked: 2,
  engineering_review: 3,
  approved: 4,
}

const FIELD_KEYS_BY_CATEGORY: Record<string, string[]> = {
  eMMC: [
    'capacity', 'protocol', 'interface', 'busWidth', 'package', 'voltage', 'temperature',
    'sequentialRead', 'sequentialWrite', 'randomReadIops', 'randomWriteIops',
    'sustainedPerformance', 'nandFlash', 'componentConfiguration', 'reliability',
    'bootPartition', 'rpmb',
  ],
  'SPI NAND': [
    'capacity', 'interface', 'voltage', 'temperature', 'package', 'dataRate', 'nandFlash',
    'componentConfiguration', 'pageSize', 'blockSize', 'planeConfiguration', 'eccCapability',
    'eccRequirement', 'badBlockManagement', 'endurance', 'commandCompatibility',
  ],
  UFS: ['capacity', 'interface', 'protocol', 'temperature', 'package', 'voltage', 'dataRate'],
}

export const SPEC_KEYS = [
  'capacity',
  'interface',
  'protocol',
  'temperature',
  'package',
  'voltage',
  'dimensions',
  'dataRate',
  'nandFlash',
  'busWidth',
  'componentConfiguration',
  'sequentialRead',
  'sequentialWrite',
  'randomReadIops',
  'randomWriteIops',
  'sustainedPerformance',
  'reliability',
  'bootPartition',
  'rpmb',
  'emmcClass',
  'pinCount',
  'pageSize',
  'blockSize',
  'planeConfiguration',
  'eccCapability',
  'eccRequirement',
  'badBlockManagement',
  'endurance',
  'commandCompatibility',
] as const

export type CompetitorPartLike = {
  id?: number | string
  brand?: string | null
  modelNumber?: string | null
  normalizedKey?: string | null
  category?: string | null
  capacity?: string | null
  interface?: string | null
  protocol?: string | null
  temperature?: string | null
  package?: string | null
  voltage?: string | null
  dimensions?: string | null
  dataRate?: string | null
  nandFlash?: string | null
  busWidth?: string | null
  componentConfiguration?: string | null
  sequentialRead?: string | null
  sequentialWrite?: string | null
  randomReadIops?: string | null
  randomWriteIops?: string | null
  sustainedPerformance?: string | null
  reliability?: string | null
  bootPartition?: string | null
  rpmb?: string | null
  emmcClass?: string | null
  pinCount?: string | null
  pageSize?: string | null
  blockSize?: string | null
  planeConfiguration?: string | null
  eccCapability?: string | null
  eccRequirement?: string | null
  badBlockManagement?: string | null
  endurance?: string | null
  commandCompatibility?: string | null
  lifecycle?: string | null
  historicalStatus?: string | null
  sourceType?: string | null
  sourceName?: string | null
  sourceUrl?: string | null
  sourceDocumentVersion?: string | null
  collectedAt?: string | null
  verificationStatus?: string | null
  verifiedBy?: string | null
  verifiedAt?: string | null
  publishedBy?: string | null
  publishedAt?: string | null
  rightsStatus?: string | null
  permittedUse?: string[] | null
  accessScope?: string | null
  retentionPolicy?: string | null
  publicationStatus?: string | null
  notes?: string | null
  [key: string]: unknown
}

export type OwnProductLike = {
  id?: number | string
  modelNumber?: string | null
  name?: string | null
  slug?: string | null
  category?: string | null
  publicationStatus?: string | null
  isSample?: boolean | null
  specificationsConfirmed?: boolean | null
  recordType?: string | null
  capacity?: string | null
  interface?: string | null
  protocol?: string | null
  temperature?: string | null
  package?: string | null
  voltage?: string | null
  dimensions?: string | null
  dataRate?: string | null
  nandFlash?: string | null
  busWidth?: string | null
  componentConfiguration?: string | null
  sequentialRead?: string | null
  sequentialWrite?: string | null
  randomReadIops?: string | null
  randomWriteIops?: string | null
  sustainedPerformance?: string | null
  reliability?: string | null
  bootPartition?: string | null
  rpmb?: string | null
  emmcClass?: string | null
  pinCount?: string | null
  pageSize?: string | null
  blockSize?: string | null
  planeConfiguration?: string | null
  eccCapability?: string | null
  eccRequirement?: string | null
  badBlockManagement?: string | null
  endurance?: string | null
  commandCompatibility?: string | null
  datasheets?: {title: string; url: string}[]
}

export type CandidateRelationLike = {
  id?: number | string
  competitorPart?: unknown
  fundamentalProduct?: unknown
  reviewStatus?: string | null
  publicationStatus?: string | null
  note?: string | null
  sortOrder?: number | null
}

export type FieldView = {
  key: string
  targetValue: string
  candidateValue: string
  verdict: Verdict
}

export type CompareOutcome = {
  ruleVersion: string
  categoryDiffers: boolean
  fields: FieldView[]
  differences: string[]
  unknowns: string[]
  summary: MatchSummary
}

export type PublicCompetitorView = {
  brand: string
  modelNumber: string
  category: string
  specs: Record<(typeof SPEC_KEYS)[number], string>
  lifecycle: string
  historicalStatus: string
  historical: boolean
  eol: boolean
  source: {
    name: string
    url: string
    documentVersion: string
    collectedAt: string
    verifiedAt: string
  }
}

export type PublicOwnProductView = {
  modelNumber: string
  name: string
  category: string
  href: string
  specs: Record<(typeof SPEC_KEYS)[number], string>
  datasheets: {title: string; url: string}[]
}

export type CandidateView = {
  relationId: number | string | null
  ownProduct: PublicOwnProductView
  reviewStatus: ReviewStatus
  summary: MatchSummary
  fields: FieldView[]
  differences: string[]
  unknowns: string[]
  note: string
  ruleVersion: string
}

export type BenchmarkView = {
  competitor: PublicCompetitorView
  reviewStatus: ReviewStatus
  summary: MatchSummary
  fields: FieldView[]
  differences: string[]
  unknowns: string[]
  note: string
  ruleVersion: string
}

export type SearchResponse =
  | {status: 'empty'; direction: 'none'; query: ''; ruleVersion: string}
  | {status: 'not_found'; direction: 'none' | 'competitor-to-own' | 'own-to-competitor'; query: string; ruleVersion: string}
  | {status: 'ok'; direction: 'competitor-to-own'; query: string; ruleVersion: string; competitor: PublicCompetitorView; candidates: CandidateView[]}
  | {status: 'ok'; direction: 'own-to-competitor'; query: string; ruleVersion: string; ownProduct: PublicOwnProductView; benchmarks: BenchmarkView[]}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const has = (value: unknown): boolean => text(value).length > 0

export function normalizeModelNumber(raw: string | null | undefined): string {
  return String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function normalizeCompetitorKey(brand: string | null | undefined, modelNumber: string | null | undefined): string | null {
  const owner = text(brand)
  const compact = normalizeModelNumber(modelNumber)
  if (!owner || !compact) return null
  return `${owner.toLowerCase()}:${compact}`
}

export function competitorPublishProblems(part: CompetitorPartLike): string[] {
  const problems: string[] = []
  const missing = [
    'brand',
    'modelNumber',
    'category',
    'sourceType',
    'sourceName',
    'sourceUrl',
    'sourceDocumentVersion',
    'collectedAt',
    'verificationStatus',
    'verifiedBy',
    'verifiedAt',
    'publishedBy',
    'publishedAt',
    'rightsStatus',
    'accessScope',
    'retentionPolicy',
    'historicalStatus',
    'lifecycle',
  ].filter((field) => !has(part[field]))
  for (const field of missing) problems.push(`${field} 不能为空`)

  if (has(part.sourceUrl) && !/^https?:\/\//i.test(text(part.sourceUrl))) problems.push('sourceUrl 必须是 http(s) 链接')
  if (has(part.brand) && !(COMPETITOR_BRANDS as readonly string[]).includes(text(part.brand))) {
    problems.push('brand 不在首批批准品牌列表内')
  }
  if (has(part.category) && !(PUBLIC_CATEGORIES as readonly string[]).includes(text(part.category))) {
    problems.push('category 不在公开启用品类（eMMC / SPI NAND）内')
  }
  if (has(part.verificationStatus) && part.verificationStatus !== 'source_checked') {
    problems.push('verificationStatus 必须为 source_checked')
  }
  if (has(part.rightsStatus) && part.rightsStatus !== 'approved') {
    problems.push('rightsStatus 必须为 approved')
  }
  const uses = Array.isArray(part.permittedUse) ? part.permittedUse : []
  if (!uses.includes('public_display')) problems.push('permittedUse 必须包含 public_display')
  if (part.historicalStatus === 'historical' && part.lifecycle === 'active') {
    problems.push('历史资料不得标记为 active（现役）')
  }

  return problems
}

export function isPublicCompetitorPart(part: CompetitorPartLike): boolean {
  return part.publicationStatus === 'published' && competitorPublishProblems(part).length === 0
}

export function isEligibleOwnProduct(product: OwnProductLike): boolean {
  return (
    product.publicationStatus === 'published' &&
    product.isSample !== true &&
    product.specificationsConfirmed === true &&
    has(product.modelNumber) &&
    product.recordType === 'model' &&
    typeof product.category === 'string' &&
    (PUBLIC_CATEGORIES as readonly string[]).includes(product.category)
  )
}

export function isInternalTestOwnProduct(product: OwnProductLike): boolean {
  return (
    product.publicationStatus === 'published' &&
    product.isSample !== true &&
    product.specificationsConfirmed === true &&
    has(product.modelNumber) &&
    product.recordType === 'model' &&
    typeof product.category === 'string' &&
    (INTERNAL_TEST_CATEGORIES as readonly string[]).includes(product.category)
  )
}

const voltageForCompare = (value: string): string | null => {
  const paired = normalizeVoltage(value)
  if (paired) return `${paired.vcc.min}-${paired.vcc.max}:${paired.vccq.min}-${paired.vccq.max}`
  const rails = [...value.matchAll(/(\d+(?:\.\d+)?)\s*V\b/gi)]
    .map((match) => Number(match[1]))
    .sort((a, b) => a - b)
  return rails.length ? rails.join(',') : null
}

const normalizePackage = (value: string): string | null => {
  const t = value.trim().toUpperCase().replace(/\s+/g, ' ')
  if (!t || /^UNKNOWN$/.test(t)) return null
  const leading = t.match(/(FBGA|BGA|WSON|TSOP|LGA|SOP|DFN)\s*[- ]?\s*(\d+)/)
  if (leading) return `${leading[1]}:${leading[2]}`
  const trailing = t.match(/(\d+)\s*[- ]?\s*(FBGA|BGA|WSON|TSOP|LGA|SOP|DFN)/)
  if (trailing) return `${trailing[2]}:${trailing[1]}`
  return t.replace(/[\s-]+/g, '')
}

const normalizeInterface = (value: string): string | null => {
  const modes = normalizeInterfaceModes(value)
  if (modes) return [...modes].sort().join(',')
  const spi = value.match(/SPI\s*((?:x\d+)(?:\s*\/\s*x\d+)*)/i)
  if (spi) {
    const lanes = [...new Set(spi[1].split('/').map((item) => item.trim().toLowerCase()))].sort()
    return `SPI:${lanes.join(',')}`
  }
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, ' ')
  return cleaned || null
}

const normalizeProtocol = (value: string): string | null => {
  const version = normalizeProtocolVersion(value)
  return version ? `v${version}` : value.trim().toUpperCase().replace(/\s+/g, ' ')
}

const numericText = (value: string): string | null => {
  const match = value.match(/\d+(?:\.\d+)?/)
  return match ? String(Number(match[0])) : value.trim().toUpperCase().replace(/\s+/g, ' ')
}

const NORMALIZERS: Record<string, (value: string) => string | null> = {
  capacity: (value) => {
    const n = normalizeCapacity(value)
    return n == null ? null : String(n)
  },
  interface: normalizeInterface,
  protocol: normalizeProtocol,
  temperature: (value) => {
    const range = normalizeTemperature(value)
    return range ? `${range.minC}:${range.maxC}` : null
  },
  package: normalizePackage,
  voltage: voltageForCompare,
  dimensions: (value) => value.trim().toUpperCase().replace(/\s+/g, ''),
  dataRate: (value) => value.trim().toUpperCase().replace(/\s+/g, ''),
  nandFlash: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  componentConfiguration: (value) => value.trim().toUpperCase().replace(/\s+/g, ''),
  sequentialRead: numericText,
  sequentialWrite: numericText,
  randomReadIops: numericText,
  randomWriteIops: numericText,
  emmcClass: numericText,
  sustainedPerformance: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  reliability: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  bootPartition: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  rpmb: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  pinCount: numericText,
  pageSize: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  blockSize: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  planeConfiguration: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  eccCapability: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  eccRequirement: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  badBlockManagement: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  endurance: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
  commandCompatibility: (value) => value.trim().toUpperCase().replace(/\s+/g, ' '),
}

const normalizeSpecValue = (key: string, value: unknown): string | null => {
  const raw = text(value)
  if (!raw || /^unknown$/i.test(raw)) return null
  const normalizer = NORMALIZERS[key]
  if (normalizer) return normalizer(raw)
  return raw.toUpperCase()
}

const rawSpec = (record: Record<string, unknown>, key: string): string => text(record[key])

const specRecord = (record: CompetitorPartLike | OwnProductLike): Record<(typeof SPEC_KEYS)[number], string> => {
  const source = record as Record<string, unknown>
  const out = {} as Record<(typeof SPEC_KEYS)[number], string>
  for (const key of SPEC_KEYS) out[key] = rawSpec(source, key)
  return out
}

export function compareCrossReference(competitor: CompetitorPartLike, ownProduct: OwnProductLike): CompareOutcome {
  const targetCategory = text(competitor.category)
  const candidateCategory = text(ownProduct.category)
  if (targetCategory !== candidateCategory) {
    return {
      ruleVersion: CROSS_REFERENCE_RULE_VERSION,
      categoryDiffers: true,
      fields: [],
      differences: [],
      unknowns: [],
      summary: 'insufficient_data',
    }
  }

  const keys = FIELD_KEYS_BY_CATEGORY[targetCategory] ?? []
  const fields: FieldView[] = keys.map((key) => {
    const targetRaw = rawSpec(competitor as Record<string, unknown>, key)
    const candidateRaw = rawSpec(ownProduct as Record<string, unknown>, key)
    const targetNorm = normalizeSpecValue(key, targetRaw)
    const candidateNorm = normalizeSpecValue(key, candidateRaw)
    let verdict: Verdict
    if (targetNorm == null || candidateNorm == null) verdict = 'unknown'
    else verdict = targetNorm === candidateNorm ? 'match' : 'differs'
    return {key, targetValue: targetRaw, candidateValue: candidateRaw, verdict}
  })
  const differences = fields.filter((f) => f.verdict === 'differs').map((f) => f.key)
  const unknowns = fields.filter((f) => f.verdict === 'unknown').map((f) => f.key)
  const summary: MatchSummary = differences.length
    ? 'differences_present'
    : unknowns.length
      ? 'insufficient_data'
      : 'parameter_consistent'

  return {
    ruleVersion: CROSS_REFERENCE_RULE_VERSION,
    categoryDiffers: false,
    fields,
    differences,
    unknowns,
    summary,
  }
}

const refId = (value: unknown): string | null => {
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as {id?: unknown}).id
    return id == null ? null : String(id)
  }
  return value == null ? null : String(value)
}

const isReviewStatus = (value: unknown): value is ReviewStatus =>
  typeof value === 'string' && value in REVIEW_RANK

const publicCompetitorView = (part: CompetitorPartLike): PublicCompetitorView => {
  const historicalStatus = text(part.historicalStatus) || 'unknown'
  const lifecycle = text(part.lifecycle) || 'unknown'
  return {
    brand: text(part.brand),
    modelNumber: text(part.modelNumber),
    category: text(part.category),
    specs: specRecord(part),
    lifecycle,
    historicalStatus,
    historical: historicalStatus === 'historical' || historicalStatus === 'verify_lifecycle',
    eol: lifecycle === 'eol' || lifecycle === 'discontinued',
    source: {
      name: text(part.sourceName),
      url: text(part.sourceUrl),
      documentVersion: text(part.sourceDocumentVersion),
      collectedAt: text(part.collectedAt),
      verifiedAt: text(part.verifiedAt),
    },
  }
}

const publicOwnProductView = (product: OwnProductLike): PublicOwnProductView => {
  const slug = text(product.slug)
  const modelNumber = text(product.modelNumber)
  return {
    modelNumber,
    name: text(product.name) || modelNumber,
    category: text(product.category),
    href: slug ? `/products/${encodeURIComponent(slug)}` : '',
    specs: specRecord(product),
    datasheets: Array.isArray(product.datasheets)
      ? product.datasheets.filter((doc) => has(doc?.title) && has(doc?.url))
      : [],
  }
}

const relationComparator = (
  a: {summary: MatchSummary; differences: string[]; unknowns: string[]; reviewStatus: ReviewStatus; sortOrder: number; modelNumber: string},
  b: {summary: MatchSummary; differences: string[]; unknowns: string[]; reviewStatus: ReviewStatus; sortOrder: number; modelNumber: string}
): number => {
  if (a.differences.length !== b.differences.length) return a.differences.length - b.differences.length
  if (a.unknowns.length !== b.unknowns.length) return a.unknowns.length - b.unknowns.length
  const rankDiff = REVIEW_RANK[b.reviewStatus] - REVIEW_RANK[a.reviewStatus]
  if (rankDiff !== 0) return rankDiff
  if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
  return a.modelNumber.localeCompare(b.modelNumber)
}

export type CrossReferenceSearchInput = {
  query: string
  direction?: 'competitor-to-own' | 'own-to-competitor' | null
  competitorParts: CompetitorPartLike[]
  ownProducts: OwnProductLike[]
  candidates: CandidateRelationLike[]
}

export function searchCrossReferenceData(input: CrossReferenceSearchInput): SearchResponse {
  const rawQuery = text(input.query)
  const q = rawQuery.slice(0, 160)
  if (!q) return {status: 'empty', direction: 'none', query: '', ruleVersion: CROSS_REFERENCE_RULE_VERSION}

  const qCompact = normalizeModelNumber(q)
  const publicCompetitors = input.competitorParts.filter(isPublicCompetitorPart)
  const publicOwn = input.ownProducts.filter(isEligibleOwnProduct)

  const matchedCompetitor = publicCompetitors.find((part) => normalizeModelNumber(part.modelNumber) === qCompact) ?? null
  const matchedOwn = publicOwn.find((product) => normalizeModelNumber(product.modelNumber) === qCompact) ?? null

  const requested = input.direction
  let direction: 'none' | 'competitor-to-own' | 'own-to-competitor'
  if (requested === 'competitor-to-own') direction = requested
  else if (requested === 'own-to-competitor') direction = requested
  else if (matchedCompetitor) direction = 'competitor-to-own'
  else if (matchedOwn) direction = 'own-to-competitor'
  else direction = 'none'

  if (direction === 'competitor-to-own') {
    if (!matchedCompetitor) {
      return {status: 'not_found', direction, query: q, ruleVersion: CROSS_REFERENCE_RULE_VERSION}
    }
    const competitorMap = new Map<string, CompetitorPartLike>()
    for (const part of publicCompetitors) {
      const id = refId(part.id)
      if (id != null) competitorMap.set(id, part)
    }
    const ownMap = new Map<string, OwnProductLike>()
    for (const product of publicOwn) {
      const id = refId(product.id)
      if (id != null) ownMap.set(id, product)
    }
    const targetId = refId(matchedCompetitor.id)
    const targetCategory = text(matchedCompetitor.category)

    const rows = input.candidates
      .filter((rel) => rel.publicationStatus === 'published')
      .filter((rel) => targetId != null && refId(rel.competitorPart) === targetId)
      .map((rel) => {
        const status = rel.reviewStatus
        if (!isReviewStatus(status) || status === 'rejected') return null
        const competitor = competitorMap.get(refId(rel.competitorPart) ?? '')
        const ownProduct = ownMap.get(refId(rel.fundamentalProduct) ?? '')
        if (!competitor || !ownProduct) return null
        if (text(competitor.category) !== text(ownProduct.category)) return null
        if (text(ownProduct.category) !== targetCategory) return null
        const compared = compareCrossReference(competitor, ownProduct)
        if (compared.categoryDiffers) return null
        const view: CandidateView = {
          relationId: rel.id ?? null,
          ownProduct: publicOwnProductView(ownProduct),
          reviewStatus: status,
          summary: compared.summary,
          fields: compared.fields,
          differences: compared.differences,
          unknowns: compared.unknowns,
          note: text(rel.note),
          ruleVersion: CROSS_REFERENCE_RULE_VERSION,
        }
        return {view, sortOrder: typeof rel.sortOrder === 'number' ? rel.sortOrder : 0}
      })
      .filter((row): row is {view: CandidateView; sortOrder: number} => row != null)

    rows.sort((a, b) => relationComparator(
      {...a.view, sortOrder: a.sortOrder, modelNumber: a.view.ownProduct.modelNumber},
      {...b.view, sortOrder: b.sortOrder, modelNumber: b.view.ownProduct.modelNumber}
    ))

    return {
      status: 'ok',
      direction: 'competitor-to-own',
      query: q,
      ruleVersion: CROSS_REFERENCE_RULE_VERSION,
      competitor: publicCompetitorView(matchedCompetitor),
      candidates: rows.map((row) => row.view),
    }
  }

  if (direction === 'own-to-competitor') {
    if (!matchedOwn) {
      return {status: 'not_found', direction, query: q, ruleVersion: CROSS_REFERENCE_RULE_VERSION}
    }
    const competitorMap = new Map<string, CompetitorPartLike>()
    for (const part of publicCompetitors) {
      const id = refId(part.id)
      if (id != null) competitorMap.set(id, part)
    }
    const targetId = refId(matchedOwn.id)
    const targetCategory = text(matchedOwn.category)

    const rows = input.candidates
      .filter((rel) => rel.publicationStatus === 'published')
      .filter((rel) => targetId != null && refId(rel.fundamentalProduct) === targetId)
      .map((rel) => {
        const status = rel.reviewStatus
        if (!isReviewStatus(status) || status === 'rejected') return null
        const competitor = competitorMap.get(refId(rel.competitorPart) ?? '')
        if (!competitor) return null
        if (text(competitor.category) !== targetCategory) return null
        const compared = compareCrossReference(competitor, matchedOwn)
        if (compared.categoryDiffers) return null
        const view: BenchmarkView = {
          competitor: publicCompetitorView(competitor),
          reviewStatus: status,
          summary: compared.summary,
          fields: compared.fields,
          differences: compared.differences,
          unknowns: compared.unknowns,
          note: text(rel.note),
          ruleVersion: CROSS_REFERENCE_RULE_VERSION,
        }
        return {view, sortOrder: typeof rel.sortOrder === 'number' ? rel.sortOrder : 0}
      })
      .filter((row): row is {view: BenchmarkView; sortOrder: number} => row != null)

    rows.sort((a, b) => relationComparator(
      {...a.view, sortOrder: a.sortOrder, modelNumber: a.view.competitor.modelNumber},
      {...b.view, sortOrder: b.sortOrder, modelNumber: b.view.competitor.modelNumber}
    ))

    return {
      status: 'ok',
      direction: 'own-to-competitor',
      query: q,
      ruleVersion: CROSS_REFERENCE_RULE_VERSION,
      ownProduct: publicOwnProductView(matchedOwn),
      benchmarks: rows.map((row) => row.view),
    }
  }

  return {status: 'not_found', direction: 'none', query: q, ruleVersion: CROSS_REFERENCE_RULE_VERSION}
}
