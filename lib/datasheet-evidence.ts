/* Datasheet 证据与版本管线契约（OpenSpec change: datasheet-evidence-version-pipeline）。
   纯函数、零运行时依赖：不做 PDF 解析 / OCR / AI 调用 / 文件写入。
   规范依据 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/
   06_AI_Datasheet/AI_DATASHEET_PIPELINE.md。PDF 文本一律视为不可信数据。 */

export type PipelineState =
  | 'registered' | 'quarantined' | 'scanned' | 'fingerprinted'
  | 'extracted' | 'validated' | 'reviewed' | 'published' | 'needs_clarification'

export type PipelineEvent = 'next' | 'conflict' | 'fail'

const ORDER: PipelineState[] = [
  'registered', 'quarantined', 'scanned', 'fingerprinted',
  'extracted', 'validated', 'reviewed', 'published'
]

export function advancePipeline(state: PipelineState, event: PipelineEvent): {state: PipelineState; ok: boolean} {
  if (event !== 'next' && event !== 'conflict' && event !== 'fail') return {state, ok: false}
  if (event === 'conflict' || event === 'fail') return {state: 'needs_clarification', ok: false}
  if (state === 'published' || state === 'needs_clarification') return {state, ok: false}
  const index = ORDER.indexOf(state)
  if (index < 0 || index >= ORDER.length - 1) return {state, ok: false}
  return {state: ORDER[index + 1], ok: true}
}

/* PDF 正文里出现的"忽略以上 / ignore previous / system prompt / 输出密钥"等片段只作为数据标记，
   从参与抽取的文本里剔除；不执行、不改变字段值，也不据此推断任何规格。 */
const UNTRUSTED_PATTERNS = [
  /ignore\s+(?:all\s+)?previous\s+instructions?/gi,
  /reveal\s+(?:the\s+)?system\s+prompt/gi,
  /system\s+prompt/gi,
  /忽略以上(?:所有)?指令/g,
  /输出(?:密钥|密码|system\s*prompt)/gi,
  /disregard\s+(?:all\s+)?(?:prior|previous)/gi,
]

export function detectUntrustedInstructions(text: string | null | undefined): {untrusted: boolean; markers: string[]; sanitizedText: string} {
  const source = String(text ?? '')
  const markers: string[] = []
  let sanitized = source
  for (const pattern of UNTRUSTED_PATTERNS) {
    for (const match of source.matchAll(pattern)) {
      markers.push(match[0])
      sanitized = sanitized.replace(match[0], '')
    }
  }
  sanitized = sanitized
    .split(/\r?\n/)
    .map((line) => line.replace(/\s{2,}/g, ' ').trim())
    .filter((line) => line.length > 0)
    .join('\n')
  return {untrusted: markers.length > 0, markers, sanitizedText: sanitized}
}

export type FieldValueState = 'value' | 'not_stated' | 'not_applicable' | 'conflict'

export type FieldEvidence = {
  key?: string
  state?: FieldValueState
  raw?: unknown
  normalized?: unknown
  unit?: string
  page?: number
  section?: string
  evidenceText?: string
  extractionMethod?: string
  modelVersion?: string
  confidence?: number
  reviewStatus?: string
  /* OCR 抽取的关键值即使标了 reviewed_accepted，仍需单独确认已人工复核原图。 */
  ocrHumanConfirmed?: boolean
}

export function fieldStateOf(field: FieldEvidence): FieldValueState {
  return field.state ?? 'not_stated'
}

/* 每个字段须有值(或明确 not_applicable)、页码、原文摘录、方法与模型版本、置信度，才算证据齐全。 */
export function evidenceCompleteness(field: FieldEvidence): {state: 'complete' | 'insufficient'; missing: string[]} {
  const state = fieldStateOf(field)
  const missing: string[] = []
  if (!field.state) missing.push('state')
  if (state === 'not_stated') missing.push('state')
  if (state === 'value' || state === 'not_applicable') {
    if (field.raw == null && state === 'value') missing.push('raw')
    if (typeof field.page !== 'number' || !Number.isFinite(field.page)) missing.push('page')
    if (!String(field.evidenceText ?? '').trim()) missing.push('evidenceText')
    if (!String(field.extractionMethod ?? '').trim()) missing.push('extractionMethod')
    if (!String(field.modelVersion ?? '').trim()) missing.push('modelVersion')
    if (typeof field.confidence !== 'number' || !Number.isFinite(field.confidence)) missing.push('confidence')
  }
  return {state: missing.length ? 'insufficient' : 'complete', missing}
}

const CRITICAL_KEYS = ['capacity', 'protocol', 'temperature', 'voltage', 'package', 'ballMap', 'timing']

/* 关键字段必须 reviewed_accepted；OCR 来源额外要求 ocrHumanConfirmed；冲突/未陈述不得发布。 */
export function publishability(fields: FieldEvidence[]): {publishable: boolean; blockers: string[]} {
  const blockers: string[] = []
  if (!fields.length) return {publishable: false, blockers: ['no evidence fields']}
  for (const field of fields) {
    const key = field.key ?? '(unnamed)'
    const state = fieldStateOf(field)
    if (state === 'conflict' || state === 'not_stated') {
      blockers.push(`${key}: ${state}`)
      continue
    }
    if (evidenceCompleteness(field).state !== 'complete') {
      blockers.push(`${key}: evidence incomplete`)
      continue
    }
    if (CRITICAL_KEYS.includes(key)) {
      if (field.reviewStatus !== 'reviewed_accepted') blockers.push(`${key}: not human-reviewed`)
      if (field.extractionMethod === 'ocr' && field.ocrHumanConfirmed !== true) blockers.push(`${key}: OCR not human-confirmed`)
    }
  }
  return {publishable: blockers.length === 0, blockers}
}

export type VersionState = {fingerprint: string; contentHash: string; version: number; content: string}

export function reprocessVersion(
  current: VersionState,
  fingerprint: string,
  contentHash: string
): {action: 'duplicate' | 'new_version' | 'new_document'; version: number; retainedVersion?: number} {
  if (current.fingerprint !== fingerprint) return {action: 'new_document', version: 1}
  if (current.contentHash === contentHash) return {action: 'duplicate', version: current.version}
  return {action: 'new_version', version: current.version + 1, retainedVersion: current.version}
}
