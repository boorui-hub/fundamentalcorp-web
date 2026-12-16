import {test} from 'node:test'
import assert from 'node:assert/strict'
import type {SourceRights} from '../lib/cross-reference-governance'
import {
  SECURITY_PRIVACY_SEO_RULE_VERSION,
  DEFAULT_UPLOAD_POLICY,
  validateUpload,
  canAdvanceUpload,
  parseSandboxPlan,
  canUseCustomerFileForTraining,
  canExposeFilePublicly,
  canAccessUploadedFile,
  mfaRequirement,
  SENSITIVE_OPERATIONS,
  auditRequiredFor,
  missingCompetitorSourceFields,
  competitorSourceComplete,
  canAutomatedCollectCompetitorSource,
  COMPETITOR_BRAND_DISCLAIMER,
  seoPolicyForReferencePath,
  robotsDirective,
  referenceHreflang,
  canEmitIndexableSchema,
} from '../lib/security-privacy-seo'

test('上传策略：类型/大小/页数/解压大小/解析时间/并发任一超限即拒绝并列出原因', () => {
  assert.ok(SECURITY_PRIVACY_SEO_RULE_VERSION.length > 0)
  assert.equal(DEFAULT_UPLOAD_POLICY.maxBytes, 20 * 1024 * 1024)

  const ok = validateUpload({
    kind: 'pdf',
    bytes: 1024,
    pages: 10,
    uncompressedBytes: 2048,
    parseMs: 1000,
    concurrentJobs: 1,
  })
  assert.deepEqual(ok, {allowed: true, reasons: []})

  assert.deepEqual(validateUpload({kind: 'exe', bytes: 10}).reasons, ['type'])
  assert.ok(validateUpload({kind: 'pdf', bytes: DEFAULT_UPLOAD_POLICY.maxBytes + 1}).reasons.includes('size'))
  assert.ok(validateUpload({kind: 'pdf', bytes: 10, pages: DEFAULT_UPLOAD_POLICY.maxPages + 1}).reasons.includes('pages'))
  assert.ok(validateUpload({
    kind: 'pdf', bytes: 10, uncompressedBytes: DEFAULT_UPLOAD_POLICY.maxUncompressedBytes + 1,
  }).reasons.includes('uncompressed_size'))
  assert.ok(validateUpload({kind: 'pdf', bytes: 10, parseMs: DEFAULT_UPLOAD_POLICY.maxParseMs + 1}).reasons.includes('parse_time'))
  assert.ok(validateUpload({
    kind: 'pdf', bytes: 10, concurrentJobs: DEFAULT_UPLOAD_POLICY.maxConcurrentJobs + 1,
  }).reasons.includes('concurrency'))

  const empty = validateUpload({kind: '', bytes: 0})
  assert.equal(empty.allowed, false)
  assert.ok(empty.reasons.includes('type'))
  assert.ok(empty.reasons.includes('size'))
})

test('上传状态不可跳过隔离/扫描；扫描未通过不能进入解析', () => {
  assert.equal(canAdvanceUpload('received', 'quarantined'), true)
  assert.equal(canAdvanceUpload('received', 'parsed'), false)
  assert.equal(canAdvanceUpload('quarantined', 'parsed'), false)
  assert.equal(canAdvanceUpload('quarantined', 'scanned'), true)
  assert.equal(canAdvanceUpload('scanned', 'parsed', false), false)
  assert.equal(canAdvanceUpload('scanned', 'parsed', true), true)
  assert.equal(canAdvanceUpload('received', 'rejected'), true)
  assert.equal(canAdvanceUpload('parsed', 'quarantined'), false)
})

test('解析沙箱固定隔离 worker，脚本/链接/附件执行恒为 false', () => {
  const pdf = parseSandboxPlan('pdf')
  assert.equal(pdf.worker, 'isolated')
  assert.equal(pdf.executeScripts, false)
  assert.equal(pdf.followLinks, false)
  assert.equal(pdf.openAttachments, false)

  const exe = parseSandboxPlan('exe')
  assert.equal(exe.worker, null)
  assert.equal(exe.executeScripts, false)
  assert.equal(exe.followLinks, false)
  assert.equal(exe.openAttachments, false)
})

test('客户上传默认不用于训练；仅单独明确授权可训练；内部资料不受客户限制', () => {
  assert.equal(canUseCustomerFileForTraining({ownerType: 'customer'}), false)
  assert.equal(canUseCustomerFileForTraining({ownerType: 'customer', explicitTrainingConsent: false}), false)
  assert.equal(canUseCustomerFileForTraining({ownerType: 'customer', explicitTrainingConsent: true}), true)
  assert.equal(canUseCustomerFileForTraining({ownerType: 'internal'}), true)
})

test('客户上传文件永不公开；文件访问复用项目最小可见性', () => {
  const publicRights: SourceRights = {
    sourceType: 'manufacturer_datasheet',
    rightsBasis: 'licensed_storage',
    permittedUse: 'publish approved specifications',
    accessScope: 'public',
    retentionPolicy: '5 years',
    explicitPublicAuthorization: true,
  }
  const pendingRights: SourceRights = {...publicRights, rightsBasis: 'pending_review'}

  assert.equal(canExposeFilePublicly({ownerType: 'customer', rights: publicRights}), false)
  assert.equal(canExposeFilePublicly({ownerType: 'internal', rights: publicRights}), true)
  assert.equal(canExposeFilePublicly({ownerType: 'internal', rights: pendingRights}), false)
  assert.equal(canExposeFilePublicly({ownerType: 'internal'}), false)

  assert.equal(canAccessUploadedFile({role: 'customer', isOwnCase: true}), true)
  assert.equal(canAccessUploadedFile({role: 'customer', isOwnCase: false}), false)
  assert.equal(canAccessUploadedFile({
    role: 'sales', customerAuthorized: true, isAssignedSales: true,
  }), true)
  assert.equal(canAccessUploadedFile({
    role: 'sales', customerAuthorized: false, isAssignedSales: true,
  }), false)
  assert.equal(canAccessUploadedFile({
    role: 'product_data_admin', customerAuthorized: true, isAssignedSales: true, isAssignedFae: true,
  }), false)
  assert.equal(canAccessUploadedFile({role: 'admin'}), true)
})

test('MFA：管理员/FAE 要求，身份系统不支持时不伪装已启用；其他角色不强制', () => {
  assert.deepEqual(mfaRequirement('admin', true), {required: true, enforced: true})
  assert.deepEqual(mfaRequirement('fae_reviewer', false), {required: true, enforced: false})
  assert.deepEqual(mfaRequirement('fae_owner', true), {required: true, enforced: true})
  assert.deepEqual(mfaRequirement('sales', true), {required: false, enforced: false})
  assert.deepEqual(mfaRequirement('customer', true), {required: false, enforced: false})
})

test('查询/导出/下载/批准/撤销/删除均要求审计；普通公开浏览不要求', () => {
  assert.deepEqual([...SENSITIVE_OPERATIONS].sort(), ['approve', 'delete', 'download', 'export', 'query', 'withdraw'])
  for (const action of SENSITIVE_OPERATIONS) {
    assert.equal(auditRequiredFor(action), true, `${action} 应要求审计`)
  }
  assert.equal(auditRequiredFor('public_view'), false)
  assert.equal(auditRequiredFor(''), false)
})

test('竞品来源元数据缺一不可；受限访问或权利不允许时禁止自动采集', () => {
  const source = {
    sourceUrl: 'https://example.com/datasheet.pdf',
    version: 'rev1.0',
    publishedAt: '2026-01-01',
    accessedAt: '2026-12-16',
    rightsBasis: 'licensed_storage',
  }
  assert.deepEqual(missingCompetitorSourceFields(source), [])
  assert.equal(competitorSourceComplete(source), true)
  assert.deepEqual(
    missingCompetitorSourceFields({...source, sourceUrl: '', rightsBasis: '  '}).sort(),
    ['rightsBasis', 'sourceUrl']
  )
  assert.equal(competitorSourceComplete({}), false)

  assert.equal(canAutomatedCollectCompetitorSource({
    accessRestricted: true, rightsBasis: 'licensed_storage', permittedUse: 'internal comparison',
  }), false)
  assert.equal(canAutomatedCollectCompetitorSource({
    accessRestricted: false, rightsBasis: 'public_link_only', permittedUse: 'link only',
  }), false)
  assert.equal(canAutomatedCollectCompetitorSource({
    accessRestricted: false, rightsBasis: 'licensed_storage', permittedUse: 'internal comparison',
  }), true)
  assert.equal(canAutomatedCollectCompetitorSource({
    accessRestricted: false, rightsBasis: 'licensed_storage', permittedUse: '',
  }), false)

  assert.ok(COMPETITOR_BRAND_DISCLAIMER.includes('归各自权利人所有'))
  assert.ok(COMPETITOR_BRAND_DISCLAIMER.includes('不构成'))
  for (const word of ['兼容', '替代', 'drop-in', '百分比', '即插即用']) {
    assert.equal(COMPETITOR_BRAND_DISCLAIMER.includes(word), false)
  }
})

test('SEO：仅白名单公开页可索引，结果页/查询参数/未知路径默认 noindex', () => {
  const home = seoPolicyForReferencePath('/cross-reference')
  assert.deepEqual(home, {index: true, follow: true, reason: 'public_intro'})
  assert.equal(seoPolicyForReferencePath('/cross-reference/').index, true)
  assert.equal(seoPolicyForReferencePath('/cross-reference/how-it-works/').index, true)

  const result = seoPolicyForReferencePath('/cross-reference/results/opaque-id')
  assert.equal(result.index, false)
  assert.equal(result.follow, false)

  const query = seoPolicyForReferencePath('/cross-reference?pn=TEST-ORIG-8G-A1')
  assert.equal(query.index, false)
  assert.equal(query.follow, true)

  assert.equal(seoPolicyForReferencePath('/cross-reference/how-it-works?foo=1').index, false)
  assert.equal(seoPolicyForReferencePath('/cross-reference/unknown').index, false)
  const empty = seoPolicyForReferencePath('')
  assert.equal(empty.index, false)
  assert.equal(empty.follow, false)

  assert.equal(robotsDirective(home), 'index, follow')
  assert.equal(robotsDirective(result), 'noindex, nofollow')
  assert.equal(robotsDirective(query), 'noindex, follow')
})

test('hreflang：EN 为主与 x-default，ZH 完整；非法 origin/缺路径返回 null', () => {
  const links = referenceHreflang({
    origin: 'https://www.example.com/',
    enPath: '/cross-reference',
    zhPath: '/zh/cross-reference',
  })
  assert.deepEqual(links, {
    en: 'https://www.example.com/cross-reference',
    'zh-CN': 'https://www.example.com/zh/cross-reference',
    'x-default': 'https://www.example.com/cross-reference',
  })
  assert.equal(referenceHreflang({origin: 'not-a-url', enPath: '/a', zhPath: '/b'}), null)
  assert.equal(referenceHreflang({origin: 'https://www.example.com', enPath: '', zhPath: '/b'}), null)
  assert.equal(referenceHreflang({origin: 'https://www.example.com', enPath: '/a', zhPath: ''}), null)
})

test('结构化数据可信门：必须人审且有证据，示例数据不得输出可索引 schema', () => {
  assert.equal(canEmitIndexableSchema({humanApproved: true, hasEvidence: true}), true)
  assert.equal(canEmitIndexableSchema({humanApproved: true, hasEvidence: true, isSample: true}), false)
  assert.equal(canEmitIndexableSchema({humanApproved: false, hasEvidence: true}), false)
  assert.equal(canEmitIndexableSchema({humanApproved: true, hasEvidence: false}), false)
  assert.equal(canEmitIndexableSchema({humanApproved: false, hasEvidence: false}), false)
})

test('空输入不编造来源、许可或索引结论', () => {
  assert.equal(validateUpload({kind: '', bytes: 0}).allowed, false)
  assert.equal(competitorSourceComplete({}), false)
  assert.equal(canExposeFilePublicly({ownerType: 'internal'}), false)
  assert.equal(seoPolicyForReferencePath('').index, false)
})
