import type {CrossBrandPart, Product} from '@/payload-types'

/* 选型中心的匹配层只做「识别」和「陈列」，不判断替代或兼容：
   料号完全相同才算精确匹配；前缀、后缀、编辑距离和参数命中一律标注为参考。 */

export type SelectionSource = 'foresee' | 'cross'

export type SelectionRow = {
  key: string
  source: SelectionSource
  brand: string
  modelNumber: string
  name: string
  category: string
  capacity?: string | null
  interface?: string | null
  protocol?: string | null
  temperature?: string | null
  package?: string | null
  voltage?: string | null
  dimensions?: string | null
  dataRate?: string | null
  nandFlash?: string | null
  applications?: string[] | null
  datasheetUrl?: string | null
  sourceUrl?: string | null
  notes?: string | null
  verified: boolean
  specConfirmed: boolean
  hasPartNumber: boolean
  productId?: number
  href?: string
  keywords?: string
}

export type SimilarReason = 'prefix' | 'close'

export type SimilarCandidate = {
  row: SelectionRow
  reason: SimilarReason
  score: number
}

export type SelectionState =
  | 'idle'
  | 'exact'
  | 'similar'
  | 'cross-exact'
  | 'cross-missing'
  | 'keyword'
  | 'brand'
  | 'none'

export type ParsedRequirement = {
  category?: string
  capacity?: string
  interfaceHint?: string
  temperatureHint?: string
  tokens: string[]
}

export type SelectionMatch = {
  state: SelectionState
  query: string
  parsed: ParsedRequirement
  brand: string | null
  normalized: string
  exact?: SelectionRow
  similar: SimilarCandidate[]
  keywordRows: SelectionRow[]
  brandRows: SelectionRow[]
}

export type QueryDiff = {
  field: 'capacity' | 'interface' | 'temperature' | 'package'
  target: string
  candidate: string
  same: boolean | null
}

export function normalizePartNumber(value?: string | null) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

const normalizeCapacity = (value?: string | null) => normalizePartNumber(value)

const BRAND_ALIASES: Record<string, string[]> = {
  FORESEE: ['foresee', 'longsys', '江波龙', '芯存', '芯存科技'],
  Samsung: ['samsung', '三星'],
  Kioxia: ['kioxia', 'toshiba', '铠侠', '东芝'],
  Micron: ['micron', '美光'],
  'SK hynix': ['sk hynix', 'skhynix', 'hynix', '海力士'],
  'SanDisk / WD': ['sandisk', 'western digital', 'wd', '闪迪', '西部数据'],
  YMTC: ['ymtc', '长江存储'],
  Winbond: ['winbond', '华邦'],
  Macronix: ['macronix', '旺宏'],
  Other: ['other', '其他'],
}

type BrandRule = {brand: string; words: RegExp; prefixes: string[]}

// 前缀只用于提示「疑似品牌」；真正是否收录仍以数据库料号为准。
const BRAND_RULES: BrandRule[] = [
  {brand: 'FORESEE', words: /foresee|longsys|江波龙|芯存/i, prefixes: ['FEM', 'FEU', 'F35', 'FNM', 'FL5', 'FP4']},
  {brand: 'Samsung', words: /samsung|三星/i, prefixes: ['KLM', 'KLU', 'K9', 'K3', 'K4', 'KM']},
  {brand: 'Kioxia', words: /kioxia|toshiba|铠侠|东芝/i, prefixes: ['THG', 'TH5', 'TH8', 'THN', 'TC5', 'TCB']},
  {brand: 'Micron', words: /micron|美光/i, prefixes: ['MTF', 'MT2', 'MT']},
  {brand: 'SK hynix', words: /sk\s*hynix|hynix|海力士/i, prefixes: ['H9', 'H2', 'H5', 'H26']},
  {brand: 'SanDisk / WD', words: /sandisk|western\s*digital|闪迪|西部数据/i, prefixes: ['SDIN', 'SD']},
  {brand: 'YMTC', words: /ymtc|长江存储/i, prefixes: ['YMN', 'YMTC']},
  {brand: 'Winbond', words: /winbond|华邦/i, prefixes: ['W25', 'W29', 'W7']},
  {brand: 'Macronix', words: /macronix|旺宏/i, prefixes: ['MX25', 'MX30', 'MX6']},
]

export function detectBrand(query: string): {brand: string | null; confident: boolean} {
  const text = query.trim()
  if (!text) return {brand: null, confident: false}
  for (const rule of BRAND_RULES) {
    if (rule.words.test(text)) return {brand: rule.brand, confident: true}
  }
  const compact = normalizePartNumber(text)
  if (compact.length >= 5) {
    for (const rule of BRAND_RULES) {
      if (rule.prefixes.some(prefix => compact.startsWith(prefix))) return {brand: rule.brand, confident: true}
    }
  }
  return {brand: null, confident: false}
}

export function isBrandOnly(query: string, brand: string | null) {
  if (!brand) return false
  const raw = query.trim().toLowerCase()
  return (BRAND_ALIASES[brand] || []).some(alias => raw === alias || (normalizePartNumber(raw).length >= 4 && normalizePartNumber(raw) === normalizePartNumber(alias)))
}

const CATEGORY_RULES: Array<[string, RegExp]> = [
  ['SPI NAND', /\bspi[\s-]*nand\b/i],
  ['Parallel NAND', /\b(parallel[\s-]*nand|nand\s*flash)\b/i],
  ['eMMC', /\be[\s-]?mmc\b/i],
  ['UFS', /\bufs\b/i],
  ['LPDDR', /\blpddr\s*[45]?x?\b/i],
  ['ePOP', /\be[\s-]?pop\b/i],
]

function parseTemperature(text: string): string | undefined {
  const range = text.match(/-?\d{2,3}\s*(?:°\s*c|℃)?\s*(?:~|～|至|to)\s*\+?\d{2,3}\s*(?:°\s*c|℃)?/i)
  if (range) return range[0].replace(/\s+/g, ' ').trim()
  if (/车规|automotive|aec[\s-]*q100/i.test(text)) return 'automotive'
  if (/工业|industrial/i.test(text)) return 'industrial'
  if (/商业|commercial|consumer|消费/i.test(text)) return 'commercial'
  return undefined
}

function parseCapacity(text: string): string | undefined {
  const match = text.match(/(\d+(?:\.\d+)?)\s*(tb|gb|mb)\b/i)
  if (!match) return undefined
  const unit = match[2]
  const canonical = unit.toLowerCase() === 'tb' ? 'TB' : unit.toLowerCase() === 'mb' ? (unit === 'Mb' ? 'Mb' : 'MB') : unit === 'Gb' ? 'Gb' : 'GB'
  return `${match[1]}${canonical}`
}

function parseInterface(text: string): string | undefined {
  const match = text.match(/\b(hs400|hs200|gear\s*[1-4]|ufs\s*[34](?:\.\d)?|e[\s-]?mmc\s*[45](?:\.\d)?|lpddr\s*[45]x?)\b/i)
  return match ? match[0].replace(/\s+/g, ' ').toUpperCase().replace('EMMC', 'eMMC').replace('UFS', 'UFS').replace('LPDDR', 'LPDDR') : undefined
}

export function parseRequirement(query: string): ParsedRequirement {
  const text = query.trim()
  const category = CATEGORY_RULES.find(([, pattern]) => pattern.test(text))?.[0]
  return {
    category,
    capacity: parseCapacity(text),
    interfaceHint: parseInterface(text),
    temperatureHint: parseTemperature(text),
    tokens: [...new Set(text.toLowerCase().split(/[\s,，;；/|]+/).map(token => token.trim()).filter(Boolean))],
  }
}

export function looksLikePartNumber(query: string) {
  const first = query.trim().split(/\s+/)[0] || ''
  const compact = normalizePartNumber(first)
  if (compact.length < 5 || !/[A-Z]/.test(compact) || !/\d/.test(compact)) return false
  if (/^(EMMC|UFS|LPDDR|EPOP|SPINAND|NAND|HS400|HS200|GEAR[1-4])\d*$/.test(compact)) return false
  return true
}

function editDistance(a: string, b: string, limit = 2) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let previous = Array.from({length: b.length + 1}, (_, index) => index)
  for (let row = 1; row <= a.length; row++) {
    const current = [row]
    let rowMin = current[0]
    for (let column = 1; column <= b.length; column++) {
      const cost = a[row - 1] === b[column - 1] ? 0 : 1
      const value = Math.min(previous[column] + 1, current[column - 1] + 1, previous[column - 1] + cost)
      current.push(value)
      if (value < rowMin) rowMin = value
    }
    if (rowMin > limit) return limit + 1
    previous = current
  }
  return previous[b.length]
}

function commonPrefix(a: string, b: string) {
  let index = 0
  while (index < a.length && index < b.length && a[index] === b[index]) index++
  return index
}

function modelReason(query: string, candidate: string): {reason: SimilarReason; score: number} | null {
  if (!query || !candidate || query === candidate) return null
  if (query.length >= 4 && candidate.startsWith(query)) return {reason: 'prefix', score: 100 - Math.min(candidate.length - query.length, 20)}
  if (candidate.length >= 4 && query.startsWith(candidate)) return {reason: 'prefix', score: 94 - Math.min(query.length - candidate.length, 20)}
  if (query.length >= 6 && candidate.length >= 6) {
    const distance = editDistance(query, candidate, 2)
    if (distance <= 2) return {reason: 'close', score: 88 - distance * 7}
  }
  const shared = commonPrefix(query, candidate)
  if (shared >= 6) return {reason: 'prefix', score: 62 + Math.min(shared, 14)}
  return null
}

function findSimilar(compact: string, pool: SelectionRow[]): SimilarCandidate[] {
  if (!compact) return []
  return pool.flatMap(row => {
    if (!row.modelNumber) return []
    const candidate = normalizePartNumber(row.modelNumber)
    const match = modelReason(compact, candidate)
    return match ? [{row, reason: match.reason, score: match.score}] : []
  }).sort((a, b) => b.score - a.score || a.row.modelNumber.localeCompare(b.row.modelNumber)).slice(0, 8)
}

function rowHaystack(row: SelectionRow) {
  return [row.keywords, row.modelNumber, row.name, row.brand, row.category, row.capacity, row.interface, row.protocol, row.temperature, row.package, row.nandFlash]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function findKeywordRows(parsed: ParsedRequirement, pool: SelectionRow[]) {
  if (!parsed.tokens.length) return []
  const scored = pool.flatMap(row => {
    const haystack = rowHaystack(row)
    if (!parsed.tokens.every(token => haystack.includes(token))) return []
    let score = 10
    if (parsed.category && row.category === parsed.category) score += 8
    if (parsed.capacity && row.capacity && normalizeCapacity(row.capacity) === normalizeCapacity(parsed.capacity)) score += 6
    if (parsed.interfaceHint && `${row.interface || ''} ${row.protocol || ''}`.toLowerCase().includes(parsed.interfaceHint.toLowerCase())) score += 5
    if (parsed.temperatureHint && `${row.temperature || ''} ${row.keywords || ''}`.toLowerCase().includes(parsed.temperatureHint.toLowerCase())) score += 3
    return [{row, score}]
  })
  return scored.sort((a, b) => b.score - a.score || a.row.modelNumber.localeCompare(b.row.modelNumber)).map(item => item.row)
}

export function matchSelection(rawQuery: string, rows: SelectionRow[]): SelectionMatch {
  const query = rawQuery.trim()
  const parsed = parseRequirement(query)
  const detected = detectBrand(query)
  const normalized = normalizePartNumber(query)
  const base: SelectionMatch = {
    state: 'idle',
    query,
    parsed,
    brand: detected.brand,
    normalized,
    similar: [],
    keywordRows: [],
    brandRows: [],
  }

  if (!query || !rows.length) return base

  if (isBrandOnly(query, detected.brand)) {
    const brandRows = rows.filter(row => row.brand === detected.brand)
    return {...base, state: brandRows.length ? 'brand' : 'cross-missing', brandRows}
  }

  const exact = normalized ? rows.find(row => row.modelNumber && normalizePartNumber(row.modelNumber) === normalized) : undefined
  if (exact) {
    return {...base, state: exact.source === 'cross' ? 'cross-exact' : 'exact', exact}
  }

  if (looksLikePartNumber(query)) {
    const pool = detected.brand ? rows.filter(row => row.brand === detected.brand) : rows
    const similar = findSimilar(normalized, pool)
    if (detected.brand && detected.brand !== 'FORESEE') {
      return {...base, state: 'cross-missing', similar}
    }
    return {...base, state: similar.length ? 'similar' : 'none', similar}
  }

  const keywordPool = detected.brand && detected.brand !== 'FORESEE' ? rows.filter(row => row.brand === detected.brand) : rows
  const keywordRows = findKeywordRows(parsed, keywordPool)
  if (keywordRows.length) return {...base, state: 'keyword', keywordRows}
  if (detected.brand && detected.brand !== 'FORESEE') return {...base, state: 'cross-missing'}
  return {...base, state: 'none'}
}

export function compareWithQuery(parsed: ParsedRequirement, row: SelectionRow): QueryDiff[] {
  const capacityTarget = parsed.capacity || ''
  const interfaceTarget = parsed.interfaceHint || ''
  const temperatureTarget = parsed.temperatureHint || ''
  const interfaceHaystack = `${row.interface || ''} ${row.protocol || ''} ${row.keywords || ''}`.toLowerCase()
  const temperatureHaystack = `${row.temperature || ''} ${row.keywords || ''}`.toLowerCase()
  return [
    {
      field: 'capacity',
      target: capacityTarget || '—',
      candidate: row.capacity || '—',
      same: capacityTarget && row.capacity ? normalizeCapacity(capacityTarget) === normalizeCapacity(row.capacity) : null,
    },
    {
      field: 'interface',
      target: interfaceTarget || '—',
      candidate: row.interface || row.protocol || '—',
      same: interfaceTarget ? interfaceHaystack.includes(interfaceTarget.toLowerCase()) : null,
    },
    {
      field: 'temperature',
      target: temperatureTarget || '—',
      candidate: row.temperature || '—',
      same: temperatureTarget ? temperatureHaystack.includes(temperatureTarget.toLowerCase()) : null,
    },
    {field: 'package', target: '—', candidate: row.package || '—', same: null},
  ]
}

export function foreseeRow(product: Product, applicationLabels: string, seriesName = ''): SelectionRow {
  const keywords = [
    product.name,
    product.category,
    product.capacity,
    product.interface,
    product.protocol,
    product.nandFlash,
    product.temperature,
    product.package,
    product.description,
    product.tagline,
    seriesName,
    applicationLabels,
  ].filter(Boolean).join(' ').toLowerCase()
  return {
    key: `foresee-${product.id}`,
    source: 'foresee',
    brand: 'FORESEE',
    modelNumber: product.modelNumber || '',
    name: product.name,
    category: product.category,
    capacity: product.capacity,
    interface: product.interface,
    protocol: product.protocol,
    temperature: product.temperature,
    package: product.package,
    voltage: product.voltage,
    dimensions: product.dimensions,
    dataRate: product.dataRate,
    nandFlash: product.nandFlash,
    applications: product.applications,
    verified: product.specificationsConfirmed === true,
    specConfirmed: product.specificationsConfirmed === true,
    hasPartNumber: Boolean(product.modelNumber),
    productId: product.id,
    href: `/products/${product.slug}`,
    keywords,
  }
}

export function crossBrandRow(part: CrossBrandPart, applicationLabels: string): SelectionRow {
  const keywords = [
    part.brand,
    part.modelNumber,
    part.category,
    part.capacity,
    part.interface,
    part.protocol,
    part.nandFlash,
    part.temperature,
    part.package,
    part.notes,
    applicationLabels,
  ].filter(Boolean).join(' ').toLowerCase()
  return {
    key: `cross-${part.id}`,
    source: 'cross',
    brand: part.brand,
    modelNumber: part.modelNumber,
    name: `${part.brand} ${part.category}${part.capacity ? ` · ${part.capacity}` : ''}`,
    category: part.category,
    capacity: part.capacity,
    interface: part.interface,
    protocol: part.protocol,
    temperature: part.temperature,
    package: part.package,
    voltage: part.voltage,
    dimensions: part.dimensions,
    dataRate: part.dataRate,
    nandFlash: part.nandFlash,
    applications: part.applications,
    datasheetUrl: part.datasheetUrl,
    sourceUrl: part.sourceUrl,
    notes: part.notes,
    verified: part.verified === true,
    specConfirmed: part.verified === true,
    hasPartNumber: true,
    keywords,
  }
}
