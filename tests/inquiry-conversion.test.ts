import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  INQUIRY_CONVERSION_RULE_VERSION,
  CONVERSION_REQUEST_TYPES,
  REQUEST_TYPE_LABELS,
  allocateTicketId,
  missingSearchFields,
  canRunBasicSearch,
  missingConversionFields,
  createConversionCase,
  acknowledgementMessage,
  conversionActionsForResult,
  canViewConversionCase,
  type ConversionRequestType,
  type ConversionSubmission,
} from '../lib/inquiry-conversion'

const baseSubmission = (overrides: Partial<ConversionSubmission> = {}): ConversionSubmission => ({
  requestType: 'contact_sales',
  originalBrand: 'Samsung',
  originalPn: 'Test-Orig-8G-A1',
  category: 'eMMC',
  contactName: 'Test Contact',
  contactEmail: 'engineer@example.com',
  privacyConsent: true,
  privacyNoticeVersion: 'v2026-12',
  requirement: 'Need project support',
  ...overrides,
})

const completeSubmission = (requestType: ConversionRequestType): ConversionSubmission => baseSubmission({
  requestType,
  targetCandidate: 'TEST-CAND-8G-B1',
  application: 'industrial',
  soc: 'RK3588',
  projectStage: 'prototype',
  annualVolume: '100000',
  sampleRequirement: '5 pcs',
  deliveryRegion: 'EU',
  documentReference: 'doc-2026-01',
  requirement: 'Please review this project',
})

const fixedDate = new Date('2026-12-16T01:00:00Z')

test('基础查询免注册/免联系方式，仅校验品牌/完整 PN/类别/隐私确认', () => {
  assert.ok(INQUIRY_CONVERSION_RULE_VERSION.length > 0)
  const search = {
    originalBrand: 'Samsung',
    originalPn: 'TEST-ORIG-8G-A1',
    category: 'eMMC',
    privacyConsent: true,
  }
  assert.equal(canRunBasicSearch(search), true)
  assert.deepEqual(missingSearchFields(search), [])
  assert.deepEqual(missingSearchFields({...search, privacyConsent: false}).sort(), ['privacyConsent'])
  assert.deepEqual(
    missingSearchFields({originalPn: 'TEST-ONLY'}).sort(),
    ['category', 'originalBrand', 'privacyConsent']
  )
  assert.equal(canRunBasicSearch({}), false)
})

test('各请求类型齐全时可创建 Case；缺对应业务资料时拒绝并列出缺失项', () => {
  for (const requestType of CONVERSION_REQUEST_TYPES) {
    const ok = createConversionCase(completeSubmission(requestType), {date: fixedDate, existingIds: []})
    assert.equal(ok.ok, true, `${requestType} 应创建成功`)
    if (ok.ok) {
      assert.equal(ok.case.requestType, requestType)
      assert.equal(ok.case.caseStatus, 'new')
      assert.equal(ok.case.quoteStatus, requestType === 'quote' ? 'pending' : 'not_requested')
      assert.equal(ok.case.salesOwner, null)
      assert.equal(ok.case.faeOwner, null)
      assert.ok(ok.case.ticketId.startsWith('IC-CR-20261216-'))
    }
  }

  assert.ok(missingConversionFields(baseSubmission({requestType: 'fae_review'})).includes('soc'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'fae_review'})).includes('application'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'quote'})).includes('annualVolume'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'quote'})).includes('deliveryRegion'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'engineering_samples'})).includes('sampleRequirement'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'additional_datasheet'})).includes('documentReference'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'contact_sales', requirement: ''})).includes('requirement'))
  assert.ok(missingConversionFields(baseSubmission({requestType: 'manual_sourcing', requirement: ''})).includes('requirement'))
})

test('缺必填项或联系方式无效时不创建 Case，不编造 Ticket 或负责人', () => {
  const missing = createConversionCase(baseSubmission({requestType: 'quote'}), {date: fixedDate})
  assert.equal(missing.ok, false)
  if (!missing.ok) {
    assert.equal(missing.case, null)
    assert.deepEqual([...missing.missing].sort(), ['annualVolume', 'deliveryRegion'])
  }

  const badEmail = createConversionCase(baseSubmission({contactEmail: 'not-an-email'}), {date: fixedDate})
  assert.equal(badEmail.ok, false)
  if (!badEmail.ok) assert.ok(badEmail.missing.includes('contactEmail'))

  const noConsent = createConversionCase(baseSubmission({privacyConsent: false}), {date: fixedDate})
  assert.equal(noConsent.ok, false)
  if (!noConsent.ok) assert.ok(noConsent.missing.includes('privacyConsent'))

  const empty = createConversionCase({} as ConversionSubmission, {date: fixedDate})
  assert.equal(empty.ok, false)
  if (!empty.ok) assert.equal(empty.case, null)
})

test('Ticket ID 唯一、不透明、不嵌入邮箱或 PN；冲突时顺延序号', () => {
  assert.equal(allocateTicketId({date: fixedDate, existingIds: []}), 'IC-CR-20261216-0001')
  assert.equal(
    allocateTicketId({date: fixedDate, existingIds: ['IC-CR-20261216-0001']}),
    'IC-CR-20261216-0002'
  )
  assert.equal(
    allocateTicketId({date: fixedDate, existingIds: ['IC-CR-20261216-0001', 'IC-CR-20261216-0003']}),
    'IC-CR-20261216-0004'
  )
  assert.equal(
    allocateTicketId({date: fixedDate, existingIds: ['IC-CR-20261215-0001']}),
    'IC-CR-20261216-0001'
  )
  const ticketId = allocateTicketId({date: fixedDate, existingIds: ['IC-CR-20261216-0001']})
  assert.equal(ticketId.includes('@'), false)
  assert.equal(ticketId.includes('TEST-ORIG'), false)
})

test('CRM Case 映射完整并保留原始 PN 大小写/后缀', () => {
  const result = createConversionCase(
    completeSubmission('quote'),
    {date: fixedDate, existingIds: ['IC-CR-20261216-0001']}
  )
  assert.equal(result.ok, true)
  if (!result.ok) return
  const c = result.case
  assert.equal(c.ticketId, 'IC-CR-20261216-0002')
  assert.equal(c.leadSource, 'website_inquiry')
  assert.equal(c.originalBrand, 'Samsung')
  assert.equal(c.originalPn, 'Test-Orig-8G-A1')
  assert.equal(c.category, 'eMMC')
  assert.equal(c.targetCandidate, 'TEST-CAND-8G-B1')
  assert.equal(c.application, 'industrial')
  assert.equal(c.soc, 'RK3588')
  assert.equal(c.projectStage, 'prototype')
  assert.equal(c.annualVolume, '100000')
  assert.equal(c.sampleRequirement, '5 pcs')
  assert.equal(c.deliveryRegion, 'EU')
  assert.equal(c.contactEmail, 'engineer@example.com')
  assert.equal(c.quoteStatus, 'pending')
  assert.equal(c.nextAction, 'assign_sales_and_prepare_quote')

  const customSource = createConversionCase(
    baseSubmission({leadSource: 'cross_reference', requestType: 'contact_sales'}),
    {date: fixedDate}
  )
  assert.equal(customSource.ok, true)
  if (customSource.ok) assert.equal(customSource.case.leadSource, 'cross_reference')
})

test('请求类型文案与回执不含禁用词；默认回执不承诺响应时限或技术结论', () => {
  const banned = ['兼容', '替代', 'drop-in', '百分比', '即插即用']
  for (const label of Object.values(REQUEST_TYPE_LABELS)) {
    for (const word of banned) {
      assert.equal(label.toLowerCase().includes(word.toLowerCase()), false, `文案不应含 ${word}`)
    }
  }

  const base = acknowledgementMessage({
    ticketId: 'IC-CR-20261216-0001',
    requestType: 'fae_review',
  })
  assert.ok(base.includes('IC-CR-20261216-0001'))
  assert.ok(base.includes('已收到'))
  assert.equal(base.includes('小时'), false)
  for (const word of banned) assert.equal(base.includes(word), false)

  const unapproved = acknowledgementMessage({
    ticketId: 'IC-CR-20261216-0001',
    requestType: 'quote',
    slaApproved: false,
    slaHours: 24,
  })
  assert.equal(unapproved.includes('小时'), false)

  const noHours = acknowledgementMessage({
    ticketId: 'IC-CR-20261216-0001',
    requestType: 'quote',
    slaApproved: true,
  })
  assert.equal(noHours.includes('小时'), false)

  const approved = acknowledgementMessage({
    ticketId: 'IC-CR-20261216-0001',
    requestType: 'quote',
    slaApproved: true,
    slaHours: 24,
  })
  assert.ok(approved.includes('24 小时'))
})

test('无结果可转人工寻源；有结果才提供 FAE/样品/报价等入口', () => {
  const noResult = conversionActionsForResult({hasCandidate: false})
  assert.ok(noResult.includes('manual_sourcing'))
  assert.ok(noResult.includes('additional_datasheet'))
  assert.equal(noResult.includes('quote'), false)
  assert.equal(noResult.includes('engineering_samples'), false)

  const hasResult = conversionActionsForResult({hasCandidate: true})
  for (const action of ['fae_review', 'engineering_samples', 'quote', 'additional_datasheet', 'contact_sales'] as const) {
    assert.ok(hasResult.includes(action), `有结果应提供 ${action}`)
  }
  assert.equal(hasResult.includes('manual_sourcing'), false)
})

test('客户项目可见性遵循最小权限：本人/授权且分配/管理员', () => {
  assert.equal(canViewConversionCase({role: 'customer', isOwnCase: true}), true)
  assert.equal(canViewConversionCase({role: 'customer', isOwnCase: false}), false)

  assert.equal(canViewConversionCase({
    role: 'sales', customerAuthorized: true, isAssignedSales: true,
  }), true)
  assert.equal(canViewConversionCase({
    role: 'sales', customerAuthorized: false, isAssignedSales: true,
  }), false)
  assert.equal(canViewConversionCase({
    role: 'sales', customerAuthorized: true, isAssignedSales: false,
  }), false)

  assert.equal(canViewConversionCase({
    role: 'fae_reviewer', customerAuthorized: true, isAssignedFae: true,
  }), true)
  assert.equal(canViewConversionCase({
    role: 'fae_owner', customerAuthorized: true, isAssignedFae: false,
  }), false)
  assert.equal(canViewConversionCase({
    role: 'product_data_admin', customerAuthorized: true, isAssignedSales: true, isAssignedFae: true,
  }), false)
  assert.equal(canViewConversionCase({role: 'admin'}), true)
})
