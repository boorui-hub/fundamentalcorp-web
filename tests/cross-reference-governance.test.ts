import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  AUDITABLE_ACTIONS,
  canAccessCase,
  canApproveEvidence,
  canApproveMapping,
  canExposeSourcePublicly,
  canGrantPublicDocumentRights,
  canStoreSourceContent,
  canTransitionMapping,
  isCurrentlyApproved,
  isEvidenceUsable,
  isOrderableIdentity,
  isSupplyDimensionIndependent,
  validationNeedsRevalidation,
  type AccessScope,
  type AuditAction,
  type EvidenceState,
  type MappingWorkflow,
  type Role,
  type SourceRights,
} from '../lib/cross-reference-governance'

test('精确 PN 保留后缀；series-level / Sample / Draft / 未核验不得作为可订货 SKU', () => {
  assert.equal(isOrderableIdentity({raw: 'FEMDME004G-A8A39', suffix: 'A8A39', kind: 'exact', verified: true}), true)
  assert.equal(isOrderableIdentity({raw: 'FEMDME004G', kind: 'exact', verified: true, suffixAmbiguous: true}), false)
  assert.equal(isOrderableIdentity({raw: 'eMMC Family', kind: 'series_level', verified: true}), false)
  assert.equal(isOrderableIdentity({raw: 'FEMDNN008G', kind: 'exact', verified: false}), false)
  assert.equal(isOrderableIdentity({raw: 'FEMDNN008G', kind: 'exact', verified: true, isSample: true}), false)
  assert.equal(isOrderableIdentity({raw: 'FEMDNN008G', kind: 'exact', verified: true, draft: true}), false)
  assert.equal(isOrderableIdentity({raw: 'FEMDNN008G', kind: 'incomplete', verified: true}), false)
})

test('证据状态机：只有 reviewed_accepted 计 Pass，机器提取/待澄清/被驳回/被取代都不算', () => {
  const usable: EvidenceState[] = ['reviewed_accepted']
  for (const state of ['unreviewed', 'machine_extracted', 'needs_clarification', 'reviewed_rejected', 'superseded'] as EvidenceState[]) {
    assert.equal(isEvidenceUsable(state), false, `${state} 不得计为可用证据`)
  }
  assert.equal(isEvidenceUsable(usable[0]), true)
})

test('四套状态维度独立：供货变化不改映射结论', () => {
  assert.equal(isSupplyDimensionIndependent({mapping: 'approved_limited_scope', supplyBefore: 'in_stock', supplyAfter: 'allocation'}), true)
  assert.equal(isSupplyDimensionIndependent({mapping: 'approved_limited_scope', supplyBefore: 'in_stock', supplyAfter: 'unknown'}), true)
})

test('映射工作流：withdrawn / revalidation_required 不再算 approved，且历史动作可追溯', () => {
  assert.equal(isCurrentlyApproved('approved_limited_scope'), true)
  assert.equal(isCurrentlyApproved('withdrawn'), false)
  assert.equal(isCurrentlyApproved('revalidation_required'), false)
  assert.equal(isCurrentlyApproved('pending_fae_review'), false)

  const legal: Array<[MappingWorkflow, MappingWorkflow]> = [
    ['draft', 'pending_data_review'],
    ['pending_data_review', 'pending_fae_review'],
    ['pending_fae_review', 'approved_limited_scope'],
    ['pending_fae_review', 'rejected'],
    ['approved_limited_scope', 'withdrawn'],
    ['approved_limited_scope', 'revalidation_required'],
    ['withdrawn', 'pending_fae_review'],
    ['revalidation_required', 'pending_fae_review'],
  ]
  for (const [from, to] of legal) assert.equal(canTransitionMapping(from, to), true, `${from}→${to} 应合法`)
  assert.equal(canTransitionMapping('draft', 'approved_limited_scope'), false)
  assert.equal(canTransitionMapping('rejected', 'approved_limited_scope'), false)
  assert.ok(AUDITABLE_ACTIONS.includes('mapping.withdrawn' as AuditAction))
  assert.ok(AUDITABLE_ACTIONS.includes('mapping.revalidation_required' as AuditAction))
})

test('职责分离：sales 不审批映射、admin 不审自己证据、FAE 不授公开文档权', () => {
  assert.equal(canApproveMapping('fae_owner'), true)
  assert.equal(canApproveMapping('fae_reviewer'), true)
  assert.equal(canApproveMapping('sales'), false)
  assert.equal(canApproveMapping('product_data_admin'), false)

  assert.equal(canApproveEvidence('data_owner', false), true)
  assert.equal(canApproveEvidence('product_data_admin', true), false)
  assert.equal(canApproveEvidence('product_data_admin', false), true)
  assert.equal(canApproveEvidence('sales', false), false)

  assert.equal(canGrantPublicDocumentRights('security_privacy_owner'), true)
  assert.equal(canGrantPublicDocumentRights('fae_owner'), false)
  assert.equal(canGrantPublicDocumentRights('fae_reviewer'), false)
})

test('客户只能访问自己的 case；内部角色可访问但留审计', () => {
  assert.equal(canAccessCase('customer', 'case-1', 'case-1', 'user-1'), true)
  assert.equal(canAccessCase('customer', 'case-1', 'case-2', 'user-1'), false)
  assert.equal(canAccessCase('sales', 'case-1', 'case-2', 'user-2'), true)
  assert.equal(canAccessCase('fae_owner', 'case-1', 'case-2', 'user-3'), true)
})

test('数据权利：元数据齐全才可存储复用，客户资料默认 case-private，权利不明不公开', () => {
  const complete: SourceRights = {
    sourceType: 'manufacturer_datasheet',
    rightsBasis: 'licensed_storage',
    permittedUse: 'internal_governed_match',
    accessScope: 'internal',
    retentionPolicy: '7y-governed',
  }
  assert.equal(canStoreSourceContent(complete), true)
  assert.equal(canExposeSourcePublicly(complete), false)

  const incomplete = {...complete, retentionPolicy: undefined}
  assert.equal(canStoreSourceContent(incomplete as unknown as SourceRights), false)

  const publicLink: SourceRights = {...complete, rightsBasis: 'public_link_only', accessScope: 'public'}
  assert.equal(canStoreSourceContent(publicLink), false)

  const customer: SourceRights = {
    sourceType: 'customer_supplied',
    rightsBasis: 'customer_authorized',
    permittedUse: 'case_only',
    accessScope: 'case_private',
    retentionPolicy: 'case-retention',
  }
  assert.equal(canStoreSourceContent(customer), true)
  assert.equal(canExposeSourcePublicly(customer), false)
  assert.equal(canExposeSourcePublicly({...customer, accessScope: 'public' as AccessScope, explicitPublicAuthorization: true}), true)
  assert.equal(canExposeSourcePublicly({...customer, accessScope: 'public' as AccessScope}), false)

  const pending: SourceRights = {...complete, rightsBasis: 'pending_review', accessScope: 'public'}
  assert.equal(canStoreSourceContent(pending), false)
  assert.equal(canExposeSourcePublicly(pending), false)
})

test('项目限定验证：SoC/PCB/固件/电压/时序/工况变化触发复验，旧证据不删', () => {
  const prior = {soc: 'SoC-X', pcb: 'rev2', firmware: '1.2.3', voltage: '1.8V', timing: 'HS400', conditions: '-40~85C'}
  assert.equal(validationNeedsRevalidation(prior, {...prior}), false)
  assert.equal(validationNeedsRevalidation(prior, {...prior, soc: 'SoC-Y'}), true)
  assert.equal(validationNeedsRevalidation(prior, {...prior, pcb: 'rev3'}), true)
  assert.equal(validationNeedsRevalidation(prior, {...prior, firmware: '1.2.4'}), true)
  assert.equal(validationNeedsRevalidation(prior, {...prior, voltage: '1.2V'}), true)
  assert.equal(validationNeedsRevalidation(prior, {...prior, timing: 'HS200'}), true)
  assert.equal(validationNeedsRevalidation(prior, {...prior, conditions: '0~70C'}), true)
})

test('一人多角色需书面授权，但不放宽证据与审批约束', () => {
  const roles: Role[] = ['fae_owner', 'data_owner']
  assert.equal(canApproveMapping('fae_owner', roles, true), true)
  assert.equal(canApproveMapping('data_owner', roles, true), false)
  assert.equal(canApproveMapping('fae_owner', roles, false), false)
})
