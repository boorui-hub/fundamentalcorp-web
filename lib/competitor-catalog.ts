/* 竞品料号目录导入契约（OpenSpec change: competitor-part-catalog-and-import）。
   纯函数、零运行时依赖：不抓网站、不写 DB、不编造竞品规格或 Datasheet URL。
   规范化键与 collections/selection.ts:45-46 的 CrossBrandParts.beforeValidate 一致，
   权利语义复用 C01（不复制实现），发布门与 selection.ts:32-55 同义。 */

export type ImportSource = {
  id: string
  sourceType: string
  rightsBasis: string
  permittedUse: string
  accessScope: string
  retentionPolicy: string
  revision: string
}

export type CompetitorRow = {
  brand: string
  modelNumber: string
  category: string
  capacity?: string
  interface?: string
  temperature?: string
  package?: string
  verified: boolean
  sourceId: string
}

export type SeenKey = {key: string; hash: string}

export type ImportStatus = 'accepted' | 'duplicate' | 'conflict' | 'blocked'
export type ImportResult = {
  status: ImportStatus
  key: string | null
  hash: string | null
  publishable: boolean
  reason?: string
}

/* 真实 collection 登记的品牌（collections/selection.ts:8-18）；未登记品牌不编造、不自动接受。 */
const COMPETITOR_BRANDS = ['Samsung', 'Kioxia', 'Micron', 'SK hynix', 'SanDisk / WD', 'YMTC', 'Winbond', 'Macronix', 'Other']
const STORAGE_RIGHTS = ['licensed_storage', 'customer_authorized', 'internally_generated']

/* 与 CrossBrandParts 一致：brand.toLowerCase() + ':' + modelNumber 去非字母数字。 */
export function competitorKey(brand: string | null | undefined, modelNumber: string | null | undefined): string | null {
  const owner = String(brand ?? '').trim()
  const compact = String(modelNumber ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!owner || !compact) return null
  return `${owner.toLowerCase()}:${compact}`
}

const stableHash = (value: string): string => {
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < value.length; i++) {
    h1 ^= value.charCodeAt(i)
    h1 = Math.imul(h1, 0x01000193) >>> 0
    h2 ^= value.charCodeAt(i)
    h2 = Math.imul(h2 ^ (h2 >>> 15), 0x85ebca6b) >>> 0
  }
  return `${h1.toString(16)}-${h2.toString(16)}`
}

const sourceAllowsStorage = (source: ImportSource | undefined): boolean =>
  Boolean(
    source
    && source.sourceType
    && source.rightsBasis
    && String(source.permittedUse ?? '').trim()
    && source.accessScope
    && String(source.retentionPolicy ?? '').trim()
    && STORAGE_RIGHTS.includes(source.rightsBasis)
  )

const criticalComplete = (row: CompetitorRow): boolean =>
  Boolean(String(row.modelNumber ?? '').trim() && String(row.category ?? '').trim()
    && String(row.capacity ?? '').trim() && String(row.interface ?? '').trim()
    && String(row.temperature ?? '').trim() && String(row.package ?? '').trim())

export function importRow(row: CompetitorRow, sources: ImportSource[], seen: SeenKey[]): ImportResult {
  const key = competitorKey(row.brand, row.modelNumber)
  const brandKnown = COMPETITOR_BRANDS.some((b) => b.toLowerCase() === String(row.brand ?? '').trim().toLowerCase())
  if (!key || !brandKnown) return {status: 'blocked', key, hash: null, publishable: false, reason: '品牌未登记或缺料号/品牌，不导入'}

  const source = sources.find((s) => s.id === row.sourceId)
  if (!source || !sourceAllowsStorage(source)) {
    return {status: 'blocked', key, hash: null, publishable: false, reason: '来源权利元数据不全或不允许落库'}
  }

  const hash = stableHash(JSON.stringify({
    brand: row.brand, modelNumber: row.modelNumber, category: row.category,
    capacity: row.capacity, interface: row.interface, temperature: row.temperature,
    package: row.package, revision: source.revision,
  }))
  const prior = seen.find((s) => s.key === key)
  if (prior) {
    return prior.hash === hash
      ? {status: 'duplicate', key, hash, publishable: false, reason: '同键同内容，已存在'}
      : {status: 'conflict', key, hash, publishable: false, reason: '同键内容冲突，交人工核验，不静默覆盖'}
  }

  /* 派生规格值的公开与「源文档访问范围」是两件事：经许可的经销商 Datasheet 可内部存储、
     其核验后的参数值可公开；客户资料（case_private）即使来源合法也不能进入公开目录。 */
  const derivedValuesPublicAllowed = source.sourceType !== 'customer_supplied' && source.accessScope !== 'case_private'
  const publishable = row.verified === true && criticalComplete(row) && derivedValuesPublicAllowed
  return {status: 'accepted', key, hash, publishable}
}

export type QualityReport = {
  total: number
  byStatus: Record<string, number>
  reasons: string[]
}

export function qualityReport(rows: CompetitorRow[], sources: ImportSource[], seen: SeenKey[]): QualityReport {
  const byStatus: Record<string, number> = {}
  const reasons: string[] = []
  for (const row of rows) {
    const result = importRow(row, sources, seen)
    byStatus[result.status] = (byStatus[result.status] ?? 0) + 1
    if (result.reason) reasons.push(`${row.modelNumber || '(空料号)'}: ${result.reason}`)
  }
  return {total: rows.length, byStatus, reasons}
}
