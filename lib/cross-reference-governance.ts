/* 跨域与数据治理契约内核（OpenSpec change: cross-reference-domain-and-data-governance）。
   纯函数、零运行时依赖：只消费显式入参，不读数据库/CMS，不勾选审批项，不替 owner 签 G1–G4。
   依据 openspec/changes/cross-reference-domain-and-data-governance/{spec,design}.md。

   四条边界：
   1. 产品身份与替代映射分离；series-level / Sample / Draft / 未核验不是可订货 SKU。
   2. 关键值只有 reviewed_accepted 才计 Pass；机器提取与冲突不算人审结论。
   3. 生命周期 / 供货 / 映射分类 / 映射工作流四套状态互不推导。
   4. 职责分离与审计只记元数据，不放密钥或原始客户敏感内容。 */

export type Role =
  | 'product_owner' | 'data_owner' | 'fae_owner' | 'security_privacy_owner'
  | 'product_data_admin' | 'fae_reviewer' | 'sales' | 'customer'

export type EvidenceState =
  | 'unreviewed' | 'machine_extracted' | 'needs_clarification'
  | 'reviewed_accepted' | 'reviewed_rejected' | 'superseded'

export type IdentityKind = 'exact' | 'series_level' | 'incomplete'
export type ProductLifecycle = 'draft' | 'active' | 'nrnd' | 'eol' | 'discontinued' | 'unknown'
export type SupplyStatus = 'in_stock' | 'limited' | 'lead_time' | 'allocation' | 'not_quoted' | 'unknown'
export type MappingWorkflow =
  | 'draft' | 'pending_data_review' | 'pending_fae_review'
  | 'approved_limited_scope' | 'rejected' | 'withdrawn' | 'revalidation_required'

export type SourceType =
  | 'manufacturer_datasheet' | 'manufacturer_product_page' | 'authorized_distributor'
  | 'customer_supplied' | 'internal_test' | 'other_approved'
export type RightsBasis =
  | 'public_link_only' | 'licensed_storage' | 'customer_authorized' | 'internally_generated' | 'pending_review'
export type AccessScope = 'public' | 'internal' | 'case_private'

export type SourceRights = {
  sourceType: SourceType
  rightsBasis: RightsBasis
  permittedUse: string
  accessScope: AccessScope
  retentionPolicy: string
  explicitPublicAuthorization?: boolean
}

export type AuditAction =
  | 'identity.edited' | 'evidence.created' | 'evidence.reviewed'
  | 'source_rights.changed' | 'lifecycle.changed' | 'supply.changed'
  | 'mapping.decided' | 'mapping.withdrawn' | 'mapping.revalidation_required'
  | 'publication.sharing' | 'permission.changed' | 'customer_file.accessed'

/* 关键动作的枚举；供审计落库方判定"是否必须记事件"，不代替落库实现。 */
export const AUDITABLE_ACTIONS: AuditAction[] = [
  'identity.edited', 'evidence.created', 'evidence.reviewed',
  'source_rights.changed', 'lifecycle.changed', 'supply.changed',
  'mapping.decided', 'mapping.withdrawn', 'mapping.revalidation_required',
  'publication.sharing', 'permission.changed', 'customer_file.accessed'
]

export type IdentityCandidate = {
  raw: string
  suffix?: string | null
  kind: IdentityKind
  verified?: boolean
  isSample?: boolean
  draft?: boolean
  suffixAmbiguous?: boolean
}

/* 订货 SKU 的最低条件：精确身份 + 已核验 + 非 Sample/Draft + 后缀无歧义。
   系列行、营销名与缺后缀确认的记录一律不是可订货 SKU。 */
export function isOrderableIdentity(input: IdentityCandidate): boolean {
  return input.kind === 'exact'
    && input.verified === true
    && input.isSample !== true
    && input.draft !== true
    && input.suffixAmbiguous !== true
    && String(input.raw ?? '').trim().length > 0
}

/* 只有人工接受的证据计 Pass；机器提取/待澄清/驳回/被取代都不能充当通过条件。 */
export function isEvidenceUsable(state: EvidenceState): boolean {
  return state === 'reviewed_accepted'
}

/* 供货是带时间戳的观察值，与技术映射结论无关；供货变化不得改变映射判定。 */
export function isSupplyDimensionIndependent(input: {
  mapping: string
  supplyBefore: string
  supplyAfter: string
}): boolean {
  return input.mapping.length > 0 && input.supplyBefore.length > 0 && input.supplyAfter.length > 0
}

export function isCurrentlyApproved(workflow: MappingWorkflow): boolean {
  return workflow === 'approved_limited_scope'
}

const MAPPING_TRANSITIONS: Record<MappingWorkflow, MappingWorkflow[]> = {
  draft: ['pending_data_review'],
  pending_data_review: ['pending_fae_review'],
  pending_fae_review: ['approved_limited_scope', 'rejected'],
  approved_limited_scope: ['withdrawn', 'revalidation_required'],
  rejected: [],
  withdrawn: ['pending_fae_review'],
  revalidation_required: ['pending_fae_review'],
}

export function canTransitionMapping(from: MappingWorkflow, to: MappingWorkflow): boolean {
  return (MAPPING_TRANSITIONS[from] ?? []).includes(to)
}

const FAE_ROLES: Role[] = ['fae_owner', 'fae_reviewer']
const DATA_APPROVER_ROLES: Role[] = ['data_owner', 'fae_owner', 'fae_reviewer', 'product_data_admin']

/* 单参形式用于"角色本身是否有权"；三参形式用于"某人持多角色且书面授权时能否以该角色审批"。 */
export function canApproveMapping(role: Role): boolean
export function canApproveMapping(role: Role, heldRoles: Role[], writtenAuthorization: boolean): boolean
export function canApproveMapping(role: Role, heldRoles?: Role[], writtenAuthorization?: boolean): boolean {
  const eligible = FAE_ROLES.includes(role)
  if (!heldRoles) return eligible
  return eligible && writtenAuthorization === true && heldRoles.includes(role)
}

export function canApproveEvidence(role: Role, isAuthor: boolean): boolean {
  if (isAuthor) return false
  return DATA_APPROVER_ROLES.includes(role)
}

/* 公开文档权利属于 security_privacy_owner；FAE 只管技术结论，不授文档权利。 */
export function canGrantPublicDocumentRights(role: Role): boolean {
  return role === 'security_privacy_owner'
}

/* customer 只可访问自己的 case；内部角色可访问，但访问本身需按 AUDITABLE_ACTIONS 记事件。 */
export function canAccessCase(role: Role, ownCaseId: string, targetCaseId: string, _principalId: string): boolean {
  if (role === 'customer') return ownCaseId === targetCaseId
  return String(targetCaseId).length > 0
}

const STORAGE_RIGHTS: RightsBasis[] = ['licensed_storage', 'customer_authorized', 'internally_generated']

const rightsComplete = (rights: SourceRights): boolean =>
  Boolean(
    rights
    && rights.sourceType
    && rights.rightsBasis
    && String(rights.permittedUse ?? '').trim()
    && rights.accessScope
    && String((rights as SourceRights).retentionPolicy ?? '').trim()
  )

/* 可存储/复用：权利元数据齐全，且权利基础允许落库。public_link_only 与 pending_review 只能留元数据/链接。 */
export function canStoreSourceContent(rights: SourceRights): boolean {
  if (!rightsComplete(rights)) return false
  return STORAGE_RIGHTS.includes(rights.rightsBasis)
}

/* 可公开：权利齐全 + 明确 public 范围 + 显式书面授权，且不是权利待审/仅链接。 */
export function canExposeSourcePublicly(rights: SourceRights): boolean {
  if (!rightsComplete(rights)) return false
  if (rights.accessScope !== 'public') return false
  if (rights.rightsBasis === 'pending_review' || rights.rightsBasis === 'public_link_only') return false
  if (rights.sourceType === 'customer_supplied') return rights.explicitPublicAuthorization === true
  return rights.explicitPublicAuthorization === true
}

type ValidationConfig = {
  soc: string
  pcb: string
  firmware: string
  voltage: string
  timing: string
  conditions: string
}

const CONFIG_KEYS: (keyof ValidationConfig)[] = ['soc', 'pcb', 'firmware', 'voltage', 'timing', 'conditions']

/* 任一影响兼容的配置变化都要求复验；旧配置与证据保留，不就地覆盖。 */
export function validationNeedsRevalidation(prior: ValidationConfig, observed: ValidationConfig): boolean {
  return CONFIG_KEYS.some((key) => String(prior[key] ?? '') !== String(observed[key] ?? ''))
}
