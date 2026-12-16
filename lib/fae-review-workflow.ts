/* FAE 审核工作流契约内核（规划 change 6: fae-review-workflow）。
   纯函数、零运行时依赖：不读 DB/CMS，不写工单，不发通知，不替 FAE/owner 签名。
   依据 docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/07_FAE_Workflow/FAE_REVIEW_WORKFLOW.md。
   复用 C01 的 Role/AuditAction 与 change 5 的 CandidateClass/parsePartIdentity，不复制规则。 */
import type {AuditAction, Role} from './cross-reference-governance'
import {parsePartIdentity, type CandidateClass} from './cross-reference-matching'

export const FAE_REVIEW_RULE_VERSION = 'fae-review-2026-12-16'

export type ReviewState =
  | 'draft'
  | 'pending_data_review'
  | 'pending_fae_review'
  | 'needs_customer_info'
  | 'approved_limited_scope'
  | 'rejected'
  | 'no_verified_match'
  | 'published_or_shared'
  | 'revalidation_required'
  | 'withdrawn'

export type ReviewDecision =
  | 'approved_for_specific_project'
  | 'potential_candidate'
  | 'needs_more_data'
  | 'rejected'
  | 'no_verified_match'

export type ProjectRisk = 'standard' | 'automotive' | 'safety_critical' | 'medical'

export type ReviewerRole = Role | 'second_reviewer' | 'admin'

export type Reviewer = {
  id: string
  role: ReviewerRole
  designated?: boolean
  qualifiedFor?: ProjectRisk[]
}

export type ReviewRecord = {
  originalPn: string
  candidatePn: string
  originalDatasheetVersion: string
  candidateDatasheetVersion: string
  soc: string
  boardRevision: string
  firmware: string
  pcbPackage: string
  ballMap: string
  powerRails: string
  io: string
  timing: string
  temperature: string
  workload: string
  capacity: string
  usage: string
  testEnvironment: string
  sampleLot: string
  testReport: string
  anomalies: string
  scope: string
  limitations: string
  customerValidation: string
}

export const REVIEW_RECORD_FIELDS: readonly (keyof ReviewRecord)[] = [
  'originalPn', 'candidatePn', 'originalDatasheetVersion', 'candidateDatasheetVersion',
  'soc', 'boardRevision', 'firmware', 'pcbPackage', 'ballMap', 'powerRails', 'io', 'timing',
  'temperature', 'workload', 'capacity', 'usage',
  'testEnvironment', 'sampleLot', 'testReport', 'anomalies',
  'scope', 'limitations', 'customerValidation',
]

/* 兼容旧测试/调用方使用的导出名；内容与 REVIEW_RECORD_FIELDS 相同。 */
export const REVIEW_REQUIRED_FIELDS = REVIEW_RECORD_FIELDS

export const REVIEW_DECISION_LABELS: Record<ReviewDecision, string> = {
  approved_for_specific_project: '仅限特定项目验证通过',
  potential_candidate: '潜在候选，需进一步验证',
  needs_more_data: '资料不足，需补充',
  rejected: '已拒绝',
  no_verified_match: '无足够证据支持候选',
}

const REVIEW_TRANSITIONS: Record<ReviewState, ReviewState[]> = {
  draft: ['pending_data_review'],
  pending_data_review: ['pending_fae_review'],
  pending_fae_review: ['needs_customer_info', 'approved_limited_scope', 'rejected', 'no_verified_match'],
  needs_customer_info: ['pending_fae_review', 'withdrawn'],
  approved_limited_scope: ['published_or_shared', 'revalidation_required', 'withdrawn'],
  rejected: [],
  no_verified_match: ['published_or_shared', 'withdrawn'],
  published_or_shared: ['revalidation_required', 'withdrawn'],
  revalidation_required: ['pending_fae_review', 'withdrawn'],
  withdrawn: ['pending_fae_review'],
}

export function canTransitionReview(from: ReviewState, to: ReviewState): boolean {
  return (REVIEW_TRANSITIONS[from] ?? []).includes(to)
}

export function transitionReview(from: ReviewState, to: ReviewState): {ok: boolean; state: ReviewState} {
  return canTransitionReview(from, to) ? {ok: true, state: to} : {ok: false, state: from}
}

const trimmed = (value: unknown): string => String(value ?? '').trim()

/* 审核范围以 FAE_REVIEW_WORKFLOW §2 为准：缺任一字段 → 列出缺失项，不猜、不补默认值。 */
export function missingReviewFields(record: Partial<ReviewRecord> | null | undefined): (keyof ReviewRecord)[] {
  const source = record ?? {}
  return REVIEW_RECORD_FIELDS.filter((key) => trimmed(source[key]).length === 0)
}

export function isReviewComplete(record: Partial<ReviewRecord> | null | undefined): boolean {
  return missingReviewFields(record).length === 0
}

export type ApprovalRequirementInput = {
  candidateClass: CandidateClass
  projectRisk?: ProjectRisk
  reviewers: Reviewer[]
  sourceConfirmedByAdminId?: string | null
}

export type ApprovalRequirements = {
  satisfied: boolean
  blockers: string[]
  required: {
    faeReviewers: number
    secondReviewer: boolean
    escalatedOwner: boolean
    dataAdminSourceConfirmation: boolean
  }
}

const isFaeRole = (role: ReviewerRole): boolean => role === 'fae_reviewer' || role === 'fae_owner'

/* 按 FAE_REVIEW_WORKFLOW §4 计算审批最低要求：
   - 普通候选：至少 1 名指定 FAE + 产品数据管理员确认来源；
   - Pin-to-Pin：另需不同 ID 的第二技术审核人；
   - 车规/安全关键/医疗：另需具备对应资质的 fae_owner 升级批准；
   - insufficient_data / no_verified_match 不能进入批准。 */
export function approvalRequirements(input: ApprovalRequirementInput): ApprovalRequirements {
  const projectRisk = input.projectRisk ?? 'standard'
  const reviewers = (input.reviewers ?? []).filter((reviewer) => trimmed(reviewer?.id).length > 0)
  const required = {
    faeReviewers: 1,
    secondReviewer: input.candidateClass === 'potential_pin_to_pin_candidate',
    escalatedOwner: projectRisk !== 'standard',
    dataAdminSourceConfirmation: true,
  }
  const blockers: string[] = []

  if (input.candidateClass === 'insufficient_data' || input.candidateClass === 'no_verified_match') {
    blockers.push('候选分类不足以进入批准')
  }

  const designatedFae = reviewers.find((reviewer) => isFaeRole(reviewer.role) && reviewer.designated === true)
  if (!designatedFae) blockers.push('缺少指定 FAE 审核人')

  const adminId = trimmed(input.sourceConfirmedByAdminId)
  const adminConfirmed = reviewers.some(
    (reviewer) => reviewer.role === 'product_data_admin' && trimmed(reviewer.id) === adminId
  )
  if (!adminId || !adminConfirmed) blockers.push('缺少产品数据管理员来源确认')

  if (required.secondReviewer) {
    const secondReviewer = reviewers.find(
      (reviewer) => reviewer.role === 'second_reviewer' && reviewer.id !== designatedFae?.id
    )
    if (!secondReviewer) blockers.push('Pin-to-Pin 候选缺少第二技术审核人')
  }

  if (required.escalatedOwner) {
    const escalatedOwner = reviewers.find(
      (reviewer) => reviewer.role === 'fae_owner'
        && Array.isArray(reviewer.qualifiedFor)
        && reviewer.qualifiedFor.includes(projectRisk)
    )
    if (!escalatedOwner) blockers.push(`高风险项目缺少具备 ${projectRisk} 资质的 fae_owner`)
  }

  return {satisfied: blockers.length === 0, blockers, required}
}

export function targetStateForDecision(decision: ReviewDecision): ReviewState | null {
  switch (decision) {
    case 'approved_for_specific_project': return 'approved_limited_scope'
    case 'potential_candidate': return 'needs_customer_info'
    case 'needs_more_data': return 'needs_customer_info'
    case 'rejected': return 'rejected'
    case 'no_verified_match': return 'no_verified_match'
    default: return null
  }
}

export type ReviewDecisionInput = {
  from: ReviewState
  decision: ReviewDecision
  record?: Partial<ReviewRecord> | null
  candidateClass: CandidateClass
  projectRisk?: ProjectRisk
  reviewers?: Reviewer[]
  sourceConfirmedByAdminId?: string | null
}

export type ReviewDecisionResult = {
  ok: boolean
  state: ReviewState
  decision: ReviewDecision
  label: string
  blockers: string[]
}

/* 决策不越权：批准只到 approved_limited_scope，公开分享必须另有 published_or_shared 转换。 */
export function applyReviewDecision(input: ReviewDecisionInput): ReviewDecisionResult {
  const label = REVIEW_DECISION_LABELS[input.decision]
  const target = targetStateForDecision(input.decision)
  if (!target || !canTransitionReview(input.from, target)) {
    return {ok: false, state: input.from, decision: input.decision, label, blockers: ['当前状态不允许该决策']}
  }

  const blockers: string[] = []
  if (input.decision === 'approved_for_specific_project') {
    const missing = missingReviewFields(input.record)
    if (missing.length) blockers.push(`审核记录缺少：${missing.join(', ')}`)
    const requirements = approvalRequirements({
      candidateClass: input.candidateClass,
      projectRisk: input.projectRisk,
      reviewers: input.reviewers ?? [],
      sourceConfirmedByAdminId: input.sourceConfirmedByAdminId,
    })
    if (!requirements.satisfied) blockers.push(...requirements.blockers)
  }

  if (blockers.length) {
    return {ok: false, state: input.from, decision: input.decision, label, blockers}
  }
  return {ok: true, state: target, decision: input.decision, label, blockers: []}
}

export type CustomerVisibleReview = {
  decision: ReviewDecision
  decisionLabel: string
  originalPn: string
  candidatePn: string
  originalDatasheetVersion: string
  candidateDatasheetVersion: string
  scope: string
  limitations: string
  customerValidation: string
}

/* 客户只看到已分享、已限定项目且必填字段齐全的批准结论；内部测试报告/异常/审核人不外泄。 */
export function customerVisibleReview(input: {
  state: ReviewState
  decision: ReviewDecision
  record?: Partial<ReviewRecord> | null
}): CustomerVisibleReview | null {
  if (input.state !== 'published_or_shared') return null
  if (input.decision !== 'approved_for_specific_project') return null
  const record = input.record ?? {}
  const required: (keyof ReviewRecord)[] = [
    'originalPn', 'candidatePn', 'originalDatasheetVersion', 'candidateDatasheetVersion',
    'scope', 'limitations', 'customerValidation',
  ]
  if (required.some((key) => trimmed(record[key]).length === 0)) return null
  return {
    decision: input.decision,
    decisionLabel: REVIEW_DECISION_LABELS[input.decision],
    originalPn: trimmed(record.originalPn),
    candidatePn: trimmed(record.candidatePn),
    originalDatasheetVersion: trimmed(record.originalDatasheetVersion),
    candidateDatasheetVersion: trimmed(record.candidateDatasheetVersion),
    scope: trimmed(record.scope),
    limitations: trimmed(record.limitations),
    customerValidation: trimmed(record.customerValidation),
  }
}

export type RevalidationSnapshot = {
  originalPn: string
  candidatePn: string
  originalDatasheetVersion: string
  candidateDatasheetVersion: string
  lifecycleStatus: string
  supplyStatus: string
  soc: string
  pcbRevision: string
  firmware: string
  os: string
  temperature: string
  fieldFailure: boolean
  customerComplaint: boolean
  testMethod: string
  acceptanceCriteria: string
}

export type RevalidationTrigger =
  | 'datasheet_revision'
  | 'pn_suffix_changed'
  | 'lifecycle_or_supply_changed'
  | 'system_condition_changed'
  | 'field_failure_or_complaint'
  | 'test_method_changed'

const differs = (a: unknown, b: unknown): boolean => trimmed(a) !== trimmed(b)

/* 复验触发以 FAE_REVIEW_WORKFLOW §5 为准；只比较声明的条件，任一变化即要求重新验证。 */
export function detectRevalidationTriggers(prior: RevalidationSnapshot, observed: RevalidationSnapshot): RevalidationTrigger[] {
  const triggers: RevalidationTrigger[] = []

  if (
    differs(prior.originalDatasheetVersion, observed.originalDatasheetVersion)
    || differs(prior.candidateDatasheetVersion, observed.candidateDatasheetVersion)
  ) triggers.push('datasheet_revision')

  if (
    parsePartIdentity(prior.originalPn).suffix !== parsePartIdentity(observed.originalPn).suffix
    || parsePartIdentity(prior.candidatePn).suffix !== parsePartIdentity(observed.candidatePn).suffix
  ) triggers.push('pn_suffix_changed')

  if (
    differs(prior.lifecycleStatus, observed.lifecycleStatus)
    || differs(prior.supplyStatus, observed.supplyStatus)
  ) triggers.push('lifecycle_or_supply_changed')

  if (
    differs(prior.soc, observed.soc)
    || differs(prior.pcbRevision, observed.pcbRevision)
    || differs(prior.firmware, observed.firmware)
    || differs(prior.os, observed.os)
    || differs(prior.temperature, observed.temperature)
  ) triggers.push('system_condition_changed')

  if (
    prior.fieldFailure || observed.fieldFailure
    || prior.customerComplaint || observed.customerComplaint
  ) triggers.push('field_failure_or_complaint')

  if (differs(prior.testMethod, observed.testMethod) || differs(prior.acceptanceCriteria, observed.acceptanceCriteria)) {
    triggers.push('test_method_changed')
  }

  return triggers
}

export function revalidationStatus(
  prior: RevalidationSnapshot,
  observed: RevalidationSnapshot
): {needed: boolean; state: 'revalidation_required' | 'unchanged'; triggers: RevalidationTrigger[]} {
  const triggers = detectRevalidationTriggers(prior, observed)
  return triggers.length
    ? {needed: true, state: 'revalidation_required', triggers}
    : {needed: false, state: 'unchanged', triggers: []}
}

export function canEditSpecDraft(role: ReviewerRole): boolean {
  return role === 'product_data_admin'
}

export function canApproveEngineeringConclusion(role: ReviewerRole): boolean {
  return role === 'fae_reviewer' || role === 'fae_owner'
}

/* 原始厂商证据保持不可变：FAE/审核人不得改写，修订应通过新版本与审计留痕。 */
export function canModifyManufacturerEvidence(_role: ReviewerRole): boolean {
  return false
}

export function canEditTechnicalResult(role: ReviewerRole): boolean {
  return role === 'fae_reviewer' || role === 'fae_owner'
}

const SHARE_VIEW_ROLES: ReviewerRole[] = [
  'fae_reviewer', 'fae_owner', 'second_reviewer', 'product_data_admin', 'sales', 'admin',
]

export function canViewCustomerShare(role: ReviewerRole, input: {shared: boolean; ownProject: boolean}): boolean {
  if (!input.shared) return false
  if (role === 'customer') return input.ownProject
  return SHARE_VIEW_ROLES.includes(role)
}

export function canAccessCustomerProject(role: ReviewerRole, ownProjectId: string, targetProjectId: string): boolean {
  const target = trimmed(targetProjectId)
  if (!target) return false
  if (role === 'customer') return trimmed(ownProjectId) === target
  return SHARE_VIEW_ROLES.includes(role) || role === 'data_owner' || role === 'security_privacy_owner'
}

export function canManagePermissions(role: ReviewerRole): boolean {
  return role === 'admin'
}

export function auditActionForTransition(to: ReviewState): AuditAction | null {
  switch (to) {
    case 'needs_customer_info':
    case 'approved_limited_scope':
    case 'rejected':
    case 'no_verified_match': return 'mapping.decided'
    case 'withdrawn': return 'mapping.withdrawn'
    case 'revalidation_required': return 'mapping.revalidation_required'
    case 'published_or_shared': return 'publication.sharing'
    default: return null
  }
}
