/* 真实料号规格对比的纯函数内核。只做"规格逐字段对比 + 差异提示"，不推断选用关系。
   规范化复用 lib/cross-reference-matching.ts，不另写一套；缺值一律 unknown，不判等。 */
import {
  normalizeCapacity,
  normalizeInterfaceModes,
  normalizeTemperature,
  normalizeVoltage,
} from './cross-reference-matching'
import {compareCopy} from './compare-copy'
import type {SiteLocale} from './locale'

export type CompareInput = {
  modelNumber: string
  name: string
  category: string
  href: string
  specs: Record<string, string | null | undefined>
}

export type Verdict = 'match' | 'differs' | 'unknown'

export const COMPARE_RULE_VERSION = 'spec-compare-2026-12-15'

export type CompareField = {key: string; label: string; a: string; b: string; verdict: Verdict}

export type CompareResult = {
  ruleVersion: string
  a: CompareInput
  b: CompareInput
  categoryDiffers: boolean
  fields: CompareField[]
  basis: string[]
}

/* 字段顺序固定；标签与依据文案按 locale 取 compare-copy，en 默认、zh 完整、vi 回退 en。 */
const FIELD_KEYS = [
  'capacity',
  'interface',
  'protocol',
  'temperature',
  'package',
  'voltage',
  'dimensions',
  'dataRate',
  'nandFlash',
] as const

/* 真实 CMS 电压多为单轨 "3.3V"，没有 VCC/VCCQ 成对表达，内核 normalizeVoltage 会返回 null。
   对比场景下先试成对规范，取不到则退化为"所有印出的电压数字"集合，缺值为 null 交 unknown。 */
const voltageForCompare = (value: string): string | null => {
  const paired = normalizeVoltage(value)
  if (paired) return `${paired.vcc.min}-${paired.vcc.max}:${paired.vccq.min}-${paired.vccq.max}`
  const rails = [...value.matchAll(/(\d+(?:\.\d+)?)\s*V\b/gi)].map((m) => Number(m[1])).sort((x, y) => x - y)
  return rails.length ? rails.join(',') : null
}

const NORMALIZERS: Record<string, (value: string) => string | null> = {
  capacity: (v) => { const n = normalizeCapacity(v); return n == null ? null : String(n) },
  temperature: (v) => { const n = normalizeTemperature(v); return n ? `${n.minC}:${n.maxC}` : null },
  voltage: voltageForCompare,
  interface: (v) => { const n = normalizeInterfaceModes(v); return n ? [...n].sort().join(',') : null },
}

const normalized = (key: string, value: string | null | undefined): string | null => {
  if (value == null || !String(value).trim()) return null
  const text = String(value).trim()
  if (NORMALIZERS[key]) return NORMALIZERS[key](text)
  return text.toUpperCase().replace(/\s+/g, ' ')
}

export function compareSpecs(a: CompareInput, b: CompareInput, locale: SiteLocale = 'en'): CompareResult {
  const copy = compareCopy(locale)
  const fields: CompareField[] = []
  const unknownKeys: string[] = []

  for (const key of FIELD_KEYS) {
    const rawA = a.specs[key]
    const rawB = b.specs[key]
    const normA = normalized(key, rawA)
    const normB = normalized(key, rawB)
    let verdict: Verdict
    if (normA == null || normB == null) {
      verdict = 'unknown'
      if (key !== 'dimensions') unknownKeys.push(key)
    } else {
      verdict = normA === normB ? 'match' : 'differs'
    }
    fields.push({
      key,
      label: copy.fieldLabels[key] ?? key,
      a: rawA?.trim() || '—',
      b: rawB?.trim() || '—',
      verdict,
    })
  }

  const basis = [
    copy.basisRuleVersion.replace('{version}', COMPARE_RULE_VERSION),
    copy.basisNormalized,
    unknownKeys.length
      ? copy.basisUnknownFields.replace('{keys}', unknownKeys.join(', '))
      : copy.basisAllKeyFields,
    copy.basisFooter,
  ]

  return {
    ruleVersion: COMPARE_RULE_VERSION,
    a,
    b,
    categoryDiffers: String(a.category).toLowerCase() !== String(b.category).toLowerCase(),
    fields,
    basis,
  }
}
