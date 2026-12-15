/* 合作模式（Partnership Models）页文案：中文为主，英文同步，越南语暂用英文兜底。 */
export type PartnerType = {
  index: string
  title: string
  titleEn: string
  intro: string
  directions: string[]
  fit: string
}

export type SupportItem = { title: string; body: string }
export type MechanismItem = { title: string; body: string }
export type ProcessStep = { step: string; title: string; titleEn: string; body: string }

export type PartnershipCopy = {
  hero: {
    kicker: string
    titleLine1: string
    titleLine2: string
    lead: string[]
    facts: { value: string; label: string }[]
    primary: string
    secondary: string
  }
  intro: { eyebrow: string; title: string; body: string[] }
  types: { eyebrow: string; title: string; desc: string; items: PartnerType[] }
  products: {
    eyebrow: string
    title: string
    desc: string
    groups: { label: string; items: string[] }[]
    note: string
    synergy: string
  }
  support: { eyebrow: string; title: string; desc: string; items: SupportItem[] }
  commercial: { eyebrow: string; title: string; desc: string; items: MechanismItem[] }
  process: { eyebrow: string; title: string; desc: string; steps: ProcessStep[] }
  expect: { eyebrow: string; title: string; items: string[]; closing: string }
  cta: { title: string; slogan: string; primary: string; emailLabel: string; siteLabel: string; company: string }
}

export const PARTNERSHIP_COPY: Record<'zh' | 'en', PartnershipCopy> = {
  zh: {
    hero: {
      kicker: 'PARTNERSHIP MODELS',
      titleLine1: '携手亚洲合作伙伴',
      titleLine2: '共建半导体供应链网络',
      lead: [
        'FUNDAMENTAL INNOVATION LIMITED 以香港为业务平台，依托深圳供应链资源，专注于嵌入式存储及相关电子元器件产品的分销与供应链服务。',
        '稳定的市场合作不仅来自产品供应，更来自渠道资源、客户网络、供应链能力与专业服务的协同。我们正在面向亚洲市场寻找具有本地客户资源、市场开发能力及电子元器件行业经验的合作伙伴。',
        '合作布局覆盖亚洲各个国家和地区，越南是首个重点市场，未来逐步拓展至东南亚、南亚、中亚及其他亚洲市场。',
      ],
      facts: [
        { value: 'HK', label: '香港业务平台' },
        { value: 'SZ', label: '深圳供应链资源' },
        { value: 'VN', label: '首个重点市场' },
        { value: 'ASIA', label: '区域合作网络' },
      ],
      primary: '成为合作伙伴',
      secondary: '查看产品线',
    },
    intro: {
      eyebrow: 'WHY PARTNERSHIP',
      title: '为什么以合作方式进入市场',
      body: [
        '嵌入式存储的生意不是单纯的料号买卖：客户要的是可验证的规格、稳定的供货节奏，以及出问题时能立刻找到人。这些能力很难靠单点销售建立，需要本地渠道、客户关系与上游资源同时到位。',
        'FUNDAMENTAL 提供的是产品资源、供应链调度与技术支持；合作伙伴提供的是本地市场理解、客户触达与服务能力。分工清晰，才走得长。',
        '我们不以企业规模作为唯一标准，更看重实际市场资源、专业能力与长期合作意愿。',
      ],
    },
    types: {
      eyebrow: 'PARTNERSHIP TYPES',
      title: '三种合作伙伴类型',
      desc: '根据合作伙伴的业务特点与市场资源，我们提供灵活的合作模式。',
      items: [
        {
          index: '01',
          title: '区域分销合作伙伴',
          titleEn: 'Regional Distribution Partner',
          intro: '面向在当地拥有电子元器件客户基础、销售网络及市场开发能力的分销商。',
          directions: [
            '联合推广 FORESEE 嵌入式存储产品',
            '开发当地电子制造商、方案公司及工业设备客户',
            '建立区域产品销售与采购服务网络',
            '根据实际市场需求，逐步开展本地库存及订单交付协作',
            '共同开发长期采购客户',
          ],
          fit: '半导体分销商 · 电子元器件贸易商 · 存储产品渠道商',
        },
        {
          index: '02',
          title: '电子元器件渠道合作伙伴',
          titleEn: 'Component & Trading Partner',
          intro: '面向具备电子元器件采购、BOM 配单及供应链整合能力的渠道商和贸易企业。',
          directions: [
            'eMMC、UFS、LPDDR、NAND Flash 等嵌入式存储产品供应',
            'SSD、DRAM 内存条及 TF/SD 存储卡等标准存储产品配套',
            '多品牌、多料号采购及库存资源协调',
            '小批量采购、项目物料配套及紧急需求协调',
            '根据客户需求开展产品询价及供应资源匹配',
          ],
          fit: 'IC 分销商 · BOM 配单商 · 电子元器件贸易商 · 采购服务商',
        },
        {
          index: '03',
          title: '项目与产业合作伙伴',
          titleEn: 'Project & Industry Partner',
          intro: '面向拥有终端客户、产品开发项目或特定行业资源的企业。',
          directions: [
            '共同开发 OEM、ODM 及 EMS 客户',
            '支持 NPI 新产品导入及样品需求',
            '配合客户开展存储产品选型与替代方案评估',
            '协调产品资料、样品及相关技术支持资源',
            '推进项目验证、批量采购及持续供货',
          ],
          fit: 'EMS / PCBA 厂商 · 电子产品制造商 · 工业计算机厂商 · IoT 方案商及终端设备企业',
        },
      ],
    },
    products: {
      eyebrow: 'PRODUCT & SUPPLY RESOURCES',
      title: '产品与供应链合作资源',
      desc: '围绕嵌入式存储与标准存储两条产品线，为合作伙伴提供多类型产品供应资源。',
      groups: [
        {
          label: '嵌入式存储产品',
          items: [
            'FORESEE eMMC',
            'FORESEE UFS',
            'LPDDR4 / LPDDR4X / LPDDR5',
            'ePoP 及相关集成封装产品',
            'SPI NAND',
          ],
        },
        {
          label: '标准存储产品',
          items: [
            'SSD（SATA / M.2 / PCIe）',
            'DRAM 内存条（DDR3 / DDR4 / DDR5）',
            'SO-DIMM / UDIMM',
            'TF（microSD）/ SD 存储卡',
          ],
        },
      ],
      note: '具体品牌、型号、供货范围及库存情况以实际合作产品清单为准。',
      synergy: '通过深港两地物流与供应链资源的协同，我们可以根据合作伙伴的客户需求，协调产品采购、库存资源、订单处理及跨区域物流安排。',
    },
    support: {
      eyebrow: 'PARTNER SUPPORT',
      title: '合作伙伴支持体系',
      desc: '合作伙伴专注当地市场开发与客户关系维护，FUNDAMENTAL 提供全方位的产品及供应链支持。',
      items: [
        {
          title: '产品资源支持',
          body: '提供产品目录、料号信息、规格参数、Datasheet 及相关产品资料，协助开展市场推广与客户选型。',
        },
        {
          title: '供应链支持',
          body: '根据实际合作产品和订单需求，协调香港、深圳及相关供应商渠道资源，提供采购、库存调拨和订单交付支持。',
        },
        {
          title: '样品与项目支持',
          body: '针对客户研发、新产品导入及小批量试产需求，协助申请样品、协调采购资源，并配合项目后续批量供货。',
        },
        {
          title: '工程技术协作',
          body: '根据具体项目情况，协调品牌方及技术合作伙伴，提供兼容性评估、替代方案沟通、规格确认及技术资料支持。',
        },
        {
          title: '品质与可追溯支持',
          body: '重视产品来源、批次及交付管理。根据采购渠道、产品类型和客户要求，配合提供采购资料、批次信息及必要的第三方检测协调服务。',
        },
        {
          title: '市场推广支持',
          body: '根据双方合作计划，协同开展区域市场推广、客户开发、产品宣传及行业活动，提升产品在当地市场的覆盖度。',
        },
      ],
    },
    commercial: {
      eyebrow: 'COMMERCIAL MECHANISM',
      title: '灵活的商务合作机制',
      desc: '根据不同区域、客户类型及采购项目，制定相应的商务合作方案。',
      items: [
        {
          title: '非独家区域合作',
          body: '合作初期以非独家合作为主，根据市场覆盖能力、客户资源和实际业务表现，逐步扩大合作范围。具体国家、区域及产品范围由双方协商确定。',
        },
        {
          title: '项目报备与客户保护',
          body: '对于合作伙伴自主开发的客户及项目，可通过项目报备机制建立合作记录，明确客户保护范围，减少重复开发与渠道冲突。',
        },
        {
          title: '灵活采购与供货',
          body: '可采用项目订单供货、批量采购、供应商库存协调及本地备货等方式。具体数量、价格、MOQ、付款条件和交付安排，以双方确认的报价及订单为准。',
        },
        {
          title: '联合市场开发',
          body: '共同制定产品推广计划，开展客户拜访、行业交流及联合营销；具备持续采购潜力的合作伙伴可进一步讨论年度业务计划。',
        },
        {
          title: '合作评估与持续发展',
          body: '根据实际 RFQ 数量、客户开发情况、样品验证、成交订单及回款表现进行阶段性评估，逐步扩大合作资源投入。',
        },
      ],
    },
    process: {
      eyebrow: 'COOPERATION PROCESS',
      title: '六步合作流程',
      desc: '从初步接触逐步发展为长期业务伙伴，每一步都有明确的交付物与判断点。',
      steps: [
        { step: 'STEP 01', title: '提交申请', titleEn: 'Partnership Application', body: '提交企业基本信息、主营业务、目标市场及合作意向。' },
        { step: 'STEP 02', title: '业务评估', titleEn: 'Business Evaluation', body: '双方了解业务范围、客户资源、渠道能力及目标产品需求。' },
        { step: 'STEP 03', title: '方案制定', titleEn: 'Cooperation Planning', body: '确定合作区域、产品范围、客户开发方向及商务合作机制。' },
        { step: 'STEP 04', title: '市场开发', titleEn: 'Product & Market Development', body: '提供产品资料、供应资源及相关支持，共同开展客户开发和市场推广。' },
        { step: 'STEP 05', title: '订单交付', titleEn: 'Order & Supply Coordination', body: '根据实际项目需求推进产品询价、样品、采购订单及交付。' },
        { step: 'STEP 06', title: '长期合作', titleEn: 'Long-Term Partnership', body: '通过持续业务协作和阶段性评估，逐步扩大合作规模，建立长期稳定的合作关系。' },
      ],
    },
    expect: {
      eyebrow: 'WHO WE ARE LOOKING FOR',
      title: '我们期待这样的合作伙伴',
      items: [
        '在当地电子元器件或半导体市场拥有一定客户基础',
        '熟悉 eMMC、UFS、LPDDR、NAND Flash 等存储产品市场',
        '拥有电子制造商、方案公司、EMS 或 PCBA 客户资源',
        '具备市场开发、客户维护及商务沟通能力',
        '重视产品来源、品质管理及长期客户关系，愿意开展持续的市场合作',
      ],
      closing: '我们不以企业规模作为唯一标准，更看重实际市场资源、专业能力及长期合作意愿。',
    },
    cta: {
      title: '携手开拓亚洲市场',
      slogan: "Let's Grow Together Across Asia.",
      primary: '成为合作伙伴',
      emailLabel: '合作咨询',
      siteLabel: '官方网站',
      company: 'FUNDAMENTAL INNOVATION LIMITED',
    },
  },
  en: {
    hero: {
      kicker: 'PARTNERSHIP MODELS',
      titleLine1: 'Partnership Models',
      titleLine2: "Building Asia's Semiconductor Supply Chain Together",
      lead: [
        'FUNDAMENTAL INNOVATION LIMITED operates from Hong Kong as its business platform and draws on supply-chain resources in Shenzhen, focusing on distribution and supply-chain services for embedded storage and related electronic components.',
        'Stable market partnerships come not only from product supply but from the combined strength of channel resources, customer networks, supply-chain capability and professional service. We are looking for partners across Asia with local customer resources, market development capability and component industry experience.',
        'Our partnership footprint covers countries and regions across Asia, with Vietnam as the first focus market, expanding progressively to Southeast Asia, South Asia, Central Asia and other Asian markets.',
      ],
      facts: [
        { value: 'HK', label: 'Business platform' },
        { value: 'SZ', label: 'Supply-chain base' },
        { value: 'VN', label: 'First focus market' },
        { value: 'ASIA', label: 'Partner network' },
      ],
      primary: 'Become a Partner',
      secondary: 'View Product Lines',
    },
    intro: {
      eyebrow: 'WHY PARTNERSHIP',
      title: 'Why we go to market through partners',
      body: [
        'Embedded storage is not a plain part-number trade: customers need verifiable specifications, a predictable supply cadence and someone who answers when a project hits a wall. That takes local channels, customer relationships and upstream resources at the same time.',
        'FUNDAMENTAL brings product resources, supply-chain coordination and engineering support; our partners bring local market understanding, customer reach and service capability. Clear division of labour is what makes a partnership last.',
        'Company size is not our only criterion — we value real market resources, professional capability and long-term commitment far more.',
      ],
    },
    types: {
      eyebrow: 'PARTNERSHIP TYPES',
      title: 'Three partnership types',
      desc: 'We offer flexible cooperation models built around your business model and market resources.',
      items: [
        {
          index: '01',
          title: 'Regional Distribution Partner',
          titleEn: '区域分销合作伙伴',
          intro: 'For distributors with an established local component customer base, sales network and market development capability.',
          directions: [
            'Joint promotion of FORESEE embedded storage products',
            'Develop local electronics manufacturers, design houses and industrial equipment customers',
            'Build a regional sales and procurement service network',
            'Phase in local inventory and order fulfilment as demand develops',
            'Develop long-term purchasing customers together',
          ],
          fit: 'Semiconductor distributors · Component traders · Storage channel partners',
        },
        {
          index: '02',
          title: 'Component & Trading Partner',
          titleEn: '电子元器件渠道合作伙伴',
          intro: 'For channel and trading companies with component procurement, BOM kitting and supply-chain integration capability.',
          directions: [
            'Supply of eMMC, UFS, LPDDR and NAND Flash embedded storage',
            'Standard storage to match: SSD, DRAM modules and TF/SD cards',
            'Multi-brand, multi-part sourcing and inventory coordination',
            'Small-batch purchase, project material kits and urgent demand coordination',
            'Quotation and supply resource matching against customer demand',
          ],
          fit: 'IC distributors · BOM kitting houses · Component traders · Procurement service providers',
        },
        {
          index: '03',
          title: 'Project & Industry Partner',
          titleEn: '项目与产业合作伙伴',
          intro: 'For companies holding end customers, product development projects or specific industry resources.',
          directions: [
            'Co-develop OEM, ODM and EMS customers',
            'Support NPI new product introduction and sample requests',
            'Assist customers with storage selection and alternative evaluation',
            'Coordinate product documentation, samples and technical support',
            'Drive project validation, volume purchasing and continuous supply',
          ],
          fit: 'EMS / PCBA manufacturers · Electronics manufacturers · Industrial PC makers · IoT solution and device companies',
        },
      ],
    },
    products: {
      eyebrow: 'PRODUCT & SUPPLY RESOURCES',
      title: 'Product and supply-chain resources',
      desc: 'Two product lines — embedded storage and standard storage — give partners a broad supply base.',
      groups: [
        {
          label: 'Embedded storage',
          items: [
            'FORESEE eMMC',
            'FORESEE UFS',
            'LPDDR4 / LPDDR4X / LPDDR5',
            'ePoP and integrated package products',
            'SPI NAND',
          ],
        },
        {
          label: 'Standard storage',
          items: [
            'SSD (SATA / M.2 / PCIe)',
            'DRAM modules (DDR3 / DDR4 / DDR5)',
            'SO-DIMM / UDIMM',
            'TF (microSD) / SD cards',
          ],
        },
      ],
      note: 'Brands, part numbers, supply scope and stock status follow the agreed cooperation list.',
      synergy: 'By combining logistics resources in Hong Kong with the Shenzhen supply-chain network, we can coordinate procurement, inventory, order handling and cross-region logistics around your customers’ demand.',
    },
    support: {
      eyebrow: 'PARTNER SUPPORT',
      title: 'Partner support system',
      desc: 'You focus on local market development and customer relationships; FUNDAMENTAL backs you with product and supply-chain support.',
      items: [
        {
          title: 'Product resources',
          body: 'Product catalogues, part numbers, specifications, datasheets and related material to support your marketing and customer selection work.',
        },
        {
          title: 'Supply-chain support',
          body: 'Coordinating Hong Kong, Shenzhen and supplier channel resources for procurement, inventory transfer and order fulfilment.',
        },
        {
          title: 'Sample and project support',
          body: 'Sample requests, procurement coordination and follow-on volume supply for customer R&D, NPI and pilot production.',
        },
        {
          title: 'Engineering collaboration',
          body: 'Working with the brand owner and technical partners on compatibility assessment, alternative options, specification confirmation and technical documentation.',
        },
        {
          title: 'Quality and traceability',
          body: 'Attention to product origin, lot and delivery management: procurement records, lot information and third-party testing coordination as required.',
        },
        {
          title: 'Marketing support',
          body: 'Joint regional marketing, customer development, product promotion and industry events to grow local market coverage.',
        },
      ],
    },
    commercial: {
      eyebrow: 'COMMERCIAL MECHANISM',
      title: 'Flexible commercial terms',
      desc: 'Commercial terms are set per region, customer type and purchasing project.',
      items: [
        {
          title: 'Non-exclusive by default',
          body: 'Cooperation starts non-exclusive and expands with market coverage, customer resources and actual performance. Countries, regions and product scope are agreed by both sides.',
        },
        {
          title: 'Project registration and customer protection',
          body: 'Customers and projects you develop can be registered, defining the protection scope and reducing duplicated development and channel conflict.',
        },
        {
          title: 'Flexible purchasing and supply',
          body: 'Project-based supply, volume purchase, supplier inventory coordination or local stocking. Quantity, price, MOQ, payment terms and delivery follow the confirmed quotation and order.',
        },
        {
          title: 'Joint market development',
          body: 'Joint promotion plans, customer visits, industry exchange and co-marketing; partners with sustained purchasing potential can move on to an annual business plan.',
        },
        {
          title: 'Review and growth',
          body: 'Periodic review based on RFQ volume, customer development, sample validation, orders and payment performance, with resources scaled accordingly.',
        },
      ],
    },
    process: {
      eyebrow: 'COOPERATION PROCESS',
      title: 'Six steps to partnership',
      desc: 'From first contact to a long-term business relationship, each step has a clear deliverable and decision point.',
      steps: [
        { step: 'STEP 01', title: 'Partnership Application', titleEn: '提交申请', body: 'Share your company profile, main business, target markets and cooperation intent.' },
        { step: 'STEP 02', title: 'Business Evaluation', titleEn: '业务评估', body: 'Both sides review business scope, customer resources, channel capability and target products.' },
        { step: 'STEP 03', title: 'Cooperation Planning', titleEn: '方案制定', body: 'Define the cooperation region, product scope, customer development direction and commercial mechanism.' },
        { step: 'STEP 04', title: 'Product & Market Development', titleEn: '市场开发', body: 'Product material, supply resources and support provided while both sides develop customers and promote.' },
        { step: 'STEP 05', title: 'Order & Supply Coordination', titleEn: '订单交付', body: 'Quotation, samples, purchase orders and delivery advance with actual project demand.' },
        { step: 'STEP 06', title: 'Long-Term Partnership', titleEn: '长期合作', body: 'Continuous collaboration and periodic review scale the business into a stable long-term relationship.' },
      ],
    },
    expect: {
      eyebrow: 'WHO WE ARE LOOKING FOR',
      title: 'The partners we are looking for',
      items: [
        'An existing customer base in the local component or semiconductor market',
        'Familiarity with the eMMC, UFS, LPDDR and NAND Flash market',
        'Customer resources among electronics manufacturers, design houses, EMS or PCBA companies',
        'Market development, customer maintenance and commercial communication capability',
        'Commitment to product origin, quality management and long-term customer relationships',
      ],
      closing: 'Company size is not our only criterion — real market resources, professional capability and long-term commitment matter more.',
    },
    cta: {
      title: 'Let’s open the Asian market together',
      slogan: "Let's Grow Together Across Asia.",
      primary: 'Become a Partner',
      emailLabel: 'Partnership enquiries',
      siteLabel: 'Website',
      company: 'FUNDAMENTAL INNOVATION LIMITED',
    },
  },
}
