import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  FAE_REVIEW_RULE_VERSION,
  REVIEW_DECISION_LABELS,
  REVIEW_REQUIRED_FIELDS,
  canTransitionReview,
  transitionReview,
  missingReviewFields,
  isReviewComplete,
  approvalRequirements,
  targetStateForDecision,
  applyReviewDecision,
  customerVisibleReview,
  detectRevalidationTriggers,
  revalidationStatus,
  canEditSpecDraft,
  canApproveEngineeringConclusion,
  canModifyManufacturerEvidence,
  canEditTechnicalResult,
  canViewCustomerShare,
  canAccessCustomerProject,
  canManagePermissions,
  auditActionForTransition,
  type ProjectRisk,
  type ReviewRecord,
  type ReviewState,
  type RevalidationSnapshot,
  type Reviewer,
} from '../lib/fae-review-workflow'

const fullRecord = (overrides: Partial<ReviewRecord> = {}): ReviewRecord => ({
  originalPn: 'TEST-ORIG-8G-A1',
  candidatePn: 'TEST-CAND-8G-B1',
  originalDatasheetVersion: 'rev1.2',
  candidateDatasheetVersion: 'rev2.0',
  soc: 'RK3588',
  boardRevision: 'revB',
  firmware: 'U-Boot 2024.10',
  pcbPackage: 'FBGA153',
  ballMap: 'JEDEC standard 153-ball',
  powerRails: 'VCC 3.3V / VCCQ 1.8V',
  io: 'HS400',
  timing: 'tRPT within datasheet limit',
  temperature: '-40~85°C',
  workload: 'mixed random 70/30',
  capacity: '8GB',
  usage: 'industrial gateway',
  testEnvironment: 'lab bench 3, 25°C',
  sampleLot: 'LOT-2026-01',
  testReport: 'TR-2026-001',
  anomalies: 'none observed',
  scope: 'project alpha only',
  limitations: 'not validated for other hosts',
  customerValidation: 'run 72h burn-in on customer board',
  ...overrides,
})

const fae: Reviewer = {id: 'fae-1', role: 'fae_reviewer', designated: true}
const admin: Reviewer = {id: 'admin-1', role: 'product_data_admin'}
const second: Reviewer = {id: 'second-1', role: 'second_reviewer'}
const owner: Reviewer = {
  id: 'owner-1',
  role: 'fae_owner',
  qualifiedFor: ['automotive', 'safety_critical', 'medical'],
}

const baseline = (overrides: Partial<RevalidationSnapshot> = {}): RevalidationSnapshot => ({
  originalPn: 'TEST-ORIG-8G-A1',
  candidatePn: 'TEST-CAND-8G-B1',
  originalDatasheetVersion: 'rev1.2',
  candidateDatasheetVersion: 'rev2.0',
  lifecycleStatus: 'active',
  supplyStatus: 'in_stock',
  soc: 'RK3588',
  pcbRevision: 'revB',
  firmware: 'U-Boot 2024.10',
  os: 'Linux 6.1',
  temperature: '-40~85°C',
  fieldFailure: false,
  customerComplaint: false,
  testMethod: 'JEDEC burn-in',
  acceptanceCriteria: '72h no error',
  ...overrides,
})

test('审核状态只按流程合法转换，非法跳转不改变状态', () => {
  assert.ok(FAE_REVIEW_RULE_VERSION.length > 0)
  const legal: [ReviewState, ReviewState][] = [
    ['draft', 'pending_data_review'],
    ['pending_data_review', 'pending_fae_review'],
    ['pending_fae_review', 'needs_customer_info'],
    ['pending_fae_review', 'approved_limited_scope'],
    ['pending_fae_review', 'rejected'],
    ['pending_fae_review', 'no_verified_match'],
    ['needs_customer_info', 'pending_fae_review'],
    ['approved_limited_scope', 'published_or_shared'],
    ['no_verified_match', 'published_or_shared'],
    ['published_or_shared', 'revalidation_required'],
    ['published_or_shared', 'withdrawn'],
    ['revalidation_required', 'pending_fae_review'],
  ]
  for (const [from, to] of legal) {
    assert.equal(canTransitionReview(from, to), true, `${from} → ${to} 应合法`)
  }
  assert.deepEqual(transitionReview('draft', 'approved_limited_scope'), {ok: false, state: 'draft'})
  assert.deepEqual(transitionReview('rejected', 'published_or_shared'), {ok: false, state: 'rejected'})
  assert.deepEqual(transitionReview('pending_fae_review', 'approved_limited_scope'), {
    ok: true,
    state: 'approved_limited_scope',
  })
})

test('审核范围必填字段缺失 → 不完整并列出缺失项；空输入不编造', () => {
  assert.deepEqual(missingReviewFields(fullRecord()), [])
  assert.equal(isReviewComplete(fullRecord()), true)
  const missing = missingReviewFields(fullRecord({ballMap: '', testReport: '   ', scope: ''}))
  assert.deepEqual([...missing].sort(), ['ballMap', 'scope', 'testReport'])
  assert.equal(isReviewComplete(fullRecord({customerValidation: ''})), false)
  assert.ok(REVIEW_REQUIRED_FIELDS.length >= 20)
  assert.equal(missingReviewFields({}).length, REVIEW_REQUIRED_FIELDS.length)
})

test('普通候选需指定 FAE + 数据管理员确认来源；Pin-to-Pin 需第二审核人', () => {
  const standard = approvalRequirements({
    candidateClass: 'potential_functional_alternative',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(standard.satisfied, true)
  assert.equal(standard.required.secondReviewer, false)
  assert.equal(standard.required.faeReviewers, 1)

  const noAdmin = approvalRequirements({
    candidateClass: 'potential_functional_alternative',
    reviewers: [fae],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(noAdmin.satisfied, false)

  const undesignated = approvalRequirements({
    candidateClass: 'potential_functional_alternative',
    reviewers: [{...fae, designated: false}, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(undesignated.satisfied, false)

  const pinOnlyFae = approvalRequirements({
    candidateClass: 'potential_pin_to_pin_candidate',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(pinOnlyFae.satisfied, false)
  assert.equal(pinOnlyFae.required.secondReviewer, true)

  const pinOk = approvalRequirements({
    candidateClass: 'potential_pin_to_pin_candidate',
    reviewers: [fae, second, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(pinOk.satisfied, true)

  const insufficient = approvalRequirements({
    candidateClass: 'insufficient_data',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(insufficient.satisfied, false)
})

test('车规/安全关键/医疗必须由具备对应资质的 fae_owner 升级批准', () => {
  const risks: ProjectRisk[] = ['automotive', 'safety_critical', 'medical']
  for (const projectRisk of risks) {
    const noOwner = approvalRequirements({
      candidateClass: 'potential_functional_alternative',
      projectRisk,
      reviewers: [fae, admin],
      sourceConfirmedByAdminId: 'admin-1',
    })
    assert.equal(noOwner.satisfied, false, `${projectRisk} 不应由普通 FAE 单独批准`)
    assert.equal(noOwner.required.escalatedOwner, true)

    const unqualified = approvalRequirements({
      candidateClass: 'potential_functional_alternative',
      projectRisk,
      reviewers: [fae, {...owner, qualifiedFor: ['medical']}, admin],
      sourceConfirmedByAdminId: 'admin-1',
    })
    if (projectRisk === 'medical') {
      assert.equal(unqualified.satisfied, true)
    } else {
      assert.equal(unqualified.satisfied, false, `${projectRisk} 需要对应资质`)
    }

    const escalated = approvalRequirements({
      candidateClass: 'potential_functional_alternative',
      projectRisk,
      reviewers: [fae, owner, admin],
      sourceConfirmedByAdminId: 'admin-1',
    })
    assert.equal(escalated.satisfied, true)
  }
})

test('决策只映射合法状态；批准只到 approved_limited_scope 且需完整记录与审核要求', () => {
  assert.equal(targetStateForDecision('approved_for_specific_project'), 'approved_limited_scope')
  assert.equal(targetStateForDecision('rejected'), 'rejected')
  assert.equal(targetStateForDecision('no_verified_match'), 'no_verified_match')
  assert.equal(targetStateForDecision('needs_more_data'), 'needs_customer_info')
  assert.equal(targetStateForDecision('potential_candidate'), 'needs_customer_info')
  assert.notEqual(targetStateForDecision('approved_for_specific_project'), 'published_or_shared')

  const approved = applyReviewDecision({
    from: 'pending_fae_review',
    decision: 'approved_for_specific_project',
    record: fullRecord(),
    candidateClass: 'potential_functional_alternative',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(approved.ok, true)
  assert.equal(approved.state, 'approved_limited_scope')
  assert.ok(approved.label.includes('特定项目'))

  const incomplete = applyReviewDecision({
    from: 'pending_fae_review',
    decision: 'approved_for_specific_project',
    record: fullRecord({scope: ''}),
    candidateClass: 'potential_functional_alternative',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(incomplete.ok, false)
  assert.equal(incomplete.state, 'pending_fae_review')
  assert.ok(incomplete.blockers.some((line) => line.includes('scope')))

  const illegal = applyReviewDecision({
    from: 'draft',
    decision: 'approved_for_specific_project',
    record: fullRecord(),
    candidateClass: 'potential_functional_alternative',
    reviewers: [fae, admin],
    sourceConfirmedByAdminId: 'admin-1',
  })
  assert.equal(illegal.ok, false)
  assert.equal(illegal.state, 'draft')
})

test('决策文案不含禁用词；rejected/no_verified_match 不产生批准结论', () => {
  const banned = ['兼容', '替代', 'drop-in', '百分比', '即插即用']
  for (const label of Object.values(REVIEW_DECISION_LABELS)) {
    for (const word of banned) {
      assert.equal(label.toLowerCase().includes(word.toLowerCase()), false, `文案不应含 ${word}`)
    }
  }
  for (const decision of ['rejected', 'no_verified_match'] as const) {
    const result = applyReviewDecision({
      from: 'pending_fae_review',
      decision,
      record: fullRecord(),
      candidateClass: 'potential_functional_alternative',
      reviewers: [],
      sourceConfirmedByAdminId: null,
    })
    assert.equal(result.ok, true)
    assert.equal(result.state, decision)
    assert.notEqual(result.state, 'approved_limited_scope')
  }
})

test('复验触发覆盖 Datasheet/后缀/生命周期供货/系统条件/失效投诉/测试方法，无变化不误报', () => {
  const prior = baseline()
  assert.deepEqual(detectRevalidationTriggers(prior, prior), [])
  assert.deepEqual(revalidationStatus(prior, prior), {needed: false, state: 'unchanged', triggers: []})

  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, candidateDatasheetVersion: 'rev3.0'}), ['datasheet_revision'])
  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, candidatePn: 'TEST-CAND-8G-B2'}), ['pn_suffix_changed'])
  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, supplyStatus: 'nrnd'}), ['lifecycle_or_supply_changed'])
  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, soc: 'RK3588S'}), ['system_condition_changed'])
  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, fieldFailure: true}), ['field_failure_or_complaint'])
  assert.deepEqual(detectRevalidationTriggers(prior, {...prior, acceptanceCriteria: 'new spec'}), ['test_method_changed'])

  const multi = revalidationStatus(prior, {...prior, firmware: 'v2', testMethod: 'new method'})
  assert.equal(multi.needed, true)
  assert.equal(multi.state, 'revalidation_required')
  assert.ok(multi.triggers.includes('system_condition_changed'))
  assert.ok(multi.triggers.includes('test_method_changed'))
})

test('角色权限边界：Data Admin 不批工程结论，FAE 不改原始证据，Sales/Customer 只看获准信息', () => {
  assert.equal(canEditSpecDraft('product_data_admin'), true)
  assert.equal(canApproveEngineeringConclusion('product_data_admin'), false)
  assert.equal(canApproveEngineeringConclusion('fae_reviewer'), true)
  assert.equal(canApproveEngineeringConclusion('fae_owner'), true)
  assert.equal(canApproveEngineeringConclusion('sales'), false)

  assert.equal(canEditTechnicalResult('sales'), false)
  assert.equal(canEditTechnicalResult('fae_reviewer'), true)
  assert.equal(canModifyManufacturerEvidence('fae_reviewer'), false)
  assert.equal(canModifyManufacturerEvidence('fae_owner'), false)

  assert.equal(canViewCustomerShare('sales', {shared: true, ownProject: false}), true)
  assert.equal(canViewCustomerShare('sales', {shared: false, ownProject: false}), false)
  assert.equal(canViewCustomerShare('customer', {shared: true, ownProject: true}), true)
  assert.equal(canViewCustomerShare('customer', {shared: true, ownProject: false}), false)

  assert.equal(canAccessCustomerProject('customer', 'p1', 'p1'), true)
  assert.equal(canAccessCustomerProject('customer', 'p1', 'p2'), false)
  assert.equal(canAccessCustomerProject('fae_reviewer', 'p1', 'p2'), true)
  assert.equal(canManagePermissions('admin'), true)
  assert.equal(canManagePermissions('fae_owner'), false)
})

test('客户可见信息只含获批范围字段，未分享/未批准/缺字段返回 null', () => {
  const internalRecord = {
    ...fullRecord(),
    testReport: 'INTERNAL-REPORT-ONLY',
    anomalies: 'INTERNAL-ANOMALY',
    reviewerId: 'fae-1',
  }
  const view = customerVisibleReview({
    state: 'published_or_shared',
    decision: 'approved_for_specific_project',
    record: internalRecord,
  })
  assert.ok(view)
  assert.equal(view.scope, 'project alpha only')
  assert.equal(view.limitations, 'not validated for other hosts')
  assert.equal(view.customerValidation, 'run 72h burn-in on customer board')
  const serialized = JSON.stringify(view)
  for (const internal of ['INTERNAL-REPORT-ONLY', 'INTERNAL-ANOMALY', 'fae-1', 'testReport', 'anomalies']) {
    assert.equal(serialized.includes(internal), false, `客户视图不应含 ${internal}`)
  }

  assert.equal(customerVisibleReview({
    state: 'approved_limited_scope',
    decision: 'approved_for_specific_project',
    record: fullRecord(),
  }), null)
  assert.equal(customerVisibleReview({
    state: 'published_or_shared',
    decision: 'rejected',
    record: fullRecord(),
  }), null)
  assert.equal(customerVisibleReview({
    state: 'published_or_shared',
    decision: 'approved_for_specific_project',
    record: fullRecord({scope: ''}),
  }), null)
})

test('关键审核转换映射审计动作；无事件转换返回 null', () => {
  assert.equal(auditActionForTransition('approved_limited_scope'), 'mapping.decided')
  assert.equal(auditActionForTransition('rejected'), 'mapping.decided')
  assert.equal(auditActionForTransition('withdrawn'), 'mapping.withdrawn')
  assert.equal(auditActionForTransition('revalidation_required'), 'mapping.revalidation_required')
  assert.equal(auditActionForTransition('published_or_shared'), 'publication.sharing')
  assert.equal(auditActionForTransition('pending_fae_review'), null)
})

test('空输入不编造审核人、记录或客户可见结论', () => {
  assert.equal(approvalRequirements({
    candidateClass: 'potential_functional_alternative',
    reviewers: [],
    sourceConfirmedByAdminId: null,
  }).satisfied, false)
  assert.equal(customerVisibleReview({
    state: 'published_or_shared',
    decision: 'approved_for_specific_project',
    record: {},
  }), null)
  assert.equal(missingReviewFields({}).length, REVIEW_REQUIRED_FIELDS.length)
})
