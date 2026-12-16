/* Storage Cross-Reference 页面语言资源。
   规则：en 默认；zh 完整；vi 暂不要求完整翻译，缺失文案统一回退 en，禁止回退中文。
   料号、Datasheet 原文与技术单位不在此翻译，页面直接展示原始值。 */

export type CrossReferenceLocale = 'en' | 'zh' | 'vi'

export type CrossReferenceCopy = {
  kicker: string
  title: string
  description: string
  subtitle: string
  searchPlaceholder: string
  searchButton: string
  directionHint: string
  disclaimer: string
  candidateNotice: string
  notFoundTitle: string
  notFoundBody: string
  noCandidates: string
  competitorLabel: string
  ownProductLabel: string
  candidatesTitle: string
  benchmarksTitle: string
  fieldColumn: string
  targetColumn: string
  candidateColumn: string
  sourceLabel: string
  sourceUrlLabel: string
  documentVersionLabel: string
  collectedAtLabel: string
  verifiedAtLabel: string
  lifecycleLabel: string
  historicalLabel: string
  differencesLabel: string
  unknownsLabel: string
  reviewStatusLabel: string
  matchSummaryLabel: string
  datasheetLabel: string
  productPageLink: string
  inquiryLink: string
  emptyValue: string
  ruleVersionLabel: string
  fieldLabels: Record<string, string>
  verdictLabels: Record<'match' | 'differs' | 'unknown', string>
  reviewLabels: Record<string, string>
  summaryLabels: Record<string, string>
  lifecycleLabels: Record<string, string>
  historicalLabels: Record<string, string>
}

const EN: CrossReferenceCopy = {
  kicker: 'Engineering tools · Storage Cross-Reference',
  title: 'Storage Cross-Reference · Part Reference Search',
  description: 'Reference candidates for Micron, Samsung and SK hynix part numbers mapped to FORESEE / Longsys options. Reference only; verify by samples in your design.',
  subtitle: 'Search a competitor part number for candidate FORESEE / Longsys parts, or search a FORESEE / Longsys part number for benchmark parts. Specs are compared field by field; missing values stay unknown.',
  searchPlaceholder: 'Part number, e.g. MTFC256GBCAQTC-IT or FEMDRM256G-A3A56',
  searchButton: 'Search',
  directionHint: 'Default: competitor part → FORESEE / Longsys candidate. Enter a FORESEE / Longsys part number for the reverse view.',
  disclaimer: 'This system provides selection reference only and does not constitute a compatibility guarantee. Request samples and test them in your project before use.',
  candidateNotice: 'Candidate match ≠ parameters verified ≠ direct replacement.',
  notFoundTitle: 'Not recorded or not enabled',
  notFoundBody: 'No public record was found for this part number. Submit a sourcing or FAE request from the selection center.',
  noCandidates: 'No public candidate is recorded for this part yet.',
  competitorLabel: 'Benchmark part',
  ownProductLabel: 'FORESEE / Longsys part',
  candidatesTitle: 'Candidate FORESEE / Longsys parts',
  benchmarksTitle: 'Benchmark competitor parts',
  fieldColumn: 'Specification',
  targetColumn: 'Benchmark',
  candidateColumn: 'Candidate',
  sourceLabel: 'Source',
  sourceUrlLabel: 'Source link',
  documentVersionLabel: 'Document version',
  collectedAtLabel: 'Collected at',
  verifiedAtLabel: 'Verified at',
  lifecycleLabel: 'Lifecycle',
  historicalLabel: 'Data status',
  differencesLabel: 'Differences',
  unknownsLabel: 'Unknown fields',
  reviewStatusLabel: 'Status',
  matchSummaryLabel: 'Comparison summary',
  datasheetLabel: 'Datasheet',
  productPageLink: 'Product page',
  inquiryLink: 'Request sample / inquiry',
  emptyValue: '—',
  ruleVersionLabel: 'Rule version',
  fieldLabels: {
    capacity: 'Capacity',
    interface: 'Interface',
    protocol: 'Protocol',
    temperature: 'Operating temperature',
    package: 'Package',
    voltage: 'Voltage',
    dimensions: 'Dimensions',
    dataRate: 'Data rate',
    nandFlash: 'NAND type',
    busWidth: 'Bus width',
    componentConfiguration: 'NAND configuration',
    sequentialRead: 'Sequential read (MB/s)',
    sequentialWrite: 'Sequential write (MB/s)',
    randomReadIops: 'Random read (IOPS)',
    randomWriteIops: 'Random write (IOPS)',
    sustainedPerformance: 'Sustained performance',
    reliability: 'Reliability / endurance',
    bootPartition: 'Boot partition',
    rpmb: 'RPMB',
    emmcClass: 'eMMC class',
    pinCount: 'Pin count',
    pageSize: 'Page size',
    blockSize: 'Block size',
    planeConfiguration: 'Plane configuration',
    eccCapability: 'ECC capability',
    eccRequirement: 'ECC requirement',
    badBlockManagement: 'Bad block management',
    endurance: 'Endurance',
    commandCompatibility: 'Command compatibility',
  },
  verdictLabels: {
    match: 'Match',
    differs: 'Differs',
    unknown: 'Unknown',
  },
  reviewLabels: {
    candidate: 'Candidate (verification needed)',
    parameter_checked: 'Parameter checked',
    engineering_review: 'Engineering review',
    approved: 'Approved',
    rejected: 'Rejected',
  },
  summaryLabels: {
    parameter_consistent: 'Parameters match (still a candidate; test with samples)',
    differences_present: 'Differences present',
    insufficient_data: 'Insufficient data (manual confirmation needed)',
  },
  lifecycleLabels: {
    active: 'Active',
    nrnd: 'NRND',
    eol: 'EOL',
    discontinued: 'Discontinued',
    unknown: 'Unknown',
  },
  historicalLabels: {
    current: 'Current',
    historical: 'Historical data',
    verify_lifecycle: 'Lifecycle to be verified',
    unknown: 'Unknown',
  },
}

const ZH: CrossReferenceCopy = {
  kicker: 'Engineering tools · 存储料号参考',
  title: 'Storage Cross-Reference · 国产存储料号参考',
  description: '输入 Micron、Samsung、SK hynix 料号查询 FORESEE / 江波龙候选参考；仅作选型参考，使用前请索样并在您的项目中测试验证。',
  subtitle: '默认输入竞品料号查询 FORESEE / 江波龙候选；输入 FORESEE / 江波龙料号可反向查看对标料号。参数逐字段对比，缺失值保持未知。',
  searchPlaceholder: '输入料号，例如 MTFC256GBCAQTC-IT 或 FEMDRM256G-A3A56',
  searchButton: '查询',
  directionHint: '默认方向：竞品料号 → FORESEE / 江波龙候选；输入 FORESEE / 江波龙料号自动进入反向查询。',
  disclaimer: '本系统仅提供选型参考，不构成兼容保证；实际使用前请索取样品并在您的项目中测试验证。',
  candidateNotice: '候选匹配 ≠ 参数已验证 ≠ 可以直接替代。',
  notFoundTitle: '暂未收录或未启用',
  notFoundBody: '未找到该料号的公开记录。可前往选型中心提交人工寻源或 FAE 咨询。',
  noCandidates: '该料号暂未录入公开候选。',
  competitorLabel: '对标料号',
  ownProductLabel: 'FORESEE / 江波龙料号',
  candidatesTitle: 'FORESEE / 江波龙候选料号',
  benchmarksTitle: '对标竞品料号',
  fieldColumn: '参数',
  targetColumn: '对标',
  candidateColumn: '候选',
  sourceLabel: '来源',
  sourceUrlLabel: '来源链接',
  documentVersionLabel: '文档版本',
  collectedAtLabel: '采集时间',
  verifiedAtLabel: '核对时间',
  lifecycleLabel: '生命周期',
  historicalLabel: '资料状态',
  differencesLabel: '差异项',
  unknownsLabel: '未知项',
  reviewStatusLabel: '推荐状态',
  matchSummaryLabel: '对比结论',
  datasheetLabel: '规格书',
  productPageLink: '产品页',
  inquiryLink: '申请样品 / 询盘',
  emptyValue: '—',
  ruleVersionLabel: '规则版本',
  fieldLabels: {
    capacity: '容量',
    interface: '接口',
    protocol: '协议',
    temperature: '工作温度',
    package: '封装',
    voltage: '电压',
    dimensions: '尺寸',
    dataRate: '数据速率',
    nandFlash: '介质类型',
    busWidth: '总线位宽',
    componentConfiguration: 'NAND 配置',
    sequentialRead: '顺序读取（MB/s）',
    sequentialWrite: '顺序写入（MB/s）',
    randomReadIops: '随机读取（IOPS）',
    randomWriteIops: '随机写入（IOPS）',
    sustainedPerformance: '持续性能',
    reliability: '可靠性 / 耐久度',
    bootPartition: 'Boot 分区',
    rpmb: 'RPMB',
    emmcClass: 'eMMC Class',
    pinCount: '引脚数',
    pageSize: 'Page Size',
    blockSize: 'Block Size',
    planeConfiguration: 'Plane 配置',
    eccCapability: 'ECC 能力',
    eccRequirement: 'ECC 要求',
    badBlockManagement: '坏块管理',
    endurance: 'Endurance',
    commandCompatibility: '命令兼容性',
  },
  verdictLabels: {
    match: '一致',
    differs: '存在差异',
    unknown: '未知',
  },
  reviewLabels: {
    candidate: '候选（需验证）',
    parameter_checked: '参数已比对',
    engineering_review: '工程审核中',
    approved: '已通过审核',
    rejected: '已拒绝',
  },
  summaryLabels: {
    parameter_consistent: '参数一致（仍为候选，需样品测试）',
    differences_present: '存在参数差异',
    insufficient_data: '资料不足（需人工确认）',
  },
  lifecycleLabels: {
    active: '现役',
    nrnd: '不建议新设计',
    eol: '停产/EOL',
    discontinued: '已停产',
    unknown: '未知',
  },
  historicalLabels: {
    current: '现役资料',
    historical: '历史资料',
    verify_lifecycle: '生命周期待核实',
    unknown: '未知',
  },
}

/* 越南语暂不要求完整翻译；缺失文案统一回退英文，禁止回退中文。 */
const VI: Partial<CrossReferenceCopy> = {}

export function crossReferenceCopy(locale: string | null | undefined): CrossReferenceCopy {
  if (locale === 'zh') return ZH
  if (locale === 'vi') return {...EN, ...VI}
  return EN
}
