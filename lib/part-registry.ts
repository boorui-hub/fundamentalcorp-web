/* 料号档案（后台 part-records 表）的登记与发布边界。
   系列归属的唯一判定来源仍然是 lib/foresee-pn.ts 里的代码规则——后台只登记判定结果，
   不在页面上改判定；改规则一律走代码 + 单测。 */
import {isForeseeCode, resolveSeries, vendorOf, type SeriesIndex, type SeriesSlug} from './foresee-pn'

export const OFFICIAL_BRAND = 'FORESEE'
export const UNIDENTIFIED_BRAND = 'Other'

export type RegistryVerdict =
  /* 订货码段在官方文档里出现过，能归进站内某个系列 */
  | 'own-series'
  /* 订货码段属于别的原厂，应看跨品牌资料库 */
  | 'other-brand'
  /* 官方文档里没出现过这个订货码段，代码不给结论 */
  | 'unmapped'
  /* 人工比对官方目录后确认该料号不存在，例如把 FEMDNN 抄成 MEMDNN */
  | 'not-found'

export const verdictLabels: Record<RegistryVerdict, string> = {
  'own-series': '自有产品线（已归入系列）',
  'other-brand': '其他原厂订货码',
  unmapped: '官方文档查无该订货码段',
  'not-found': '官方查无此料号（人工确认）'
}

export type RegistryRow = {
  modelNumber: string
  verdict: RegistryVerdict
  brand: string
  seriesSlug: SeriesSlug | null
  evidence: string
}

export function normalizePn(value?: string | null): string {
  return String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/* 自有订货码优先：人工选了别的品牌也不会把 FEMDNN 改成别家。 */
export function registryBrand(modelNumber?: string | null, fallback?: string | null): string {
  const model = String(modelNumber ?? '').trim().toUpperCase()
  if (!model) return fallback?.trim() || UNIDENTIFIED_BRAND
  const vendor = vendorOf(model)
  if (vendor) return vendor
  if (isForeseeCode(model)) return OFFICIAL_BRAND
  return fallback?.trim() || UNIDENTIFIED_BRAND
}

export function registryKey(brand?: string | null, modelNumber?: string | null): string | null {
  const compact = normalizePn(modelNumber)
  const owner = String(brand ?? '').trim()
  if (!compact || !owner) return null
  return `${owner.toLowerCase()}:${compact}`
}

export function registryVerdict(
  input: {modelNumber?: string | null; category?: string | null; brand?: string | null},
  index?: SeriesIndex
): RegistryRow {
  const resolution = resolveSeries(input, index)
  const model = String(input.modelNumber ?? '').trim().toUpperCase()

  if (resolution.seriesSlug) {
    return {modelNumber: model, verdict: 'own-series', brand: OFFICIAL_BRAND, seriesSlug: resolution.seriesSlug, evidence: resolution.reason}
  }
  const vendor = vendorOf(model)
  if (vendor) {
    return {modelNumber: model, verdict: 'other-brand', brand: vendor, seriesSlug: null, evidence: resolution.reason}
  }
  return {modelNumber: model, verdict: 'unmapped', brand: registryBrand(model, input.brand), seriesSlug: null, evidence: resolution.reason}
}

export type PublishCandidate = {
  verdict?: string | null
  brand?: string | null
  modelNumber?: string | null
  evidence?: string | null
  verified?: boolean | null
  series?: unknown
}

/* 前台公开数据源只放行"不新增对外事实"的行：查无依据与查无此码都是内部结论，
   即便人工勾了核验也不对外，避免出现"官网上告诉访客某料号不存在"这种需要厂商背书的说法。 */
export function canPublishRecord(row: PublishCandidate): {ok: boolean; reason: string} {
  if (!String(row.modelNumber ?? '').trim()) return {ok: false, reason: '缺料号，不能发布为公开档案。'}
  if (!row.verified) return {ok: false, reason: '需要逐项对照官方文档勾选「已核验」后才能发布。'}
  if (!String(row.evidence ?? '').trim()) return {ok: false, reason: '缺判定依据，不能发布为公开档案。'}
  if (row.verdict === 'unmapped' || row.verdict === 'not-found') {
    return {ok: false, reason: '查无依据 / 查无此料号属于内部判定，不进入公开数据源。'}
  }
  if (row.verdict === 'own-series' && !row.series) return {ok: false, reason: '自有产品线必须挂上归属系列后才能发布。'}
  return {ok: true, reason: ''}
}
