/* 询盘与 CRM 转化契约内核（规划 change 8: inquiry-crm-conversion）。
   纯函数、零运行时依赖：不写数据库、不发邮件、不推送外部 CRM、不生成客户文件。
   依据 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/08_Frontend_Conversion/
   FRONTEND_AND_CONVERSION.md 与 PRD FR-07。销售阶段枚举复用 lib/lead.ts，不重复定义。 */
import type {statuses} from './lead'

export const INQUIRY_CONVERSION_RULE_VERSION = 'inquiry-conversion-2026-12-16'

export const CONVERSION_REQUEST_TYPES = [
  'fae_review',
  'engineering_samples',
  'quote',
  'additional_datasheet',
  'contact_sales',
  'manual_sourcing',
] as const

export type ConversionRequestType = (typeof CONVERSION_REQUEST_TYPES)[number]
export type CaseStatus = (typeof statuses)[number]
export type QuoteStatus = 'not_requested' | 'pending' | 'quoted' | 'accepted' | 'declined'

export type CaseNextAction =
  | 'assign_fae_reviewer'
  | 'confirm_sample_eligibility'
  | 'assign_sales_and_prepare_quote'
  | 'attach_and_review_document'
  | 'assign_sales_owner'
  | 'assign_fae_for_manual_sourcing'

export const REQUEST_TYPE_LABELS: Record<ConversionRequestType, string> = {
  fae_review: '请求 FAE 审核',
  engineering_samples: '申请工程样品',
  quote: '请求报价',
  additional_datasheet: '补充 Datasheet',
  contact_sales: '联系销售',
  manual_sourcing: '人工寻源',
}

export const INITIAL_NEXT_ACTIONS: Record<ConversionRequestType, CaseNextAction> = {
  fae_review: 'assign_fae_reviewer',
  engineering_samples: 'confirm_sample_eligibility',
  quote: 'assign_sales_and_prepare_quote',
  additional_datasheet: 'attach_and_review_document',
  contact_sales: 'assign_sales_owner',
  manual_sourcing: 'assign_fae_for_manual_sourcing',
}

const trimmed = (value: unknown): string => String(value ?? '').trim()
const optionalText = (value: unknown): string | null => {
  const text = trimmed(value)
  return text.length ? text : null
}

export type SearchIntake = {
  originalBrand?: string | null
  originalPn?: string | null
  category?: string | null
  privacyConsent?: boolean
}

/* 基础查询免注册：只校验品牌、完整 PN、类别与隐私确认，不要求姓名/邮箱/账号。 */
export function missingSearchFields(input: SearchIntake | null | undefined): string[] {
  const data = input ?? {}
  const missing: string[] = []
  if (!trimmed(data.originalBrand)) missing.push('originalBrand')
  if (!trimmed(data.originalPn)) missing.push('originalPn')
  if (!trimmed(data.category)) missing.push('category')
  if (data.privacyConsent !== true) missing.push('privacyConsent')
  return missing
}

export function canRunBasicSearch(input: SearchIntake | null | undefined): boolean {
  return missingSearchFields(input).length === 0
}

export type ConversionSubmission = {
  requestType: ConversionRequestType
  leadSource?: string
  originalBrand: string
  originalPn: string
  category: string
  targetCandidate?: string
  application?: string
  soc?: string
  projectStage?: string
  annualVolume?: string
  sampleRequirement?: string
  deliveryRegion?: string
  documentReference?: string
  contactName?: string
  contactEmail?: string
  privacyNoticeVersion?: string
  privacyConsent?: boolean
  requirement?: string
}

const BASE_REQUIRED_FIELDS = [
  'requestType', 'originalBrand', 'originalPn', 'category',
  'contactName', 'contactEmail', 'privacyNoticeVersion', 'privacyConsent',
] as const

const REQUEST_SPECIFIC_FIELDS: Record<ConversionRequestType, readonly string[]> = {
  fae_review: ['application', 'soc', 'projectStage'],
  engineering_samples: ['sampleRequirement', 'deliveryRegion'],
  quote: ['annualVolume', 'deliveryRegion'],
  additional_datasheet: ['documentReference'],
  contact_sales: ['requirement'],
  manual_sourcing: ['requirement'],
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* 转化请求按类型收最小业务资料；基础查询阶段不调用本函数。 */
export function missingConversionFields(input: Partial<ConversionSubmission> | null | undefined): string[] {
  const data = input ?? {}
  const missing: string[] = []

  for (const key of BASE_REQUIRED_FIELDS) {
    if (key === 'privacyConsent') {
      if (data.privacyConsent !== true) missing.push(key)
      continue
    }
    if (!trimmed(data[key]).length) missing.push(key)
  }

  const email = trimmed(data.contactEmail)
  if (email && !EMAIL_PATTERN.test(email) && !missing.includes('contactEmail')) {
    missing.push('contactEmail')
  }

  const requestType = data.requestType
  const validRequestType = Boolean(requestType)
    && (CONVERSION_REQUEST_TYPES as readonly string[]).includes(String(requestType))
  if (!validRequestType) {
    if (!missing.includes('requestType')) missing.push('requestType')
    return missing
  }

  for (const key of REQUEST_SPECIFIC_FIELDS[requestType as ConversionRequestType]) {
    if (!trimmed((data as Record<string, unknown>)[key]).length) missing.push(key)
  }
  return missing
}

/* Ticket ID 只用日期与递增序号，不嵌入邮箱、PN 或项目信息；已有 ID 冲突时顺延。 */
export function allocateTicketId(input: {date?: Date; existingIds?: Iterable<string>} = {}): string {
  const date = input.date ?? new Date()
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, '')
  const prefix = `IC-CR-${ymd}-`
  let max = 0
  for (const id of input.existingIds ?? []) {
    if (typeof id !== 'string' || !id.startsWith(prefix)) continue
    const tail = id.slice(prefix.length)
    if (/^\d+$/.test(tail)) max = Math.max(max, Number(tail))
  }
  return `${prefix}${String(max + 1).padStart(4, '0')}`
}

export type ConversionCase = {
  ticketId: string
  requestType: ConversionRequestType
  leadSource: string
  originalBrand: string
  originalPn: string
  category: string
  targetCandidate: string | null
  application: string | null
  soc: string | null
  projectStage: string | null
  annualVolume: string | null
  sampleRequirement: string | null
  deliveryRegion: string | null
  salesOwner: string | null
  faeOwner: string | null
  caseStatus: CaseStatus
  quoteStatus: QuoteStatus
  nextAction: CaseNextAction
  contactName: string
  contactEmail: string
  privacyNoticeVersion: string
  requirement: string | null
  documentReference: string | null
}

export type CreateConversionCaseResult =
  | {ok: true; case: ConversionCase}
  | {ok: false; missing: string[]; case: null}

export function createConversionCase(
  input: ConversionSubmission,
  context: {date?: Date; existingIds?: Iterable<string>} = {}
): CreateConversionCaseResult {
  const missing = missingConversionFields(input)
  if (missing.length) return {ok: false, missing, case: null}

  const requestType = input.requestType
  const ticketId = allocateTicketId({date: context.date, existingIds: context.existingIds})
  return {
    ok: true,
    case: {
      ticketId,
      requestType,
      leadSource: optionalText(input.leadSource) ?? 'website_inquiry',
      originalBrand: trimmed(input.originalBrand),
      originalPn: trimmed(input.originalPn),
      category: trimmed(input.category),
      targetCandidate: optionalText(input.targetCandidate),
      application: optionalText(input.application),
      soc: optionalText(input.soc),
      projectStage: optionalText(input.projectStage),
      annualVolume: optionalText(input.annualVolume),
      sampleRequirement: optionalText(input.sampleRequirement),
      deliveryRegion: optionalText(input.deliveryRegion),
      salesOwner: null,
      faeOwner: null,
      caseStatus: 'new',
      quoteStatus: requestType === 'quote' ? 'pending' : 'not_requested',
      nextAction: INITIAL_NEXT_ACTIONS[requestType],
      contactName: trimmed(input.contactName),
      contactEmail: trimmed(input.contactEmail),
      privacyNoticeVersion: trimmed(input.privacyNoticeVersion),
      requirement: optionalText(input.requirement),
      documentReference: optionalText(input.documentReference),
    },
  }
}

/* 自动回执只确认收件；只有显式批准 SLA 且给出有效小时数时才附加响应时限，
   不自动承诺技术结论或响应时间。 */
export function acknowledgementMessage(input: {
  ticketId: string
  requestType: ConversionRequestType
  slaApproved?: boolean
  slaHours?: number
}): string {
  const ticket = trimmed(input.ticketId)
  const reference = ticket ? `，工单编号：${ticket}` : ''
  const base = `我们已收到你的请求${reference}。本邮件仅确认收件，不代表技术结论。`
  if (
    input.slaApproved === true
    && typeof input.slaHours === 'number'
    && Number.isFinite(input.slaHours)
    && input.slaHours > 0
  ) {
    return `${base} 已批准服务时限：${input.slaHours} 小时内响应。`
  }
  return base
}

/* 无结果也作为商机：提供人工寻源/补资料/联系销售，不提供报价或样品直达。 */
export function conversionActionsForResult(input: {hasCandidate: boolean}): ConversionRequestType[] {
  return input.hasCandidate
    ? ['fae_review', 'engineering_samples', 'quote', 'additional_datasheet', 'contact_sales']
    : ['manual_sourcing', 'additional_datasheet', 'contact_sales']
}

export type CaseViewerRole =
  | 'customer'
  | 'sales'
  | 'manager'
  | 'fae_reviewer'
  | 'fae_owner'
  | 'admin'
  | 'product_data_admin'
  | 'security_privacy_owner'

export type CaseVisibilityInput = {
  role: CaseViewerRole
  isOwnCase?: boolean
  isAssignedSales?: boolean
  isAssignedFae?: boolean
  customerAuthorized?: boolean
}

/* 客户项目默认仅本人、经客户授权且被分配的销售/FAE、管理员可见。 */
export function canViewConversionCase(input: CaseVisibilityInput): boolean {
  if (input.role === 'admin') return true
  if (input.role === 'customer') return input.isOwnCase === true
  const authorized = input.customerAuthorized === true
  if (input.role === 'sales' || input.role === 'manager') {
    return authorized && input.isAssignedSales === true
  }
  if (input.role === 'fae_reviewer' || input.role === 'fae_owner') {
    return authorized && input.isAssignedFae === true
  }
  return false
}
