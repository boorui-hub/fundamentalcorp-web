import {APIError, type CollectionConfig, type Field, type Where} from 'payload'
import {admin, contentAccess, idOf, isEditor} from '../lib/access'
import {inlineSpecText} from '../lib/product-catalog'
import {
  COMPETITOR_BRANDS,
  CROSS_REFERENCE_RULE_VERSION,
  PUBLIC_CATEGORIES,
  compareCrossReference,
  competitorPublishProblems,
  isEligibleOwnProduct,
  isPublicCompetitorPart,
  normalizeCompetitorKey,
  type CompetitorPartLike,
  type OwnProductLike,
} from '../lib/cross-reference-search'
import {publicationField} from './content-fields'

const clean = (value: unknown) => (typeof value === 'string' ? inlineSpecText(value) || null : value)
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const httpUrl = (value: unknown) => !value || /^https?:\/\//i.test(String(value)) || '请填写 http(s) 链接。'

const competitorBrandOptions = [
  {label: 'Micron / 美光', value: 'Micron'},
  {label: 'Samsung / 三星', value: 'Samsung'},
  {label: 'SK hynix / 海力士', value: 'SK hynix'},
]
const categoryOptions = [
  {label: 'eMMC（公开启用）', value: 'eMMC'},
  {label: 'SPI NAND（公开启用）', value: 'SPI NAND'},
  {label: 'UFS（仅内部测试，不可公开发布）', value: 'UFS'},
]

const publicCompetitorWhere = {
  and: [
    {publicationStatus: {equals: 'published'}},
    {verificationStatus: {equals: 'source_checked'}},
    {rightsStatus: {equals: 'approved'}},
    {permittedUse: {contains: 'public_display'}},
    {category: {in: [...PUBLIC_CATEGORIES]}},
    {verifiedBy: {exists: true}},
    {verifiedAt: {exists: true}},
    {publishedBy: {exists: true}},
    {publishedAt: {exists: true}},
  ],
} as Where

const publicCandidateWhere = {
  and: [
    {publicationStatus: {equals: 'published'}},
    {reviewStatus: {not_in: ['rejected']}},
    {'competitorPart.publicationStatus': {equals: 'published'}},
    {'competitorPart.verificationStatus': {equals: 'source_checked'}},
    {'competitorPart.rightsStatus': {equals: 'approved'}},
    {'competitorPart.permittedUse': {contains: 'public_display'}},
    {'competitorPart.category': {in: [...PUBLIC_CATEGORIES]}},
    {'competitorPart.verifiedBy': {exists: true}},
    {'competitorPart.publishedBy': {exists: true}},
    {'fundamentalProduct.publicationStatus': {equals: 'published'}},
    {'fundamentalProduct.isSample': {not_equals: true}},
    {'fundamentalProduct.specificationsConfirmed': {equals: true}},
    {'fundamentalProduct.recordType': {equals: 'model'}},
    {'fundamentalProduct.category': {in: [...PUBLIC_CATEGORIES]}},
  ],
} as Where

const publicSignalWhere = {
  and: [
    {rightsStatus: {equals: 'approved'}},
    {permittedUse: {contains: 'public_display'}},
  ],
} as Where

export const CompetitorParts: CollectionConfig = {
  slug: 'competitor-parts',
  labels: {singular: '竞品料号', plural: '竞品料号目录'},
  admin: {
    group: '网站内容',
    useAsTitle: 'modelNumber',
    defaultColumns: ['modelNumber', 'brand', 'category', 'lifecycle', 'historicalStatus', 'verificationStatus', 'publicationStatus', 'updatedAt'],
    description: '有来源、可追溯的竞品料号参数。种子默认草稿+未核对；只有项目 Owner 核对来源与授权并发布后的公开品类记录才对外展示。UFS 仅内部测试，不可公开发布。',
  },
  access: {
    read: ({req}) => (isEditor(req.user) ? true : publicCompetitorWhere),
    create: contentAccess,
    update: contentAccess,
    delete: admin,
  },
  versions: {maxPerDoc: 20},
  hooks: {
    beforeValidate: [({data}) => {
      if (!data) return data
      for (const key of [
        'modelNumber', 'capacity', 'interface', 'protocol', 'temperature', 'package',
        'voltage', 'dimensions', 'dataRate', 'nandFlash', 'busWidth', 'componentConfiguration',
        'sequentialRead', 'sequentialWrite', 'randomReadIops', 'randomWriteIops',
        'sustainedPerformance', 'reliability', 'bootPartition', 'rpmb', 'emmcClass', 'pinCount',
        'pageSize', 'blockSize', 'planeConfiguration', 'eccCapability', 'eccRequirement',
        'badBlockManagement', 'endurance', 'commandCompatibility', 'sourceName', 'sourceUrl',
        'sourceDocumentVersion', 'sourceLocator', 'lifecycleSource', 'accessScope', 'retentionPolicy', 'notes',
      ]) {
        if (key in data) data[key] = clean(data[key])
      }
      if (typeof data.modelNumber === 'string') data.modelNumber = data.modelNumber.trim()
      return data
    }],
    beforeChange: [({data, originalDoc, req}) => {
      const merged = {...(originalDoc ?? {}), ...(data ?? {})} as unknown as CompetitorPartLike
      const key = normalizeCompetitorKey(merged.brand, merged.modelNumber)
      if (!key) throw new APIError('料号或品牌缺少有效字母数字，无法生成去重键。', 400)
      data.normalizedKey = key

      const actor = text((req as unknown as {user?: {email?: string}} | undefined)?.user?.email)
      if (merged.publicationStatus === 'published') {
        if (actor && !merged.publishedBy && !data.publishedBy) data.publishedBy = actor
        if (!merged.publishedAt && !data.publishedAt) data.publishedAt = new Date().toISOString()
        if (merged.verificationStatus === 'source_checked' && !merged.verifiedAt && !data.verifiedAt) {
          data.verifiedAt = new Date().toISOString()
        }
        const final = {...merged, ...(data ?? {})} as CompetitorPartLike
        const problems = competitorPublishProblems(final)
        if (problems.length) throw new APIError(`竞品料号不能发布：${problems.join('；')}`, 400)
        if (final.historicalStatus === 'historical' && final.lifecycle === 'active') {
          throw new APIError('历史资料不得标记为 active（现役）。', 400)
        }
      }
      return data
    }],
  },
  fields: [
    publicationField,
    {name: 'brand', label: '竞品品牌', type: 'select', options: competitorBrandOptions, required: true, index: true},
    {name: 'modelNumber', label: '原厂料号（保留大小写与后缀）', type: 'text', required: true, index: true},
    {name: 'normalizedKey', label: '归一化去重键（自动）', type: 'text', unique: true, index: true, admin: {hidden: true}},
    {name: 'category', label: '产品类型', type: 'select', options: categoryOptions, required: true, index: true},
    {name: 'capacity', label: '容量', type: 'text'},
    {name: 'interface', label: '接口', type: 'text'},
    {name: 'protocol', label: '协议 / 版本', type: 'text'},
    {name: 'temperature', label: '工作温度', type: 'text'},
    {name: 'package', label: '封装', type: 'text'},
    {name: 'voltage', label: '电压', type: 'text'},
    {name: 'dimensions', label: '尺寸', type: 'text'},
    {name: 'dataRate', label: '数据速率', type: 'text'},
    {name: 'nandFlash', label: 'NAND / 介质类型', type: 'text'},
    {name: 'busWidth', label: '总线位宽', type: 'text'},
    {name: 'componentConfiguration', label: 'NAND 配置 / 组件配置', type: 'text'},
    {name: 'sequentialRead', label: '顺序读取（MB/s）', type: 'text'},
    {name: 'sequentialWrite', label: '顺序写入（MB/s）', type: 'text'},
    {name: 'randomReadIops', label: '随机读取（IOPS）', type: 'text'},
    {name: 'randomWriteIops', label: '随机写入（IOPS）', type: 'text'},
    {name: 'sustainedPerformance', label: '持续性能', type: 'text'},
    {name: 'reliability', label: '可靠性 / 耐久度', type: 'text'},
    {name: 'bootPartition', label: 'Boot 分区', type: 'text'},
    {name: 'rpmb', label: 'RPMB', type: 'text'},
    {name: 'emmcClass', label: 'eMMC Class', type: 'text'},
    {name: 'pinCount', label: '引脚数', type: 'text'},
    {name: 'pageSize', label: 'Page Size', type: 'text'},
    {name: 'blockSize', label: 'Block Size', type: 'text'},
    {name: 'planeConfiguration', label: 'Plane 配置', type: 'text'},
    {name: 'eccCapability', label: 'ECC 能力', type: 'text'},
    {name: 'eccRequirement', label: 'ECC 要求', type: 'text'},
    {name: 'badBlockManagement', label: '坏块管理', type: 'text'},
    {name: 'endurance', label: 'Endurance', type: 'text'},
    {name: 'commandCompatibility', label: '命令兼容性', type: 'text'},
    {
      name: 'lifecycle', label: '生命周期', type: 'select', required: true, defaultValue: 'unknown', index: true,
      options: [
        {label: '现役（Owner 已核实）', value: 'active'},
        {label: 'NRND', value: 'nrnd'},
        {label: 'EOL / 停产', value: 'eol'},
        {label: '已停产', value: 'discontinued'},
        {label: '未知', value: 'unknown'},
      ],
    },
    {
      name: 'historicalStatus', label: '资料状态', type: 'select', required: true, defaultValue: 'unknown', index: true,
      options: [
        {label: '现役资料', value: 'current'},
        {label: '历史资料（禁止标现役）', value: 'historical'},
        {label: '生命周期待核实', value: 'verify_lifecycle'},
        {label: '未知', value: 'unknown'},
      ],
    },
    {
      name: 'sourceType', label: '来源类型', type: 'select', required: true,
      options: [
        {label: '厂商官方 Datasheet', value: 'manufacturer_datasheet'},
        {label: '厂商官方产品页', value: 'manufacturer_product_page'},
        {label: '授权代理导出', value: 'authorized_distributor_export'},
        {label: '授权 API', value: 'authorized_api'},
        {label: '客户授权资料', value: 'customer_authorized'},
        {label: '内部测试', value: 'internal_test'},
        {label: '其他已批准来源', value: 'other_approved'},
      ],
    },
    {name: 'sourceName', label: '来源名称', type: 'text', required: true},
    {name: 'sourceUrl', label: '来源链接', type: 'text', required: true, validate: (value: unknown) => httpUrl(value)},
    {name: 'sourceDocumentVersion', label: '来源文档版本', type: 'text', required: true, admin: {description: '无版本号时填 not-stated。'}},
    {name: 'collectedAt', label: '采集时间', type: 'date', required: true},
    {name: 'sourceLocator', label: '来源定位（页面/表/章节）', type: 'text'},
    {name: 'lifecycleSource', label: '生命周期依据原文', type: 'text'},
    {
      name: 'verificationStatus', label: '来源核对状态', type: 'select', required: true, defaultValue: 'unverified', index: true,
      options: [
        {label: '未核对', value: 'unverified'},
        {label: '已核对来源', value: 'source_checked'},
        {label: '已拒绝', value: 'rejected'},
      ],
    },
    {name: 'verifiedBy', label: '核对人（项目 Owner）', type: 'text'},
    {name: 'verifiedAt', label: '核对时间', type: 'date'},
    {name: 'publishedBy', label: '发布人（项目 Owner）', type: 'text'},
    {name: 'publishedAt', label: '发布时间', type: 'date'},
    {
      name: 'rightsStatus', label: '授权状态', type: 'select', required: true, defaultValue: 'pending', index: true,
      options: [
        {label: '待确认', value: 'pending'},
        {label: '已批准', value: 'approved'},
        {label: '受限', value: 'restricted'},
      ],
    },
    {
      name: 'permittedUse', label: '允许用途', type: 'select', hasMany: true, required: true, defaultValue: ['storage'],
      options: [
        {label: '存储', value: 'storage'},
        {label: '内部展示', value: 'internal_display'},
        {label: '公开展示', value: 'public_display'},
      ],
    },
    {name: 'accessScope', label: '访问/使用范围', type: 'text', required: true},
    {name: 'retentionPolicy', label: '保存期限策略', type: 'text', required: true},
    {name: 'importBatchId', label: '导入批次', type: 'text', index: true},
    {name: 'notes', label: '适用边界 / 备注', type: 'textarea'},
  ] as Field[],
}

export const CrossReferenceCandidates: CollectionConfig = {
  slug: 'cross-reference-candidates',
  labels: {singular: '候选对标关系', plural: '候选对标关系'},
  admin: {
    group: '网站内容',
    useAsTitle: 'id',
    defaultColumns: ['competitorPart', 'fundamentalProduct', 'reviewStatus', 'matchLevel', 'publicationStatus', 'updatedAt'],
    description: '竞品料号 ↔ FORESEE / 江波龙自有型号的候选关系。候选匹配不自动等于参数已验证或可直接替代；UFS 仅内部测试不可公开发布。',
  },
  access: {
    read: ({req}) => (isEditor(req.user) ? true : publicCandidateWhere),
    create: contentAccess,
    update: contentAccess,
    delete: admin,
  },
  versions: {maxPerDoc: 20},
  hooks: {
    beforeValidate: [({data}) => {
      if (data && 'note' in data) data.note = clean(data.note)
      return data
    }],
    beforeChange: [async ({data, originalDoc, req}) => {
      const merged = {...(originalDoc ?? {}), ...(data ?? {})} as {
        id?: number | string
        competitorPart?: unknown
        fundamentalProduct?: unknown
        reviewStatus?: string | null
        publicationStatus?: string | null
      }
      const compId = idOf(merged.competitorPart)
      const productId = idOf(merged.fundamentalProduct)
      if (!compId || !productId) throw new APIError('必须同时选择竞品料号与 FORESEE / 江波龙自有型号。', 400)

      const [competitor, product] = await Promise.all([
        req.payload.findByID({collection: 'competitor-parts', id: compId, depth: 0, overrideAccess: true, req}),
        req.payload.findByID({collection: 'products', id: productId, depth: 0, overrideAccess: true, req}),
      ])
      const comp = competitor as unknown as CompetitorPartLike
      const prod = product as unknown as OwnProductLike
      if (text(comp.category) !== text(prod.category)) {
        throw new APIError('候选关系必须品类一致，禁止跨品类候选。', 400)
      }

      const duplicates = await req.payload.find({
        collection: 'cross-reference-candidates',
        where: {
          and: [
            {competitorPart: {equals: compId}},
            {fundamentalProduct: {equals: productId}},
            ...(merged.id ? [{id: {not_equals: merged.id}}] : []),
          ],
        } as Where,
        depth: 0,
        limit: 1,
        overrideAccess: true,
        req,
      })
      if (duplicates.totalDocs > 0) throw new APIError('相同竞品料号与自有型号的候选关系已存在。', 400)

      const compared = compareCrossReference(comp, prod)
      data.ruleVersion = CROSS_REFERENCE_RULE_VERSION
      data.matchLevel = compared.summary === 'insufficient_data' ? 'insufficient_data' : 'candidate'
      data.differenceKeys = compared.differences.length ? compared.differences.join(',') : null

      if (merged.publicationStatus === 'published') {
        if (merged.reviewStatus === 'rejected') throw new APIError('已拒绝的候选关系不能发布。', 400)
        if (!isPublicCompetitorPart(comp)) throw new APIError('关联竞品料号未满足公开来源/授权/发布门。', 400)
        if (!isEligibleOwnProduct(prod)) throw new APIError('关联自有型号不满足公开候选口径。', 400)
        if (!(PUBLIC_CATEGORIES as readonly string[]).includes(text(comp.category))) {
          throw new APIError('UFS 及其他未公开品类仅可内部测试，不能发布公开候选。', 400)
        }
      }
      return data
    }],
  },
  fields: [
    publicationField,
    {name: 'competitorPart', label: '竞品料号', type: 'relationship', relationTo: 'competitor-parts', required: true, index: true},
    {name: 'fundamentalProduct', label: 'FORESEE / 江波龙自有型号', type: 'relationship', relationTo: 'products', required: true, index: true},
    {
      name: 'reviewStatus', label: '推荐/审核状态', type: 'select', required: true, defaultValue: 'candidate', index: true,
      options: [
        {label: '候选（默认，需验证）', value: 'candidate'},
        {label: '参数已比对', value: 'parameter_checked'},
        {label: '工程审核中', value: 'engineering_review'},
        {label: '已通过审核（仅记录范围）', value: 'approved'},
        {label: '已拒绝（不对外）', value: 'rejected'},
      ],
    },
    {
      name: 'matchLevel', label: '匹配等级（自动）', type: 'select', admin: {readOnly: true},
      options: [
        {label: '候选', value: 'candidate'},
        {label: '资料不足', value: 'insufficient_data'},
      ],
    },
    {name: 'differenceKeys', label: '差异字段（自动）', type: 'text', admin: {readOnly: true}},
    {name: 'ruleVersion', label: '规则版本（自动）', type: 'text', admin: {readOnly: true}},
    {name: 'note', label: '差异说明 / 适用边界', type: 'textarea'},
    {name: 'sortOrder', label: '排序', type: 'number', defaultValue: 0},
  ] as Field[],
}

export const PartMarketSignals: CollectionConfig = {
  slug: 'part-market-signals',
  labels: {singular: '市场信号', plural: '市场信号'},
  admin: {
    group: '网站内容',
    useAsTitle: 'signalType',
    defaultColumns: ['subjectType', 'competitorPart', 'fundamentalProduct', 'signalType', 'sourcePlatform', 'rightsStatus', 'retentionUntil'],
    description: '库存、供货商、交期、价格、内部热度等市场信号。与技术参数分离；未授权/无公开展示用途不可读取；禁止把库存或供货商数量当作销量。首期不接入第三方平台 API，页面不展示销量排序。',
  },
  access: {
    read: ({req}) => (isEditor(req.user) ? true : publicSignalWhere),
    create: contentAccess,
    update: contentAccess,
    delete: admin,
  },
  hooks: {
    beforeValidate: [({data}) => {
      if (!data) return data
      for (const key of ['value', 'unit', 'currency', 'sourceName', 'sourceUrl', 'notes']) {
        if (key in data) data[key] = clean(data[key])
      }
      return data
    }],
    beforeChange: [({data, originalDoc}) => {
      const merged = {...(originalDoc ?? {}), ...(data ?? {})} as Record<string, unknown>
      if (merged.subjectType === 'competitor-part' && !merged.competitorPart) {
        throw new APIError('subjectType=competitor-part 时必须选择竞品料号。', 400)
      }
      if (merged.subjectType === 'fundamental-product' && !merged.fundamentalProduct) {
        throw new APIError('subjectType=fundamental-product 时必须选择自有型号。', 400)
      }
      if (typeof merged.sourceUrl === 'string' && merged.sourceUrl && !/^https?:\/\//i.test(merged.sourceUrl)) {
        throw new APIError('sourceUrl 必须是 http(s) 链接。', 400)
      }
      const signal = String(merged.signalType ?? '')
      if (signal.startsWith('internal_') && (!merged.periodStart || !merged.periodEnd)) {
        throw new APIError('内部热度/成交信号必须填写统计时间范围 periodStart 与 periodEnd。', 400)
      }
      return data
    }],
  },
  fields: [
    {
      name: 'subjectType', label: '对象类型', type: 'select', required: true,
      options: [
        {label: '竞品料号', value: 'competitor-part'},
        {label: '自有型号', value: 'fundamental-product'},
      ],
    },
    {name: 'competitorPart', label: '竞品料号', type: 'relationship', relationTo: 'competitor-parts', index: true},
    {name: 'fundamentalProduct', label: '自有型号', type: 'relationship', relationTo: 'products', index: true},
    {
      name: 'signalType', label: '信号类型', type: 'select', required: true, index: true,
      options: [
        {label: '库存（非销量）', value: 'stock'},
        {label: '供货商数量（非销量）', value: 'supplier_count'},
        {label: '交期', value: 'lead_time'},
        {label: '价格', value: 'price'},
        {label: '实际销售量（需凭证）', value: 'actual_sales'},
        {label: '内部询价次数', value: 'internal_inquiries'},
        {label: '内部报价次数', value: 'internal_quotes'},
        {label: '内部成交次数', value: 'internal_orders'},
      ],
    },
    {name: 'value', label: '数值 / 区间', type: 'text', required: true},
    {name: 'unit', label: '单位', type: 'text'},
    {name: 'currency', label: '币种', type: 'text'},
    {
      name: 'sourcePlatform', label: '来源平台', type: 'select', required: true, index: true,
      options: [
        {label: 'Nexar / Octopart（暂缓，未授权）', value: 'nexar_octopart'},
        {label: 'Mouser（暂缓，未授权）', value: 'mouser'},
        {label: 'DigiKey（暂缓，未授权）', value: 'digikey'},
        {label: '内部数据', value: 'internal'},
        {label: '其他已批准来源', value: 'other_approved'},
      ],
    },
    {name: 'sourceName', label: '来源名称', type: 'text', required: true},
    {name: 'sourceUrl', label: '来源链接', type: 'text', required: true},
    {name: 'collectedAt', label: '采集时间', type: 'date', required: true},
    {name: 'periodStart', label: '统计开始', type: 'date'},
    {name: 'periodEnd', label: '统计结束', type: 'date'},
    {
      name: 'rightsStatus', label: '授权状态', type: 'select', required: true, defaultValue: 'pending', index: true,
      options: [
        {label: '待确认', value: 'pending'},
        {label: '已批准', value: 'approved'},
        {label: '受限', value: 'restricted'},
      ],
    },
    {
      name: 'permittedUse', label: '允许用途', type: 'select', hasMany: true, required: true, defaultValue: ['storage'],
      options: [
        {label: '存储', value: 'storage'},
        {label: '内部展示', value: 'internal_display'},
        {label: '公开展示', value: 'public_display'},
      ],
    },
    {name: 'retentionUntil', label: '保留至', type: 'date', required: true},
    {name: 'notes', label: '口径说明 / 授权备注', type: 'textarea'},
  ] as Field[],
}
