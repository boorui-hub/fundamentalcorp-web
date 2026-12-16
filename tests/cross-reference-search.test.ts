import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CROSS_REFERENCE_RULE_VERSION,
  INTERNAL_TEST_CATEGORIES,
  PUBLIC_CATEGORIES,
  competitorPublishProblems,
  isEligibleOwnProduct,
  isInternalTestOwnProduct,
  isPublicCompetitorPart,
  normalizeCompetitorKey,
  normalizeModelNumber,
  compareCrossReference,
  searchCrossReferenceData,
  type CompetitorPartLike,
  type OwnProductLike,
  type CandidateRelationLike,
} from '../lib/cross-reference-search'
import {crossReferenceCopy} from '../lib/cross-reference-copy'

const competitor = (overrides: Partial<CompetitorPartLike> = {}): CompetitorPartLike => ({
  id: 101,
  brand: 'Micron',
  modelNumber: 'MTFC256GBCAQTC-IT',
  category: 'eMMC',
  capacity: '256GB',
  interface: 'HS400',
  protocol: 'eMMC 5.1',
  temperature: '-25°C ~ +85°C',
  package: 'FBGA153',
  voltage: 'VCC 2.7-3.6V VCCQ 1.7-1.95V',
  dataRate: null,
  dimensions: null,
  nandFlash: 'TLC',
  busWidth: 'x8',
  componentConfiguration: '256Gb x8',
  sequentialRead: '400',
  sequentialWrite: '300',
  randomReadIops: '4000',
  randomWriteIops: '3000',
  sustainedPerformance: 'stable',
  reliability: '3000 PE cycles',
  bootPartition: '2',
  rpmb: 'supported',
  emmcClass: '400',
  pinCount: '153',
  pageSize: '4KB',
  blockSize: '256KB',
  planeConfiguration: '2-plane',
  eccCapability: '8-bit',
  eccRequirement: '8-bit',
  badBlockManagement: 'supported',
  endurance: '1000 cycles',
  commandCompatibility: 'standard',
  lifecycle: 'active',
  historicalStatus: 'current',
  sourceType: 'manufacturer_product_page',
  sourceName: 'Micron official eMMC catalog',
  sourceUrl: 'https://www.micron.com/products/storage/managed-nand/emmc',
  sourceDocumentVersion: '2025-01-10',
  collectedAt: '2026-12-16',
  verificationStatus: 'source_checked',
  verifiedBy: 'owner@example.com',
  verifiedAt: '2026-12-16T08:00:00.000Z',
  publishedBy: 'owner@example.com',
  publishedAt: '2026-12-16T08:05:00.000Z',
  rightsStatus: 'approved',
  permittedUse: ['storage', 'public_display'],
  accessScope: 'public technical reference',
  retentionPolicy: 'review annually',
  publicationStatus: 'published',
  notes: 'test source',
  ...overrides,
})

const own = (overrides: Partial<OwnProductLike> = {}): OwnProductLike => ({
  id: 201,
  modelNumber: 'FEMDRM256G-A3A56',
  name: 'FORESEE eMMC 256GB',
  slug: 'foresee-emmc-256gb',
  category: 'eMMC',
  publicationStatus: 'published',
  isSample: false,
  specificationsConfirmed: true,
  recordType: 'model',
  capacity: '256GB',
  interface: 'HS400',
  protocol: 'eMMC 5.1',
  temperature: '-25°C~85°C',
  package: 'FBGA153',
  voltage: 'VCC 2.7-3.6V VCCQ 1.7-1.95V',
  dataRate: null,
  dimensions: '11.5×13mm',
  nandFlash: 'TLC',
  busWidth: 'x8',
  componentConfiguration: '256Gb x8',
  sequentialRead: '400 MB/s',
  sequentialWrite: '300 MB/s',
  randomReadIops: '4000 IOPS',
  randomWriteIops: '3000 IOPS',
  sustainedPerformance: 'stable',
  reliability: '3000 PE cycles',
  bootPartition: '2',
  rpmb: 'supported',
  emmcClass: '400',
  pinCount: '153',
  pageSize: '4KB',
  blockSize: '256KB',
  planeConfiguration: '2-plane',
  eccCapability: '8-bit',
  eccRequirement: '8-bit',
  badBlockManagement: 'supported',
  endurance: '1000 cycles',
  commandCompatibility: 'standard',
  datasheets: [{title: 'FORESEE eMMC Datasheet', url: '/api/documents/file/x.pdf'}],
  ...overrides,
})

const relation = (overrides: Partial<CandidateRelationLike> = {}): CandidateRelationLike => ({
  id: 301,
  competitorPart: 101,
  fundamentalProduct: 201,
  reviewStatus: 'candidate',
  publicationStatus: 'published',
  note: '参数参考候选',
  sortOrder: 0,
  ...overrides,
})

test('料号归一化保留原始大小写与后缀，并按品牌生成唯一去重键', () => {
  assert.equal(normalizeModelNumber(' mtfc256gbcaqtc-it '), 'MTFC256GBCAQTCIT')
  assert.equal(normalizeModelNumber('MT29F1G01ABAFD12-IT:F'), 'MT29F1G01ABAFD12ITF')
  assert.equal(normalizeCompetitorKey('Micron', 'MTFC256GBCAQTC-IT'), 'micron:MTFC256GBCAQTCIT')
  assert.equal(normalizeCompetitorKey('Samsung', 'MTFC256GBCAQTC-IT'), 'samsung:MTFC256GBCAQTCIT')
  assert.equal(normalizeCompetitorKey('Micron', '---'), null)
  assert.equal(normalizeCompetitorKey('', 'MTFC256GBCAQTC-IT'), null)
})

test('来源追踪字段齐全且由 Owner 核对发布后才可公开；缺失/未授权/未核对均不可发布', () => {
  assert.deepEqual(competitorPublishProblems(competitor()), [])
  assert.equal(isPublicCompetitorPart(competitor()), true)

  const missingSource = competitor({sourceUrl: ''})
  assert.ok(competitorPublishProblems(missingSource).some((p) => p.includes('sourceUrl')))
  assert.equal(isPublicCompetitorPart(missingSource), false)

  const notChecked = competitor({verificationStatus: 'unverified'})
  assert.ok(competitorPublishProblems(notChecked).some((p) => p.includes('verificationStatus')))
  assert.equal(isPublicCompetitorPart(notChecked), false)

  const noOwner = competitor({verifiedBy: '', publishedBy: ''})
  assert.ok(competitorPublishProblems(noOwner).some((p) => p.includes('verifiedBy')))
  assert.ok(competitorPublishProblems(noOwner).some((p) => p.includes('publishedBy')))
  assert.equal(isPublicCompetitorPart(noOwner), false)

  const noRights = competitor({rightsStatus: 'pending', permittedUse: ['storage']})
  assert.ok(competitorPublishProblems(noRights).some((p) => p.includes('rightsStatus') || p.includes('public_display')))
  assert.equal(isPublicCompetitorPart(noRights), false)

  const noLifecycle = competitor({historicalStatus: '', lifecycle: ''})
  assert.ok(competitorPublishProblems(noLifecycle).some((p) => p.includes('historicalStatus') || p.includes('lifecycle')))
})

test('UFS 只能内部测试，不可公开发布；公开品类仅 eMMC 与 SPI NAND', () => {
  assert.deepEqual([...PUBLIC_CATEGORIES], ['eMMC', 'SPI NAND'])
  assert.deepEqual([...INTERNAL_TEST_CATEGORIES], ['UFS'])
  const ufs = competitor({category: 'UFS'})
  assert.ok(competitorPublishProblems(ufs).some((p) => p.includes('category')))
  assert.equal(isPublicCompetitorPart(ufs), false)
  assert.equal(isEligibleOwnProduct(own({category: 'UFS'})), false)
  assert.equal(isInternalTestOwnProduct(own({category: 'UFS'})), true)
  assert.equal(isEligibleOwnProduct(own()), true)
})

test('自有产品候选口径：草稿/示例/参数未确认/无订货码不可公开', () => {
  assert.equal(isEligibleOwnProduct(own()), true)
  assert.equal(isEligibleOwnProduct(own({publicationStatus: 'draft'})), false)
  assert.equal(isEligibleOwnProduct(own({isSample: true})), false)
  assert.equal(isEligibleOwnProduct(own({specificationsConfirmed: false})), false)
  assert.equal(isEligibleOwnProduct(own({modelNumber: ''})), false)
  assert.equal(isEligibleOwnProduct(own({recordType: 'overview'})), false)
})

test('eMMC 三态对比：一致/差异/未知分开，未知不计通过且差异显式列出', () => {
  const result = compareCrossReference(
    competitor(),
    own({capacity: '128GB', protocol: 'eMMC 5.0', voltage: null})
  )
  assert.equal(result.ruleVersion, CROSS_REFERENCE_RULE_VERSION)
  assert.equal(result.categoryDiffers, false)
  assert.equal(result.fields.find((f) => f.key === 'capacity')?.verdict, 'differs')
  assert.equal(result.fields.find((f) => f.key === 'protocol')?.verdict, 'differs')
  assert.equal(result.fields.find((f) => f.key === 'interface')?.verdict, 'match')
  assert.equal(result.fields.find((f) => f.key === 'temperature')?.verdict, 'match')
  assert.equal(result.fields.find((f) => f.key === 'package')?.verdict, 'match')
  assert.equal(result.fields.find((f) => f.key === 'voltage')?.verdict, 'unknown')
  assert.deepEqual(result.differences.sort(), ['capacity', 'protocol'])
  assert.deepEqual(result.unknowns, ['voltage'])
  assert.equal(result.summary, 'differences_present')
  assert.ok(result.fields.every((f) => ['match', 'differs', 'unknown'].includes(f.verdict)))
})

test('规范化规则：GB 与 Gb 区分、温度范围、多轨电压、接口模式与封装顺序可比较', () => {
  const gbVsGb = compareCrossReference(
    competitor({category: 'SPI NAND', capacity: '8GB', interface: 'SPI x1/x2/x4 (Standard / Dual / Quad)', protocol: null, voltage: '3.3V', package: 'WSON8', temperature: '-40°C ~ +85°C (Tc)', dataRate: '108MHz'}),
    own({category: 'SPI NAND', capacity: '8Gb', interface: 'SPI x4/x2/x1 (Standard/Dual/Quad)', protocol: null, voltage: '3.3V', package: 'WSON8', temperature: '-40°C~+85°C', dataRate: '108 MHz'})
  )
  assert.equal(gbVsGb.fields.find((f) => f.key === 'capacity')?.verdict, 'differs')
  assert.equal(gbVsGb.fields.find((f) => f.key === 'interface')?.verdict, 'match')
  assert.equal(gbVsGb.fields.find((f) => f.key === 'temperature')?.verdict, 'match')
  assert.equal(gbVsGb.fields.find((f) => f.key === 'voltage')?.verdict, 'match')
  assert.equal(gbVsGb.fields.find((f) => f.key === 'dataRate')?.verdict, 'match')
  assert.ok(!gbVsGb.fields.some((f) => f.key === 'protocol'))

  const sameGb = compareCrossReference(competitor({capacity: '8Gb'}), own({capacity: '8Gb'}))
  assert.equal(sameGb.fields.find((f) => f.key === 'capacity')?.verdict, 'match')

  const packageOrder = compareCrossReference(
    competitor({package: '153FBGA', voltage: 'VCC 2.7-3.6V VCCQ 1.7-1.95V'}),
    own({package: 'FBGA153', voltage: 'VCC 2.7 - 3.6V VCCQ 1.7 - 1.95V'})
  )
  assert.equal(packageOrder.fields.find((f) => f.key === 'package')?.verdict, 'match')
  assert.equal(packageOrder.fields.find((f) => f.key === 'voltage')?.verdict, 'match')

  const unknownTemp = compareCrossReference(competitor({temperature: 'unknown'}), own({temperature: ''}))
  assert.equal(unknownTemp.fields.find((f) => f.key === 'temperature')?.verdict, 'unknown')
})

test('扩展字段：eMMC / SPI NAND 细分参数参与三态对比，缺失保持 unknown 且性能数值可归一', () => {
  const emmc = compareCrossReference(
    competitor({sequentialRead: '400', componentConfiguration: '256Gb x8', rpmb: 'supported'}),
    own({sequentialRead: '400 MB/s', componentConfiguration: '256Gb x8', rpmb: null, busWidth: 'x4'})
  )
  const verdict = (key: string) => emmc.fields.find((f) => f.key === key)?.verdict
  assert.equal(verdict('sequentialRead'), 'match')
  assert.equal(verdict('componentConfiguration'), 'match')
  assert.equal(verdict('rpmb'), 'unknown')
  assert.equal(verdict('busWidth'), 'differs')
  assert.ok(emmc.unknowns.includes('rpmb'))

  const spi = compareCrossReference(
    competitor({category: 'SPI NAND', pageSize: '2KB', eccCapability: '8-bit', planeConfiguration: '2-plane'}),
    own({category: 'SPI NAND', pageSize: '2KB', eccCapability: null, planeConfiguration: '2-plane'})
  )
  assert.equal(spi.fields.find((f) => f.key === 'pageSize')?.verdict, 'match')
  assert.equal(spi.fields.find((f) => f.key === 'planeConfiguration')?.verdict, 'match')
  assert.equal(spi.fields.find((f) => f.key === 'eccCapability')?.verdict, 'unknown')
  assert.ok(spi.unknowns.includes('eccCapability'))
  assert.deepEqual(spi.differences, [])
  assert.equal(spi.summary, 'insufficient_data')
})

test('跨品类永不比较/永不生成候选', () => {
  const cross = compareCrossReference(competitor({category: 'eMMC'}), own({category: 'SPI NAND'}))
  assert.equal(cross.categoryDiffers, true)
  assert.equal(cross.fields.length, 0)
  assert.equal(cross.summary, 'insufficient_data')

  const res = searchCrossReferenceData({
    query: 'MTFC256GBCAQTC-IT',
    competitorParts: [competitor()],
    ownProducts: [own({category: 'SPI NAND', capacity: '256GB'})],
    candidates: [relation()],
  })
  assert.equal(res.status, 'ok')
  if (res.status === 'ok' && res.direction === 'competitor-to-own') {
    assert.equal(res.candidates.length, 0)
  } else {
    assert.fail('应为竞品到自有方向')
  }
})

test('候选关系排除：拒绝/未发布/自有产品不合格/未授权竞品不展示', () => {
  const baseInput = {
    query: 'MTFC256GBCAQTC-IT',
    competitorParts: [competitor()],
    ownProducts: [own(), own({id: 202, modelNumber: 'FEMDRM128G-A3A56'}), own({id: 203, modelNumber: 'SAMPLE-X', isSample: true})],
  }
  const rejected = searchCrossReferenceData({...baseInput, candidates: [relation({reviewStatus: 'rejected'})]})
  assert.equal(rejected.status, 'ok')
  if (rejected.status === 'ok' && rejected.direction === 'competitor-to-own') assert.equal(rejected.candidates.length, 0)

  const draftRel = searchCrossReferenceData({...baseInput, candidates: [relation({publicationStatus: 'draft'})]})
  if (draftRel.status === 'ok' && draftRel.direction === 'competitor-to-own') assert.equal(draftRel.candidates.length, 0)

  const sampleCand = searchCrossReferenceData({
    ...baseInput,
    ownProducts: [own({id: 203, modelNumber: 'SAMPLE-X', isSample: true})],
    candidates: [relation({fundamentalProduct: 203})],
  })
  if (sampleCand.status === 'ok' && sampleCand.direction === 'competitor-to-own') assert.equal(sampleCand.candidates.length, 0)

  const privateComp = searchCrossReferenceData({
    ...baseInput,
    competitorParts: [competitor({verificationStatus: 'unverified'})],
    candidates: [relation()],
  })
  assert.equal(privateComp.status, 'not_found')
})

test('候选匹配不自动等于替代认证：全一致仍为 Candidate，无百分比/禁用词，包含参考声明', () => {
  const res = searchCrossReferenceData({
    query: 'MTFC256GBCAQTC-IT',
    competitorParts: [competitor()],
    ownProducts: [own()],
    candidates: [relation()],
  })
  assert.equal(res.status, 'ok')
  if (!(res.status === 'ok' && res.direction === 'competitor-to-own')) return assert.fail('方向错误')
  const cand = res.candidates[0]!
  assert.equal(cand.reviewStatus, 'candidate')
  assert.equal(cand.summary, 'parameter_consistent')
  assert.equal(cand.differences.length, 0)
  assert.equal(cand.unknowns.length, 0)
  const text = JSON.stringify(res)
  for (const banned of ['100%', 'drop-in', '即插即用', '完全兼容', '兼容百分比', '兼容率']) {
    assert.equal(text.includes(banned), false, `不应含 ${banned}`)
  }
  assert.ok(crossReferenceCopy('zh').disclaimer.includes('样品'))
  assert.ok(crossReferenceCopy('en').disclaimer.toLowerCase().includes('sample'))
  assert.ok(crossReferenceCopy('zh').disclaimer.includes('不构成兼容保证'))
})

test('排序按差异少→未知少→状态→sortOrder→型号，不依赖销量或商业信号', () => {
  const rels: CandidateRelationLike[] = [
    relation({id: 1, fundamentalProduct: 201, reviewStatus: 'candidate', sortOrder: 5}),
    relation({id: 2, fundamentalProduct: 202, reviewStatus: 'parameter_checked', sortOrder: 2}),
    relation({id: 3, fundamentalProduct: 203, reviewStatus: 'candidate', sortOrder: 0}),
  ]
  const products: OwnProductLike[] = [
    own({id: 201, modelNumber: 'MODEL-A', capacity: '128GB', voltage: null}), // differs + unknown
    own({id: 202, modelNumber: 'MODEL-B', capacity: '256GB', voltage: null}), // unknown only
    own({id: 203, modelNumber: 'MODEL-C'}), // all match
  ]
  const res = searchCrossReferenceData({
    query: 'MTFC256GBCAQTC-IT',
    competitorParts: [competitor()],
    ownProducts: products,
    candidates: rels,
  })
  assert.equal(res.status, 'ok')
  if (!(res.status === 'ok' && res.direction === 'competitor-to-own')) return assert.fail('方向错误')
  assert.deepEqual(res.candidates.map((c) => c.ownProduct.modelNumber), ['MODEL-C', 'MODEL-B', 'MODEL-A'])
})

test('生命周期与历史资料：EOL/历史/待核实状态保留并在响应中标出，不伪装成现役', () => {
  const eol = competitor({
    modelNumber: 'MTFC64GAXAQEA-WT',
    lifecycle: 'eol',
    historicalStatus: 'current',
  })
  const historical = competitor({
    id: 102,
    brand: 'Samsung',
    modelNumber: 'KLM8G1GEAC-B031',
    lifecycle: 'unknown',
    historicalStatus: 'historical',
    sourceUrl: 'https://download.semiconductor.samsung.com/resources/brochure/Samsung_eMMC_2013-0.pdf',
    sourceDocumentVersion: '2013-0',
  })
  const verify = competitor({
    id: 103,
    brand: 'SK hynix',
    modelNumber: 'H26M41208HPR',
    lifecycle: 'unknown',
    historicalStatus: 'verify_lifecycle',
    sourceUrl: 'https://product.skhynix.com/download.do?attNo=266&attTypeCd=SKT02',
    package: '153FBGA',
    capacity: '8GB',
    sourceDocumentVersion: '2020',
  })
  for (const part of [eol, historical, verify]) {
    assert.equal(isPublicCompetitorPart(part), true)
  }
  const res = searchCrossReferenceData({
    query: 'KLM8G1GEAC-B031',
    competitorParts: [historical],
    ownProducts: [own()],
    candidates: [relation({competitorPart: 102})],
  })
  assert.equal(res.status, 'ok')
  if (res.status === 'ok' && res.direction === 'competitor-to-own') {
    assert.equal(res.competitor.eol, false)
    assert.equal(res.competitor.historical, true)
    assert.equal(res.competitor.historicalStatus, 'historical')
    assert.equal(res.competitor.lifecycle, 'unknown')
  } else {
    assert.fail('方向错误')
  }
  const eolView = searchCrossReferenceData({
    query: 'MTFC64GAXAQEA-WT',
    competitorParts: [eol],
    ownProducts: [own()],
    candidates: [relation()],
  })
  if (eolView.status === 'ok' && eolView.direction === 'competitor-to-own') {
    assert.equal(eolView.competitor.eol, true)
    assert.equal(eolView.competitor.lifecycle, 'eol')
  } else assert.fail('方向错误')
})

test('双向搜索：竞品料号→自有候选，自有料号→竞品对标；空/未收录有明确状态', () => {
  const input = {
    competitorParts: [competitor()],
    ownProducts: [own()],
    candidates: [relation()],
  }
  const forward = searchCrossReferenceData({...input, query: 'mtfc256gbcaqtc-it'})
  assert.equal(forward.status, 'ok')
  if (forward.status === 'ok' && forward.direction === 'competitor-to-own') {
    assert.equal(forward.competitor.modelNumber, 'MTFC256GBCAQTC-IT')
    assert.equal(forward.candidates[0]!.ownProduct.href, '/products/foresee-emmc-256gb')
    assert.equal(forward.candidates[0]!.ownProduct.datasheets[0]!.url, '/api/documents/file/x.pdf')
  } else assert.fail('应为竞品方向')

  const reverse = searchCrossReferenceData({...input, query: 'FEMDRM256G-A3A56'})
  assert.equal(reverse.status, 'ok')
  if (reverse.status === 'ok' && reverse.direction === 'own-to-competitor') {
    assert.equal(reverse.ownProduct.modelNumber, 'FEMDRM256G-A3A56')
    assert.equal(reverse.benchmarks.length, 1)
    assert.equal(reverse.benchmarks[0]!.competitor.modelNumber, 'MTFC256GBCAQTC-IT')
    assert.equal(reverse.benchmarks[0]!.summary, 'parameter_consistent')
  } else assert.fail('应为自有方向')

  const missing = searchCrossReferenceData({...input, query: 'NO-SUCH-PART'})
  assert.equal(missing.status, 'not_found')
  const empty = searchCrossReferenceData({...input, query: '   '})
  assert.equal(empty.status, 'empty')
})

test('UFS 内部测试可识别自有产品，但公开搜索与公开响应不返回 UFS', () => {
  const ufsOwn = own({id: 204, category: 'UFS', modelNumber: 'UFS-INTERNAL-TEST'})
  assert.equal(isInternalTestOwnProduct(ufsOwn), true)
  const res = searchCrossReferenceData({
    query: 'UFS-INTERNAL-TEST',
    competitorParts: [],
    ownProducts: [ufsOwn],
    candidates: [],
  })
  assert.equal(res.status, 'not_found')
})

test('i18n：en 默认、zh 完整、vi 缺失回退 en 且不出现中文', () => {
  const en = crossReferenceCopy(undefined)
  const zh = crossReferenceCopy('zh')
  const vi = crossReferenceCopy('vi')
  assert.deepEqual(crossReferenceCopy(null), en)
  assert.deepEqual(crossReferenceCopy('xx'), en)
  assert.equal(en.title.includes('Storage Cross-Reference'), true)
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  assert.notEqual(zh.disclaimer, en.disclaimer)
  assert.equal(JSON.stringify(vi).match(/[\u4e00-\u9fff]/), null)
  assert.equal(vi.disclaimer, en.disclaimer)
  assert.equal(vi.fieldLabels.capacity, en.fieldLabels.capacity)
  for (const key of Object.keys(en.fieldLabels)) assert.ok(zh.fieldLabels[key], `zh 缺字段标签 ${key}`)
})
