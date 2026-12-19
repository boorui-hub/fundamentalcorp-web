/* 规格对比页面语言资源。
   规则：en 默认；zh 完整；vi 回退 en，禁止回退中文。
   料号、规格原始值、Datasheet 原文与单位不翻译，直接展示 CMS 值。 */
import type {SiteLocale} from './locale'

export type CompareVerdict = 'match' | 'differs' | 'unknown'

export type CompareCopy = {
  kicker: string
  title: string
  metadataTitle: string
  metaDescription: string
  subtitle: string
  inputPlaceholderA: string
  inputPlaceholderB: string
  submit: string
  optionsCount: string
  optionsBeforeLink: string
  optionsLinkLabel: string
  optionsAfterLink: string
  specificationColumn: string
  resultColumn: string
  verdictLabels: Record<CompareVerdict, string>
  basisTitle: string
  basisRuleVersion: string
  basisNormalized: string
  basisUnknownFields: string
  basisAllKeyFields: string
  basisFooter: string
  viewProductPage: string
  inquiryLink: string
  errorMissingModels: string
  categoryDiffers: string
  apiNeedTwoParts: string
  apiMissingModels: string
  fieldLabels: Record<string, string>
}

const EN: CompareCopy = {
  kicker: 'Engineering tools',
  title: 'Specification Compare',
  metadataTitle: 'Specification Compare',
  metaDescription: 'Compare two published parts with confirmed specifications field by field. Specification facts and differences only.',
  subtitle: 'Compare two published parts with confirmed specifications field by field. Specification facts and differences only. Rule version {version}.',
  inputPlaceholderA: 'Part number A, e.g. F35SQA002G-WWT',
  inputPlaceholderB: 'Part number B, e.g. FS35ND04G-S2Y2QWFI000',
  submit: 'Compare',
  optionsCount: '{count} published models available',
  optionsBeforeLink: ' · For unlisted models, submit a request in the ',
  optionsLinkLabel: 'Selection Center',
  optionsAfterLink: ' for FAE verification',
  specificationColumn: 'Specification',
  resultColumn: 'Result',
  verdictLabels: {
    match: 'MATCH',
    differs: 'DIFFERS',
    unknown: 'UNKNOWN',
  },
  basisTitle: 'Basis ({version})',
  basisRuleVersion: 'Rule version {version}',
  basisNormalized: 'Fields are compared by normalized value; raw values are shown as well',
  basisUnknownFields: 'Unknown fields are not counted as equal: {keys}',
  basisAllKeyFields: 'All key fields have values',
  basisFooter: 'This page compares specifications only and shows differences using raw values',
  viewProductPage: 'View {model} product page →',
  inquiryLink: 'Request a quote / samples →',
  errorMissingModels: 'Part not recorded or specifications not confirmed: {models}. Use a listed model below, or submit the part number in the Selection Center for FAE verification.',
  categoryDiffers: 'The two parts belong to different categories ({a} / {b}); the table below shows field-by-field values only.',
  apiNeedTwoParts: 'Provide two part numbers: ?parts=PART_A,PART_B',
  apiMissingModels: 'Part not recorded or specifications not confirmed: {models}. Use a published model, or submit the part number for FAE verification.',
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
  },
}

const ZH: CompareCopy = {
  kicker: 'Engineering tools · 工程工具',
  title: '规格对比 / Specification Compare',
  metadataTitle: '规格对比 · Specification Compare',
  metaDescription: '逐字段对比两个已发布的真实料号规格；仅展示规格事实与差异。',
  subtitle: '逐字段对比两个已发布、参数已确认的真实料号。仅展示规格事实与差异。判定版本 {version}。',
  inputPlaceholderA: '料号 A，例如 F35SQA002G-WWT',
  inputPlaceholderB: '料号 B，例如 FS35ND04G-S2Y2QWFI000',
  submit: '对比 / Compare',
  optionsCount: '可选真实型号 {count} 个',
  optionsBeforeLink: ' · 未收录型号请到 ',
  optionsLinkLabel: '选型中心',
  optionsAfterLink: ' 提交由 FAE 核验',
  specificationColumn: '参数',
  resultColumn: '判定',
  verdictLabels: {
    match: '一致',
    differs: '存在差异',
    unknown: '未知',
  },
  basisTitle: '判定依据（{version}）',
  basisRuleVersion: '规则版本 {version}',
  basisNormalized: '字段按规范化值比较；原始值一并显示',
  basisUnknownFields: '未知字段不计为相等：{keys}',
  basisAllKeyFields: '关键字段均有值',
  basisFooter: '本页仅做规格对比，按原始值展示差异',
  viewProductPage: '查看 {model} 产品页 →',
  inquiryLink: '询价 / 索取样品 →',
  errorMissingModels: '未收录或未确认参数的料号：{models}。请使用下方列表中的真实型号，或到选型中心提交料号由 FAE 核验。',
  categoryDiffers: '两个料号品类不同（{a} / {b}）；下表仅逐字段展示。',
  apiNeedTwoParts: '请提供两个料号：?parts=料号A,料号B',
  apiMissingModels: '未收录或未确认参数的料号：{models}。请使用已发布的真实型号，或提交料号由 FAE 核验。',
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
  },
}

/* 越南语暂不要求完整翻译；缺失文案统一回退英文，禁止回退中文。 */
const VI: Partial<CompareCopy> = {}

export function compareCopy(locale: SiteLocale): CompareCopy {
  if (locale === 'zh') return ZH
  if (locale === 'vi') return {...EN, ...VI}
  return EN
}
