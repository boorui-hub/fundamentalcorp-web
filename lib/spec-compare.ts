/* 真实料号规格对比的纯函数内核。只做"规格逐字段对比 + 差异提示"，不推断选用关系。
   规范化复用 lib/cross-reference-matching.ts，不另写一套；缺值一律 unknown，不判等。 */
import {
  normalizeCapacity,
  normalizeInterfaceModes,
  normalizeTemperature,
  normalizeVoltage,
} from './cross-reference-matching'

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

const FIELD_LABELS: Record<string, {en: string; zh: string}> = {
  capacity: {en: 'Capacity', zh: '容量'},
  interface: {en: 'Interface', zh: '接口'},
  protocol: {en: 'Protocol', zh: '协议'},
  temperature: {en: 'Operating temperature', zh: '工作温度'},
  package: {en: 'Package', zh: '封装'},
  voltage: {en: 'Voltage', zh: '电压'},
  dimensions: {en: 'Dimensions', zh: '尺寸'},
  dataRate: {en: 'Data rate', zh: '数据速率'},
  nandFlash: {en: 'NAND type', zh: '介质类型'},
}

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

export function compareSpecs(a: CompareInput, b: CompareInput): CompareResult {
  const fields: CompareField[] = []
  const unknownKeys: string[] = []

  for (const [key, label] of Object.entries(FIELD_LABELS)) {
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
      label: label.en,
      a: rawA?.trim() || '—',
      b: rawB?.trim() || '—',
      verdict,
    })
  }

  const basis = [
    `规则版本 ${COMPARE_RULE_VERSION}`,
    '字段按规范化值比较；原始值一并显示',
    unknownKeys.length ? `未知字段不计为相等：${unknownKeys.join(', ')}` : '关键字段均有值',
    '本页仅做规格对比，按原始值展示差异',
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
