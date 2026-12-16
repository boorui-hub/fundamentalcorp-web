/* 安全、隐私与 SEO 契约内核（规划 change 9: security-privacy-and-seo）。
   纯函数、零运行时依赖：不做真实扫描/解析、不写文件、不改上传路由或页面。
   依据 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/09_Security_SEO/SECURITY_AND_SEO.md。
   权利判定复用 C01 canExposeSourcePublicly；客户项目可见性复用 C08 canViewConversionCase。 */
import {canExposeSourcePublicly, type SourceRights} from './cross-reference-governance'
import {canViewConversionCase, type CaseVisibilityInput} from './inquiry-conversion'

export const SECURITY_PRIVACY_SEO_RULE_VERSION = 'security-privacy-seo-2026-12-16'

export type UploadPolicy = {
  allowedKinds: string[]
  maxBytes: number
  maxPages: number
  maxUncompressedBytes: number
  maxParseMs: number
  maxConcurrentJobs: number
}

/* 项目配置值：20MB 沿用现有上传上限；其余为跨品牌附件处理的默认配额。 */
export const DEFAULT_UPLOAD_POLICY: UploadPolicy = {
  allowedKinds: ['pdf', 'bom_csv'],
  maxBytes: 20 * 1024 * 1024,
  maxPages: 200,
  maxUncompressedBytes: 100 * 1024 * 1024,
  maxParseMs: 30_000,
  maxConcurrentJobs: 4,
}

export type UploadCheckInput = {
  kind: string
  bytes: number
  pages?: number
  uncompressedBytes?: number
  parseMs?: number
  concurrentJobs?: number
}

export function validateUpload(
  input: UploadCheckInput,
  policy: UploadPolicy = DEFAULT_UPLOAD_POLICY
): {allowed: boolean; reasons: string[]} {
  const reasons: string[] = []
  if (!policy.allowedKinds.includes(input.kind)) reasons.push('type')

  const bytes = input.bytes
  if (!(typeof bytes === 'number' && Number.isFinite(bytes) && bytes > 0 && bytes <= policy.maxBytes)) {
    reasons.push('size')
  }

  if (input.pages !== undefined) {
    if (!(typeof input.pages === 'number' && Number.isFinite(input.pages) && input.pages >= 0 && input.pages <= policy.maxPages)) {
      reasons.push('pages')
    }
  }
  if (input.uncompressedBytes !== undefined) {
    if (!(
      typeof input.uncompressedBytes === 'number'
      && Number.isFinite(input.uncompressedBytes)
      && input.uncompressedBytes >= 0
      && input.uncompressedBytes <= policy.maxUncompressedBytes
    )) reasons.push('uncompressed_size')
  }
  if (input.parseMs !== undefined) {
    if (!(typeof input.parseMs === 'number' && Number.isFinite(input.parseMs) && input.parseMs >= 0 && input.parseMs <= policy.maxParseMs)) {
      reasons.push('parse_time')
    }
  }
  if (input.concurrentJobs !== undefined) {
    if (!(
      typeof input.concurrentJobs === 'number'
      && Number.isFinite(input.concurrentJobs)
      && input.concurrentJobs >= 0
      && input.concurrentJobs <= policy.maxConcurrentJobs
    )) reasons.push('concurrency')
  }

  return {allowed: reasons.length === 0, reasons}
}

export type UploadStatus = 'received' | 'quarantined' | 'scanned' | 'parsed' | 'rejected'

/* 上传必须按序隔离/扫描后再解析；任一阶段可转 rejected，任何已拒/已解析不可倒退。 */
export function canAdvanceUpload(from: UploadStatus, to: UploadStatus, scanPassed = false): boolean {
  if (to === 'rejected') return from !== 'rejected'
  if (from === 'received' && to === 'quarantined') return true
  if (from === 'quarantined' && to === 'scanned') return true
  if (from === 'scanned' && to === 'parsed') return scanPassed === true
  return false
}

export type SandboxPlan = {
  worker: 'isolated' | null
  executeScripts: false
  followLinks: false
  openAttachments: false
}

/* 文档内容永远按数据处理：只在隔离 worker 解析，不执行脚本、不跟随链接、不打开附件。 */
export function parseSandboxPlan(kind: string, policy: UploadPolicy = DEFAULT_UPLOAD_POLICY): SandboxPlan {
  return {
    worker: policy.allowedKinds.includes(kind) ? 'isolated' : null,
    executeScripts: false,
    followLinks: false,
    openAttachments: false,
  }
}

export function canUseCustomerFileForTraining(input: {
  ownerType: 'customer' | 'internal'
  explicitTrainingConsent?: boolean
}): boolean {
  if (input.ownerType === 'customer') return input.explicitTrainingConsent === true
  if (input.ownerType === 'internal') return true
  return false
}

/* 客户上传永不公开；内部资料公开必须通过 C01 权利判定。 */
export function canExposeFilePublicly(input: {
  ownerType: 'customer' | 'internal'
  rights?: SourceRights | null
}): boolean {
  if (input.ownerType === 'customer') return false
  if (!input.rights) return false
  return canExposeSourcePublicly(input.rights)
}

export function canAccessUploadedFile(input: CaseVisibilityInput): boolean {
  return canViewConversionCase(input)
}

export type MfaRole =
  | 'admin'
  | 'fae_reviewer'
  | 'fae_owner'
  | 'sales'
  | 'product_data_admin'
  | 'customer'

/* 管理员与 FAE 审核员要求 MFA；身份系统不支持时 required 仍为 true，但不伪装 enforced。 */
export function mfaRequirement(role: MfaRole, identitySupportsMfa: boolean): {required: boolean; enforced: boolean} {
  const required = role === 'admin' || role === 'fae_reviewer' || role === 'fae_owner'
  return {required, enforced: required && identitySupportsMfa === true}
}

export const SENSITIVE_OPERATIONS = [
  'query', 'export', 'download', 'approve', 'withdraw', 'delete',
] as const

export type SensitiveOperation = (typeof SENSITIVE_OPERATIONS)[number]

export function auditRequiredFor(operation: string): boolean {
  return (SENSITIVE_OPERATIONS as readonly string[]).includes(operation)
}

export type CompetitorSourceMetadata = {
  sourceUrl: string
  version: string
  publishedAt: string
  accessedAt: string
  rightsBasis: string
}

const SOURCE_REQUIRED_FIELDS: readonly (keyof CompetitorSourceMetadata)[] = [
  'sourceUrl', 'version', 'publishedAt', 'accessedAt', 'rightsBasis',
]

const trimmed = (value: unknown): string => String(value ?? '').trim()

export function missingCompetitorSourceFields(
  meta: Partial<CompetitorSourceMetadata> | null | undefined
): (keyof CompetitorSourceMetadata)[] {
  const source = meta ?? {}
  return SOURCE_REQUIRED_FIELDS.filter((key) => trimmed(source[key]).length === 0)
}

export function competitorSourceComplete(meta: Partial<CompetitorSourceMetadata> | null | undefined): boolean {
  return missingCompetitorSourceFields(meta).length === 0
}

const COLLECTIBLE_RIGHTS = ['licensed_storage', 'customer_authorized', 'internally_generated']

/* 受限访问或权利不允许自动化采集时一律拒绝；不绕过访问控制。 */
export function canAutomatedCollectCompetitorSource(input: {
  accessRestricted: boolean
  rightsBasis: string
  permittedUse: string
}): boolean {
  if (input.accessRestricted === true) return false
  if (!COLLECTIBLE_RIGHTS.includes(input.rightsBasis)) return false
  return trimmed(input.permittedUse).length > 0
}

export const COMPETITOR_BRAND_DISCLAIMER =
  '品牌与型号归各自权利人所有；候选关系由 Fundamental 根据公开或授权技术资料进行初步比较，不构成原厂认可、认证或无条件互换保证。'

export const INDEXABLE_REFERENCE_PATHS = ['/cross-reference', '/cross-reference/how-it-works'] as const

export type SeoPolicy = {
  index: boolean
  follow: boolean
  reason: 'public_intro' | 'customer_specific_result' | 'query_parameters' | 'not_allowlisted' | 'empty_path'
}

/* 仅白名单介绍/说明页可索引；结果页、带查询参数与未知参考路径默认 noindex。 */
export function seoPolicyForReferencePath(rawPath: string): SeoPolicy {
  const raw = trimmed(rawPath)
  if (!raw) return {index: false, follow: false, reason: 'empty_path'}
  if (raw.includes('?')) return {index: false, follow: true, reason: 'query_parameters'}

  const pathname = raw.split('#')[0] ?? raw
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (normalized === '/cross-reference/results' || normalized.startsWith('/cross-reference/results/')) {
    return {index: false, follow: false, reason: 'customer_specific_result'}
  }
  if ((INDEXABLE_REFERENCE_PATHS as readonly string[]).includes(normalized)) {
    return {index: true, follow: true, reason: 'public_intro'}
  }
  return {index: false, follow: true, reason: 'not_allowlisted'}
}

export function robotsDirective(policy: SeoPolicy): string {
  return `${policy.index ? 'index' : 'noindex'}, ${policy.follow ? 'follow' : 'nofollow'}`
}

const normalizePath = (value: string): string | null => {
  const path = trimmed(value)
  if (!path) return null
  return path.startsWith('/') ? path : `/${path}`
}

/* EN 为主语言与 x-default，ZH 为完整辅助语言；非法 origin 或缺路径返回 null。 */
export function referenceHreflang(input: {
  origin: string
  enPath: string
  zhPath: string
}): {en: string; 'zh-CN': string; 'x-default': string} | null {
  const origin = trimmed(input.origin).replace(/\/+$/, '')
  let parsed: URL
  try {
    parsed = new URL(origin)
  } catch {
    return null
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) return null

  const enPath = normalizePath(input.enPath)
  const zhPath = normalizePath(input.zhPath)
  if (!enPath || !zhPath) return null
  const en = `${origin}${enPath}`
  return {en, 'zh-CN': `${origin}${zhPath}`, 'x-default': en}
}

/* 可索引结构化数据只允许来自人审且有证据的非示例内容。 */
export function canEmitIndexableSchema(input: {
  humanApproved: boolean
  hasEvidence: boolean
  isSample?: boolean
}): boolean {
  return input.humanApproved === true && input.hasEvidence === true && input.isSample !== true
}
