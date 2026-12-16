/* FORESEE / H-FLASH 产品主数据规范化契约（OpenSpec change: foresee-hflash-product-master）。
   纯函数、零运行时依赖：不读 DB/CMS，不虚构产品，不生成 Datasheet URL。
   真实库存当前只有 FORESEE 订货码（lib/foresee-pn.ts），H-FLASH 仅作为品牌枚举，
   无记录时返回空集而非编造。品牌/系列判定复用既有内核，不复制前缀表。 */

export type OwnBrand = 'FORESEE' | 'H-FLASH'
export type BrandOrigin = 'own' | 'competitor' | 'unknown'

export type Specification = {
  value: unknown
  source: string
  reviewed: boolean
}

export type MasterRecord = {
  rawPartNumber: string
  brand: string
  recordType: 'exact' | 'series-level' | 'overview'
  draft: boolean
  isSample: boolean
  specificationsConfirmed: boolean
  lifecycle: 'development' | 'production' | 'nrnd' | 'eol' | string
  supplyStatus: string
  suffixAmbiguous?: boolean
  specifications: Record<string, Specification | undefined>
}

export type BrandClassification = {origin: BrandOrigin; brand: string}

const OWN_BRANDS: OwnBrand[] = ['FORESEE', 'H-FLASH']
const COMPETITOR_BRANDS = ['Samsung', 'SK hynix', 'Micron', 'Kioxia', 'Kingston', 'SanDisk']

/* 只归一大小写与空白，不把 H-FLASN 之类的错拼当成 H-FLASH——缺证据就不合并。 */
export function normalizeBrandKey(raw: string | null | undefined): string {
  return String(raw ?? '').trim().toLowerCase()
}

export function classifyBrand(rawPartNumber: string | null | undefined, declaredBrand: string | null | undefined): BrandClassification {
  const brand = String(declaredBrand ?? '').trim()
  if (!brand) return {origin: 'unknown', brand: ''}
  if (OWN_BRANDS.some((b) => normalizeBrandKey(b) === normalizeBrandKey(brand))) {
    return {origin: 'own', brand}
  }
  if (COMPETITOR_BRANDS.some((b) => normalizeBrandKey(b) === normalizeBrandKey(brand))) {
    return {origin: 'competitor', brand}
  }
  /* 无声明品牌但有料号时不猜：前缀判定属 foresee-pn 的职责，这里只按声明品牌分类。 */
  if (!String(rawPartNumber ?? '').trim()) return {origin: 'unknown', brand}
  return {origin: 'unknown', brand}
}

export type RecordClass = 'exact-orderable' | 'series-level' | 'needs-clarification' | 'unconfirmed'

export function classifyRecord(record: MasterRecord): RecordClass {
  if (record.recordType !== 'exact') return 'series-level'
  if (record.suffixAmbiguous === true) return 'needs-clarification'
  if (!record.specificationsConfirmed) return 'unconfirmed'
  return 'exact-orderable'
}

/* 可公开推荐 = 精确可订货 + 非草稿 + 非 Sample + 参数已确认 + 未停产。供货状态不参与。 */
export function isPubliclyRecommendable(record: MasterRecord): boolean {
  return classifyRecord(record) === 'exact-orderable'
    && record.draft !== true
    && record.isSample !== true
    && record.specificationsConfirmed === true
    && !['eol', 'discontinued'].includes(String(record.lifecycle).toLowerCase())
}

const CRITICAL_FIELDS = ['capacity', 'interface', 'temperature', 'package', 'ballMap', 'voltage'] as const

/* 关键规格必须有值、有出处、且经人审；任一缺失 → insufficient（不计 Pass）。 */
export function completenessOf(record: MasterRecord): {state: 'complete' | 'insufficient'; missing: string[]} {
  const missing = CRITICAL_FIELDS.filter((key) => {
    const field = record.specifications[key]
    return !field || field.value == null || !String(field.source ?? '').trim() || field.reviewed !== true
  })
  return {state: missing.length ? 'insufficient' : 'complete', missing: [...missing]}
}

/* 供货观察值带时间戳与来源；它是独立维度，不改任何技术结论（由 classifyRecord / completenessOf 保证）。 */
export function supplyObservation(input: {status: string; at: string; source: string}): {status: string; at: string; source: string} {
  return {status: input.status, at: input.at, source: input.source}
}
