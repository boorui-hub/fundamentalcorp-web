export type AboutTone = 'blue' | 'emerald' | 'indigo' | 'amber'

type Metric = { value: string; label: string; tone: AboutTone }

type Hub = {
  tone: 'blue' | 'emerald'
  badge: string
  overlay: string
  title: string
  tag: string
  operator: string
  body: string
  specs: string[]
  coverage: string
  action: string
  alt: string
}

export type AboutCopy = {
  hero: {
    kicker: string
    kickerNative: string
    titleLead: string
    titleAccent: string
    subtitle: string[]
    team: { tag: string; title: string; body: string; alt: string }
    logistics: { label: string; title: string; meta: string; alt: string }
    lab: { label: string; title: string; meta: string; alt: string }
    metrics: Metric[]
  }
  pillars: {
    eyebrow: string
    title: string
    desc: string
    overview: {
      index: string
      label: string
      title: string
      intro: string
      highlights: string[]
      lead: string
      network: { title: string; intro: string; hubs: { name: string; body: string }[] }
      closingLead: string
      closingStrong: string
    }
    innovation: {
      index: string
      label: string
      title: string
      intro: string
      highlights: string[]
      lead: string
      leadStrong: string
      features: { title: string; body: string }[]
      outro: string
    }
    quality: {
      index: string
      label: string
      title: string
      intro: string
      highlights: string[]
      leadStart: string
      leadStrong: string
      leadEnd: string
      inspection: { title: string; levels: { title: string; body: string }[] }
      services: { title: string; items: { title: string; body: string }[] }
    }
  }
  warehouses: {
    eyebrow: string
    title: string
    desc: string
    hubs: Hub[]
  }
  process: {
    eyebrow: string
    titleLine1: string
    titleLine2: string
    desc: string
    steps: { title: string; body: string; meta: string }[]
    industries: { title: string; label: string; items: string[] }
  }
  team: {
    eyebrow: string
    title: string
    desc: string
    cards: { tag: string; title: string; body: string; footLeft: string; footRight: string; alt: string }[]
  }
  commitment: {
    quoteLead: string
    quoteAccent: string
    primary: string
  }
}

const ZH: AboutCopy = {
  hero: {
    kicker: 'ABOUT FUNDAMENTAL',
    kickerNative: '关于我们',
    titleLead: '立足香港，依托深圳供应链资源',
    titleAccent: '专注嵌入式存储与标准存储供应',
    subtitle: [
      'FUNDAMENTAL INNOVATION LIMITED 是以香港为业务平台、依托深圳供应链资源的电子元器件分销与供应链服务商。',
      '围绕产品选型、样品验证、批量采购与持续供货，提供相应的产品供应与技术协作支持——不只关注物料能否采购到，更关注产品是否适用于实际应用、后续供货能否保持稳定。'
    ],
    team: {
      tag: '供应链与工程协作团队',
      title: '不只是供货商，更是研发与采购团队的协作伙伴',
      body: '整合品牌渠道、库存资源与技术支持，从前期选型一直到量产采购，让商务与技术信息始终衔接。',
      alt: 'FUNDAMENTAL 团队协作场景'
    },
    logistics: {
      label: '深港两地资源协同',
      title: '香港业务平台 · 深圳供应链资源',
      meta: '现货采购 · 库存协同 · 国内物流配送',
      alt: '深港两地供应链协同'
    },
    lab: {
      label: '三级质检 · 来源可追溯',
      title: '外观检查 + X-Ray 检测 + 电性验证',
      meta: '来料检查 · 第三方检测 · 批次留档',
      alt: '元器件来料检查与检测'
    },
    metrics: [
      { value: '3 级', label: '端到端质检：外观 · X-Ray · 电性', tone: 'blue' },
      { value: '24H', label: 'BOM 齐套比价与成本优化', tone: 'emerald' },
      { value: '2 条', label: 'FORESEE 嵌入式 + H-FLASN 标准存储', tone: 'indigo' },
      { value: '1 年', label: '品质保障承诺', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: '三个价值支柱 · 从货源到交付的确定性',
    desc: '产品线只是起点。我们以供应链整合为基础、以技术协作为延伸、以品质管理为底线，把三者做成可以验证的闭环。',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW',
      title: '公司简介',
      intro: '以香港为业务平台，依托深圳电子产业集群与本地供应链网络，服务中国及亚太市场的嵌入式存储与标准存储采购需求。',
      highlights: ['深港两地供应链资源协同', 'FORESEE 嵌入式 + H-FLASN 标准存储', '从选型到量产的全周期供货协作'],
      lead: 'FUNDAMENTAL INNOVATION LIMITED 专注于嵌入式存储及相关电子元器件产品，以品牌合作、渠道分销和供应链整合为基础，围绕客户的产品选型、样品验证、批量采购及持续供货需求，提供产品供应与技术协作支持。',
      network: {
        title: '深港两地资源协同的供应网络',
        intro: '两个节点各司其职，按客户的采购数量、交付地点和供货要求灵活安排货源及物流方案：',
        hubs: [
          {
            name: '深圳 · 供应链与仓配',
            body: '依托深圳电子产业集群及本地供应链网络，开展现货采购、供应商协调、订单处理和国内物流配送，满足客户日常采购及项目交付需求。'
          },
          {
            name: '香港 · 物流保障',
            body: '依托香港国际物流枢纽与深港两地仓储协同，整合海外原厂和渠道物料，支持不同品牌、不同批次及多种规格产品的采购与调拨，并按交付地点与时间要求安排跨境运输、清关与交付。'
          }
        ]
      },
      closingLead: '我们不仅关注物料能否采购到，更关注产品是否适用于客户的实际应用、供货能否保持稳定，',
      closingStrong: '以稳定的供应能力承接每一次托付。'
    },
    innovation: {
      index: '02',
      label: 'PRODUCT SYSTEM',
      title: '产品体系',
      intro: '嵌入式存储与标准存储两条产品线协同，客户可在同一供应链窗口内采购 eMMC、UFS、LPDDR、SSD、内存条及存储卡，减少多供应商沟通与采购协调成本。',
      highlights: [
        'FORESEE：eMMC / UFS / LPDDR / ePoP / SPI NAND',
        'H-FLASN：SSD / 内存条 / TF·SD 存储卡',
        '按平台配置、容量、性能与应用环境选型'
      ],
      lead: '产品可依据客户的平台配置、存储容量、性能要求和应用环境进行选型；',
      leadStrong: '对于有明确项目需求的客户，可配合提供产品资料、规格参数、样品及相关技术信息。',
      features: [
        {
          title: '嵌入式存储 · eMMC / UFS',
          body: 'eMMC 5.1；UFS 2.2 / 3.1 / 4.0，覆盖从入门到旗舰的容量与性能档位。'
        },
        {
          title: '嵌入式存储 · LPDDR / 集成封装',
          body: 'LPDDR4 / LPDDR4X / LPDDR5，以及 ePoP 等集成封装产品；SPI NAND 依据具体料号及合作范围提供。'
        },
        {
          title: '标准存储 · SSD / 内存条',
          body: 'SSD 涵盖 2.5-inch SATA / M.2 / PCIe；内存条涵盖 DDR3 / DDR4 / DDR5 与 SO-DIMM / UDIMM 规格。'
        },
        {
          title: '标准存储 · TF / SD 存储卡',
          body: 'TF（microSD）/ SD 存储卡，容量覆盖 8GB–1TB，视具体产品型号而定。'
        }
      ],
      outro: '两条产品线的组合，让客户在同一供应窗口内完成多品类采购。具体供货品牌、产品型号、库存和交期，以实际合作清单及订单确认为准。'
    },
    quality: {
      index: '03',
      label: 'QUALITY & ENGINEERING SUPPORT',
      title: '品质与技术支持',
      intro: '电子元器件的品质与来源直接关系到客户产品的稳定性。我们从物料来源、来料检查到批次留档逐层把关，并把技术协作延伸到项目全周期。',
      highlights: ['品牌合作渠道优先，保留原厂标签与批次资料', '三级质检：外观 / X-Ray / 电性验证', 'Pin-to-Pin 替代评估与 NPI 样品支持'],
      leadStart: 'FUNDAMENTAL 重视物料来源、批次信息及交付过程中的品质管理，',
      leadStrong: '并以技术支持配合客户的选型与验证',
      leadEnd: '，让供应与工程在同一窗口内衔接。',
      inspection: {
        title: '三级质检 · 逐层拦截不同类别的风险',
        levels: [
          {
            title: 'Level 1 外观与丝印检查',
            body: '高倍检查激光刻字、表面打磨痕迹、引脚氧化与共面性、编带密封完整度，排除翻新与再刻字风险。'
          },
          {
            title: 'Level 2 X-Ray 无损检测',
            body: '透视检查晶圆尺寸、引线框架键合完整性与气孔率，识别空壳件与打磨翻新。'
          },
          {
            title: 'Level 3 电性验证',
            body: '静态功耗、二极管压降曲线与关键引脚阻抗比对，确认性能符合原厂规格书。'
          }
        ]
      },
      services: {
        title: '工程技术支持：',
        items: [
          {
            title: 'Pin-to-Pin 兼容性评估与国产化替代',
            body: '结合封装、引脚定义、电气参数、接口协议及工作时序做初步匹配，优先评估无需修改 PCB 的替代方案。'
          },
          {
            title: 'NPI 试产与样品支持',
            body: '协调样品申请、小批量采购与后续批量供货，减少物料准备对研发及验证进度的影响。'
          },
          {
            title: '参考设计与技术资料',
            body: '协助获取规格书、选型资料、应用说明及参考设计，并协调技术资源参与前期沟通。'
          },
          {
            title: '项目全周期协作',
            body: '从需求沟通、选型、样品到验证、批量采购及持续供货，保持商务与技术信息的衔接。'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'SUPPLY NETWORK',
    title: '深港两地供应网络 · 货源与交付的协同',
    desc: '深圳侧负责现货采购、供应商协调与国内配送；香港侧依托国际物流枢纽整合海外物料并协调跨境交付，支持多品牌、多批次、多规格的采购与调拨。',
    hubs: [
      {
        tone: 'blue',
        badge: '深圳 · 供应链与仓配',
        overlay: '现货采购 · 供应商协调 · 国内配送',
        title: '深圳供应链与仓配',
        tag: 'DOMESTIC SUPPLY',
        operator: '依托深圳电子产业集群及本地供应链网络',
        body: '开展现货采购、供应商协调、订单处理和国内物流配送，满足客户日常采购及项目交付需求，并可按采购数量与交付地点灵活安排发运。',
        specs: [
          '现货采购与供应商协调',
          '订单处理与国内物流配送',
          '按交付计划分批安排',
          '库存与批次信息配合客户追溯'
        ],
        coverage: '主要服务：国内电子制造商、方案公司与 EMS 厂商',
        action: '咨询深圳现货',
        alt: '深圳供应链与仓配'
      },
      {
        tone: 'emerald',
        badge: '物流 · 交付保障',
        overlay: '海外物料汇集 · 跨境交付协同',
        title: '强大的物流保障体系',
        tag: 'LOGISTICS ASSURANCE',
        operator: '依托香港国际物流枢纽与深港两地仓储协同',
        body: '依托香港国际物流枢纽与深港两地仓储协同，整合海外原厂及渠道物料，支持不同品牌、不同批次及多种规格产品的采购与调拨，并按交付地点与时间要求安排跨境运输、清关与分批交付。',
        specs: [
          '海外原厂与授权渠道物料汇集',
          '多品牌 / 多批次 / 多规格调拨',
          '原厂包装与标签信息留存',
          '跨境运输、清关与分批交付协同'
        ],
        coverage: '主要服务：海外采购需求与跨境交付项目',
        action: '咨询物流与交付方案',
        alt: '强大的物流保障体系'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: '从需求到量产',
    titleLine2: '四步衔接，持续供货',
    desc: '选型、样品、批量采购与持续供货之间不留信息断点，每一步都有明确的责任人与交付物。',
    steps: [
      {
        title: '需求沟通 · 应用与平台',
        body: '确认应用场景、主控平台、存储容量与性能要求，明确封装、批次与交付节奏。',
        meta: '需求澄清'
      },
      {
        title: '选型与样品 · 验证前置',
        body: '按平台配置与应用环境匹配产品，协调样品、规格资料与技术支持，支持客户完成验证。',
        meta: '样品与资料'
      },
      {
        title: '报价与批量采购',
        body: '按料号、数量与交期输出供货方案；有替代需求时，同步评估 Pin-to-Pin 可行性与风险。',
        meta: '供货方案'
      },
      {
        title: '交付与持续供货',
        body: '按交付计划安排出库与物流，保留批次与供应链信息；长期项目可协商安全库存与分批交付。',
        meta: '批次可追溯'
      }
    ],
    industries: {
      title: '应用领域',
      label: 'APPLICATIONS',
      items: [
        '智能手机与平板电脑',
        '智能眼镜与可穿戴设备',
        '智能电视与机顶盒',
        '智能家居与物联网设备',
        '工业计算机与嵌入式设备',
        '机器人及智能终端',
        'PC 与通用计算设备',
        '消费及工业存储设备'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: '把供应链每一环做扎实的人',
    desc: '从选型沟通到出库交付，客户面对的是同一条链路上的选型支持、采购与仓配同事。',
    cards: [
      {
        tag: '选型与技术支持',
        title: '产品与技术支持团队',
        body: '结合封装、引脚定义、电气参数与接口协议评估替代可行性，协助客户判断选型与验证路径。',
        footLeft: '技术介入选型',
        footRight: '资料与样品协同',
        alt: '技术团队讨论选型方案'
      },
      {
        tag: '供应链与商务',
        title: '供应链与商务协作团队',
        body: '对接品牌与渠道资源，按客户采购数量、交付地点与供货要求安排货源及物流方案。',
        footLeft: '渠道与库存协同',
        footRight: '交期可沟通',
        alt: '供应链商务协作'
      },
      {
        tag: '仓储与品质',
        title: '仓储与品质管理团队',
        body: '从物料接收到批次留档，按产品类别与客户要求完成来料检查，保留原厂标签与包装信息。',
        footLeft: '批次留档',
        footRight: '来源可追溯',
        alt: '仓储与来料检查作业'
      }
    ]
  },
  commitment: {
    quoteLead: '“以嵌入式存储和标准存储为核心产品方向，以供应链整合为基础，以技术协作为延伸，',
    quoteAccent: '为客户提供稳定、灵活的电子元器件供应服务。”',
    primary: '与我们沟通'
  }
}

const EN: AboutCopy = {
  hero: {
    kicker: 'ABOUT FUNDAMENTAL',
    kickerNative: 'About us',
    titleLead: 'A Hong Kong platform drawing on Shenzhen supply chain resources,',
    titleAccent: 'focused on embedded and standard storage',
    subtitle: [
      'FUNDAMENTAL INNOVATION LIMITED is an electronic component distributor and supply chain service provider operating from Hong Kong and drawing on supply chain resources in Shenzhen.',
      'We support product selection, sample validation, volume purchasing and continuity of supply — not only whether a part can be sourced, but whether it suits the application and whether supply stays stable.'
    ],
    team: {
      tag: 'Supply chain and engineering team',
      title: 'More than a supplier — a working partner to design and procurement teams',
      body: 'Brand channels, inventory resources and technical support are coordinated so that commercial and technical information stay connected from first selection through volume purchasing.',
      alt: 'The Fundamental team working together'
    },
    logistics: {
      label: 'Shenzhen and Hong Kong in sync',
      title: 'Hong Kong platform · Shenzhen supply chain',
      meta: 'Spot purchasing · inventory coordination · domestic delivery',
      alt: 'Supply chain coordination across Shenzhen and Hong Kong'
    },
    lab: {
      label: 'Three-level QC · traceable origin',
      title: 'Visual inspection + X-ray inspection + electrical verification',
      meta: 'Incoming inspection · third-party testing · lot records',
      alt: 'Incoming inspection and component testing'
    },
    metrics: [
      { value: '3-level', label: 'End-to-end QC: visual · X-ray · electrical', tone: 'blue' },
      { value: '24H', label: 'BOM comparison and cost optimisation', tone: 'emerald' },
      { value: '2 lines', label: 'FORESEE embedded + H-FLASN standard storage', tone: 'indigo' },
      { value: '1 year', label: 'Quality warranty commitment', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: 'Three pillars of value · certainty from sourcing to delivery',
    desc: 'A product line is only the starting point. Supply chain integration is the base, engineering collaboration the extension, quality management the floor — built into one verifiable loop.',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW',
      title: 'Company overview',
      intro: 'Operating from Hong Kong and drawing on Shenzhen’s electronics cluster and local supply network, we serve embedded and standard storage purchasing needs across China and Asia-Pacific.',
      highlights: [
        'Shenzhen and Hong Kong resources working as one',
        'FORESEE embedded + H-FLASN standard storage',
        'Full-cycle supply support, from selection to volume'
      ],
      lead: 'FUNDAMENTAL INNOVATION LIMITED focuses on embedded storage and related electronic components. Built on brand cooperation, channel distribution and supply chain integration, we provide product supply and technical collaboration around our customers’ selection, sample validation, volume purchasing and continuity-of-supply needs.',
      network: {
        title: 'A supply network built on two coordinated locations',
        intro: 'Each location has a clear role, so sourcing and logistics can be arranged around order quantity, delivery location and supply requirements:',
        hubs: [
          {
            name: 'Shenzhen · supply chain and warehousing',
            body: 'Drawing on Shenzhen’s electronics cluster and local supply network, we handle spot purchasing, supplier coordination, order processing and domestic logistics for routine purchasing and project delivery.'
          },
          {
            name: 'Hong Kong · logistics assurance',
            body: 'Drawing on Hong Kong’s international logistics hub and coordinated warehousing across Shenzhen and Hong Kong, we aggregate overseas factory and channel material, support purchasing and transfers across brands, lots and specifications, and arrange cross-border transport and delivery around your requirements.'
          }
        ]
      },
      closingLead: 'We care less about whether a part can be bought, and more about whether it suits the application and whether supply stays stable — ',
      closingStrong: 'steady supply, on every commitment.'
    },
    innovation: {
      index: '02',
      label: 'PRODUCT SYSTEM',
      title: 'Product system',
      intro: 'Two product lines work together so that eMMC, UFS, LPDDR, SSD, memory modules and memory cards can be purchased through one supply window — less supplier coordination, lower procurement overhead.',
      highlights: [
        'FORESEE: eMMC / UFS / LPDDR / ePoP / SPI NAND',
        'H-FLASN: SSD / DRAM modules / TF·SD cards',
        'Selected by platform, capacity, performance and environment'
      ],
      lead: 'Products are selected against the customer’s platform configuration, storage capacity, performance requirements and application environment; ',
      leadStrong: 'for projects with defined requirements we supply product documents, specifications, samples and related technical information.',
      features: [
        {
          title: 'Embedded storage · eMMC / UFS',
          body: 'eMMC 5.1; UFS 2.2 / 3.1 / 4.0, covering capacity and performance tiers from entry level to flagship.'
        },
        {
          title: 'Embedded storage · LPDDR / integrated packages',
          body: 'LPDDR4 / LPDDR4X / LPDDR5 plus ePoP and similar integrated packages; SPI NAND available depending on part number and cooperation scope.'
        },
        {
          title: 'Standard storage · SSD / DRAM modules',
          body: 'SSD in 2.5-inch SATA / M.2 / PCIe; DRAM in DDR3 / DDR4 / DDR5 with SO-DIMM / UDIMM form factors.'
        },
        {
          title: 'Standard storage · TF / SD cards',
          body: 'TF (microSD) and SD cards covering 8GB–1TB, depending on the specific model.'
        }
      ],
      outro: 'Combining both lines lets customers cover several storage categories in one supply window. Brand, part number, stock and lead time are confirmed against the actual cooperation list and order.'
    },
    quality: {
      index: '03',
      label: 'QUALITY & ENGINEERING SUPPORT',
      title: 'Quality and engineering support',
      intro: 'Component quality and origin directly affect product stability. We control material source, incoming inspection and lot records level by level, and extend technical collaboration across the whole project cycle.',
      highlights: [
        'Brand and partner channels first, with factory labels and lot data kept',
        'Three-level QC: visual / X-ray / electrical',
        'Pin-to-Pin evaluation and NPI sample support'
      ],
      leadStart: 'FUNDAMENTAL manages material source, lot information and quality throughout delivery, ',
      leadStrong: 'and pairs it with technical support for selection and validation',
      leadEnd: ', so supply and engineering stay connected in one window.',
      inspection: {
        title: 'Three-level QC · one class of risk blocked at each level',
        levels: [
          {
            title: 'Level 1 — Visual and marking inspection',
            body: 'High-magnification checks on laser marking, surface grinding marks, lead oxidation and coplanarity, plus tape-and-reel seal integrity, rule out re-marked or refurbished parts.'
          },
          {
            title: 'Level 2 — X-ray non-destructive inspection',
            body: 'Transmission imaging examines die size, lead-frame bond integrity and void rate to identify empty packages and re-surfaced parts.'
          },
          {
            title: 'Level 3 — Electrical verification',
            body: 'Static power, diode drop curves and key-pin impedance are compared against the original datasheet.'
          }
        ]
      },
      services: {
        title: 'Engineering support:',
        items: [
          {
            title: 'Pin-to-Pin compatibility and domestic replacement',
            body: 'Package, pin-out, electrical parameters, interface protocol and timing are matched to assess alternatives, preferring drop-in options that need no PCB change.'
          },
          {
            title: 'NPI pilot builds and samples',
            body: 'Sample requests, low-volume purchasing and follow-on volume supply are coordinated so that material preparation does not hold up development or validation.'
          },
          {
            title: 'Reference designs and technical documents',
            body: 'We help obtain datasheets, selection guides, application notes and reference designs, and bring technical resources into early discussions.'
          },
          {
            title: 'Full project-cycle collaboration',
            body: 'From requirement discussion and selection through samples, validation, volume purchasing and continuous supply, commercial and technical information stay aligned.'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'SUPPLY NETWORK',
    title: 'A two-location supply network · sourcing and delivery in step',
    desc: 'Shenzhen handles spot purchasing, supplier coordination and domestic delivery; Hong Kong draws on its international logistics hub to aggregate overseas material and coordinate cross-border delivery, supporting purchasing and transfers across brands, lots and specifications.',
    hubs: [
      {
        tone: 'blue',
        badge: 'Shenzhen · supply chain',
        overlay: 'Spot purchasing · supplier coordination · domestic delivery',
        title: 'Shenzhen supply chain and warehousing',
        tag: 'DOMESTIC SUPPLY',
        operator: 'Drawing on Shenzhen’s electronics cluster and local supply network',
        body: 'Spot purchasing, supplier coordination, order processing and domestic logistics support routine purchasing and project delivery, with shipments scheduled around order quantity and delivery location.',
        specs: [
          'Spot purchasing and supplier coordination',
          'Order processing and domestic logistics',
          'Batch releases to the delivery plan',
          'Stock and lot data shared for traceability'
        ],
        coverage: 'Serving: domestic electronics manufacturers, design houses and EMS providers',
        action: 'Ask about Shenzhen stock',
        alt: 'Shenzhen supply chain and warehousing'
      },
      {
        tone: 'emerald',
        badge: 'Logistics · delivery assurance',
        overlay: 'Overseas material aggregation · cross-border delivery',
        title: 'A robust logistics assurance system',
        tag: 'LOGISTICS ASSURANCE',
        operator: 'Built on Hong Kong’s international logistics hub and Shenzhen–Hong Kong warehousing coordination',
        body: 'Drawing on Hong Kong’s international logistics hub and coordinated warehousing across Shenzhen and Hong Kong, we aggregate overseas factory and channel material, support purchasing and transfers across brands, lots and specifications, and arrange cross-border transport, customs clearance and staged delivery around your delivery requirements.',
        specs: [
          'Overseas factory and authorized channel material',
          'Multi-brand, multi-lot, multi-specification transfers',
          'Original packaging and label data retained',
          'Cross-border transport, customs and staged delivery'
        ],
        coverage: 'Serving: overseas purchasing needs and cross-border projects',
        action: 'Ask about logistics and delivery',
        alt: 'A robust logistics assurance system'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: 'From requirement to volume',
    titleLine2: 'four steps, continuous supply',
    desc: 'No information gaps between selection, samples, volume purchasing and continuous supply — every step has an owner and a deliverable.',
    steps: [
      {
        title: 'Requirement discussion · application and platform',
        body: 'Application scenario, host platform, storage capacity and performance requirements are confirmed, along with package, lot and delivery rhythm.',
        meta: 'REQUIREMENTS'
      },
      {
        title: 'Selection and samples · validation first',
        body: 'Products are matched to the platform and application environment, with samples, specifications and technical support provided for customer validation.',
        meta: 'SAMPLES & DATA'
      },
      {
        title: 'Quotation and volume purchasing',
        body: 'A supply plan is issued by part number, quantity and lead time; where alternatives are needed, Pin-to-Pin feasibility and risk are assessed in parallel.',
        meta: 'SUPPLY PLAN'
      },
      {
        title: 'Delivery and continuity',
        body: 'Shipments and logistics follow the delivery plan with lot and supply chain data retained; buffer stock and split deliveries can be agreed for long-term projects.',
        meta: 'LOT TRACEABLE'
      }
    ],
    industries: {
      title: 'Applications',
      label: 'APPLICATIONS',
      items: [
        'Smartphones and tablets',
        'Smart glasses and wearables',
        'Smart TVs and set-top boxes',
        'Smart home and IoT devices',
        'Industrial computers and embedded systems',
        'Robotics and smart terminals',
        'PCs and general computing',
        'Consumer and industrial storage devices'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: 'The people who hold every link of the supply chain together',
    desc: 'From the first selection discussion to outbound delivery, customers work with selection support, purchasing and warehouse colleagues on the same chain.',
    cards: [
      {
        tag: 'Selection and technical support',
        title: 'Product and technical support team',
        body: 'Package, pin-out, electrical parameters and interface protocol are assessed to judge replacement feasibility and agree a validation path.',
        footLeft: 'Technical input to selection',
        footRight: 'Samples and documents',
        alt: 'Technical team reviewing selection options'
      },
      {
        tag: 'Supply chain and commercial',
        title: 'Supply chain and commercial team',
        body: 'Brand and channel resources are matched to order quantity, delivery location and supply requirements to arrange sourcing and logistics.',
        footLeft: 'Channel and inventory',
        footRight: 'Lead time discussed',
        alt: 'Supply chain and commercial collaboration'
      },
      {
        tag: 'Warehousing and quality',
        title: 'Warehousing and quality team',
        body: 'From material receiving to lot records, incoming inspection follows product category and customer requirements, with original labels and packaging kept.',
        footLeft: 'Lot records',
        footRight: 'Traceable origin',
        alt: 'Warehousing and incoming inspection'
      }
    ]
  },
  commitment: {
    quoteLead: '“Embedded and standard storage as the product focus, supply chain integration as the base, technical collaboration as the extension — ',
    quoteAccent: 'we provide stable, flexible electronic component supply.”',
    primary: 'Talk to our team'
  }
}

const VI: AboutCopy = {
  hero: {
    kicker: 'ABOUT FUNDAMENTAL',
    kickerNative: 'Về chúng tôi',
    titleLead: 'Nền tảng kinh doanh tại Hồng Kông, dựa trên chuỗi cung ứng Thâm Quyến,',
    titleAccent: 'tập trung vào bộ nhớ nhúng và bộ nhớ tiêu chuẩn',
    subtitle: [
      'FUNDAMENTAL INNOVATION LIMITED là nhà phân phối linh kiện điện tử và cung cấp dịch vụ chuỗi cung ứng, lấy Hồng Kông làm nền tảng kinh doanh và dựa trên nguồn lực chuỗi cung ứng tại Thâm Quyến.',
      'Chúng tôi đồng hành từ chọn linh kiện, xác minh mẫu, mua hàng loạt đến duy trì nguồn cung — không chỉ quan tâm có mua được hàng hay không, mà còn hàng có phù hợp ứng dụng thực tế và nguồn cung có ổn định hay không.'
    ],
    team: {
      tag: 'Đội ngũ chuỗi cung ứng và kỹ thuật',
      title: 'Không chỉ là nhà cung cấp — mà là đối tác của đội ngũ R&D và thu mua',
      body: 'Kết hợp kênh thương hiệu, nguồn tồn kho và hỗ trợ kỹ thuật, giữ thông tin kinh doanh và kỹ thuật liền mạch từ khâu chọn linh kiện đến mua hàng loạt.',
      alt: 'Đội ngũ FUNDAMENTAL phối hợp làm việc'
    },
    logistics: {
      label: 'Thâm Quyến và Hồng Kông phối hợp',
      title: 'Nền tảng Hồng Kông · chuỗi cung ứng Thâm Quyến',
      meta: 'Mua hàng có sẵn · phối hợp tồn kho · giao hàng nội địa',
      alt: 'Phối hợp chuỗi cung ứng Thâm Quyến – Hồng Kông'
    },
    lab: {
      label: 'Kiểm định ba cấp · truy xuất nguồn gốc',
      title: 'Kiểm tra ngoại quan + X-Ray + xác minh điện tính',
      meta: 'Kiểm tra đầu vào · kiểm định bên thứ ba · lưu hồ sơ lô',
      alt: 'Kiểm tra đầu vào và kiểm định linh kiện'
    },
    metrics: [
      { value: '3 cấp', label: 'Kiểm định trọn quy trình: ngoại quan · X-Ray · điện tính', tone: 'blue' },
      { value: '24H', label: 'So sánh và tối ưu chi phí BOM', tone: 'emerald' },
      { value: '2 dòng', label: 'FORESEE nhúng + H-FLASN tiêu chuẩn', tone: 'indigo' },
      { value: '1 năm', label: 'Cam kết bảo hành chất lượng', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: 'Ba trụ cột giá trị · sự chắc chắn từ nguồn hàng đến giao hàng',
    desc: 'Danh mục sản phẩm chỉ là điểm khởi đầu. Tích hợp chuỗi cung ứng là nền tảng, hỗ trợ kỹ thuật là phần mở rộng, quản lý chất lượng là giới hạn cuối — ba yếu tố tạo thành một vòng khép kín có thể kiểm chứng.',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW',
      title: 'Giới thiệu công ty',
      intro: 'Lấy Hồng Kông làm nền tảng kinh doanh, dựa trên cụm công nghiệp điện tử và mạng lưới cung ứng địa phương tại Thâm Quyến, phục vụ nhu cầu mua bộ nhớ nhúng và bộ nhớ tiêu chuẩn tại Trung Quốc và châu Á - Thái Bình Dương.',
      highlights: [
        'Phối hợp nguồn lực Thâm Quyến – Hồng Kông',
        'FORESEE nhúng + H-FLASN tiêu chuẩn',
        'Hỗ trợ trọn vòng từ chọn linh kiện đến sản xuất hàng loạt'
      ],
      lead: 'FUNDAMENTAL INNOVATION LIMITED tập trung vào bộ nhớ nhúng và các linh kiện điện tử liên quan. Trên nền tảng hợp tác thương hiệu, phân phối qua kênh và tích hợp chuỗi cung ứng, chúng tôi cung cấp sản phẩm và hỗ trợ kỹ thuật cho nhu cầu chọn linh kiện, xác minh mẫu, mua hàng loạt và duy trì nguồn cung của khách hàng.',
      network: {
        title: 'Mạng lưới cung ứng phối hợp giữa hai địa điểm',
        intro: 'Mỗi đầu mối đảm nhận một vai trò riêng, giúp bố trí nguồn hàng và logistics theo số lượng mua, địa điểm giao và yêu cầu cung ứng:',
        hubs: [
          {
            name: 'Thâm Quyến · chuỗi cung ứng và kho vận',
            body: 'Dựa trên cụm công nghiệp điện tử và mạng lưới cung ứng địa phương tại Thâm Quyến, chúng tôi thực hiện mua hàng có sẵn, điều phối nhà cung cấp, xử lý đơn hàng và giao hàng nội địa, đáp ứng nhu cầu mua thường xuyên và tiến độ dự án.'
          },
          {
            name: 'Hồng Kông · bảo đảm logistics',
            body: 'Dựa trên đầu mối logistics quốc tế Hồng Kông và phối hợp kho vận Thâm Quyến – Hồng Kông, chúng tôi tập kết vật tư từ nhà máy và kênh nước ngoài, hỗ trợ mua và điều chuyển nhiều thương hiệu, nhiều lô, nhiều quy cách, đồng thời sắp xếp vận tải và giao hàng xuyên biên giới theo yêu cầu giao nhận.'
          }
        ]
      },
      closingLead: 'Chúng tôi không chỉ quan tâm có mua được linh kiện hay không, mà còn quan tâm linh kiện có phù hợp ứng dụng thực tế và nguồn cung có ổn định, ',
      closingStrong: 'lấy năng lực cung ứng ổn định để đáp lại mỗi sự tin tưởng.'
    },
    innovation: {
      index: '02',
      label: 'PRODUCT SYSTEM',
      title: 'Hệ thống sản phẩm',
      intro: 'Hai dòng sản phẩm phối hợp giúp khách hàng mua eMMC, UFS, LPDDR, SSD, thanh nhớ và thẻ nhớ trong cùng một cửa sổ cung ứng, giảm công trao đổi và điều phối với nhiều nhà cung cấp.',
      highlights: [
        'FORESEE: eMMC / UFS / LPDDR / ePoP / SPI NAND',
        'H-FLASN: SSD / thanh nhớ / thẻ TF·SD',
        'Chọn theo nền tảng, dung lượng, hiệu năng và môi trường'
      ],
      lead: 'Sản phẩm được chọn theo cấu hình nền tảng, dung lượng, yêu cầu hiệu năng và môi trường ứng dụng của khách hàng; ',
      leadStrong: 'với dự án có yêu cầu rõ ràng, chúng tôi cung cấp tài liệu sản phẩm, thông số kỹ thuật, mẫu và thông tin kỹ thuật liên quan.',
      features: [
        {
          title: 'Bộ nhớ nhúng · eMMC / UFS',
          body: 'eMMC 5.1; UFS 2.2 / 3.1 / 4.0, bao phủ dải dung lượng và hiệu năng từ phổ thông đến cao cấp.'
        },
        {
          title: 'Bộ nhớ nhúng · LPDDR / đóng gói tích hợp',
          body: 'LPDDR4 / LPDDR4X / LPDDR5 cùng ePoP và các sản phẩm đóng gói tích hợp; SPI NAND cung cấp theo mã hàng và phạm vi hợp tác.'
        },
        {
          title: 'Bộ nhớ tiêu chuẩn · SSD / thanh nhớ',
          body: 'SSD 2.5-inch SATA / M.2 / PCIe; thanh nhớ DDR3 / DDR4 / DDR5 với chuẩn SO-DIMM / UDIMM.'
        },
        {
          title: 'Bộ nhớ tiêu chuẩn · thẻ TF / SD',
          body: 'Thẻ TF (microSD) / SD, dung lượng 8GB–1TB tùy từng model.'
        }
      ],
      outro: 'Sự kết hợp hai dòng sản phẩm giúp khách hàng hoàn tất mua nhiều chủng loại trong cùng một cửa sổ cung ứng. Thương hiệu, mã hàng, tồn kho và thời gian giao cụ thể theo danh mục hợp tác và đơn hàng xác nhận.'
    },
    quality: {
      index: '03',
      label: 'QUALITY & ENGINEERING SUPPORT',
      title: 'Chất lượng và hỗ trợ kỹ thuật',
      intro: 'Chất lượng và nguồn gốc linh kiện ảnh hưởng trực tiếp đến độ ổn định của sản phẩm. Chúng tôi kiểm soát nguồn vật tư, kiểm tra đầu vào và lưu hồ sơ lô theo từng cấp, đồng thời mở rộng hỗ trợ kỹ thuật suốt vòng đời dự án.',
      highlights: [
        'Ưu tiên kênh thương hiệu, giữ nhãn và dữ liệu lô gốc',
        'Kiểm định ba cấp: ngoại quan / X-Ray / điện tính',
        'Đánh giá Pin-to-Pin và hỗ trợ mẫu NPI'
      ],
      leadStart: 'FUNDAMENTAL coi trọng nguồn vật tư, thông tin lô và quản lý chất lượng trong quá trình giao hàng, ',
      leadStrong: 'đồng thời hỗ trợ kỹ thuật cho việc chọn linh kiện và xác minh',
      leadEnd: ', để cung ứng và kỹ thuật gắn kết trong cùng một đầu mối.',
      inspection: {
        title: 'Kiểm định ba cấp · chặn từng nhóm rủi ro',
        levels: [
          {
            title: 'Cấp 1 — Kiểm tra ngoại quan và ký tự',
            body: 'Kiểm tra độ sâu khắc laser, vết mài bề mặt, oxy hóa chân, độ đồng phẳng và độ kín của cuộn băng, loại trừ hàng khắc lại hoặc tân trang.'
          },
          {
            title: 'Cấp 2 — Kiểm tra X-Ray không phá hủy',
            body: 'Hình ảnh xuyên thấu kiểm tra kích thước die, độ toàn vẹn mối liên kết khung dẫn và tỷ lệ rỗng, phát hiện vỏ rỗng và hàng mài lại.'
          },
          {
            title: 'Cấp 3 — Xác minh điện tính',
            body: 'So sánh công suất tĩnh, đường cong sụt áp diode và trở kháng chân chính với datasheet gốc.'
          }
        ]
      },
      services: {
        title: 'Hỗ trợ kỹ thuật:',
        items: [
          {
            title: 'Đánh giá tương thích Pin-to-Pin và thay thế nội địa',
            body: 'Đối chiếu đóng gói, định nghĩa chân, thông số điện, giao thức giao tiếp và timing để đánh giá phương án thay thế, ưu tiên giải pháp không cần sửa PCB.'
          },
          {
            title: 'Hỗ trợ mẫu và thử nghiệm NPI',
            body: 'Điều phối yêu cầu mẫu, mua số lượng nhỏ và cung ứng hàng loạt tiếp theo, giảm ảnh hưởng của khâu chuẩn bị vật tư đến tiến độ R&D và xác minh.'
          },
          {
            title: 'Thiết kế tham chiếu và tài liệu kỹ thuật',
            body: 'Hỗ trợ lấy datasheet, tài liệu chọn linh kiện, hướng dẫn ứng dụng và thiết kế tham chiếu; điều phối nguồn lực kỹ thuật tham gia trao đổi ban đầu.'
          },
          {
            title: 'Phối hợp toàn vòng đời dự án',
            body: 'Từ trao đổi yêu cầu, chọn linh kiện, mẫu đến xác minh, mua hàng loạt và cung ứng liên tục, giữ thông tin kinh doanh và kỹ thuật liền mạch.'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'SUPPLY NETWORK',
    title: 'Mạng lưới cung ứng hai địa điểm · nguồn hàng và giao hàng song hành',
    desc: 'Thâm Quyến phụ trách mua hàng có sẵn, điều phối nhà cung cấp và giao hàng nội địa; Hồng Kông dựa trên đầu mối logistics quốc tế để tập kết vật tư nước ngoài và phối hợp giao hàng xuyên biên giới, hỗ trợ mua và điều chuyển nhiều thương hiệu, nhiều lô, nhiều quy cách.',
    hubs: [
      {
        tone: 'blue',
        badge: 'Thâm Quyến · chuỗi cung ứng',
        overlay: 'Mua hàng có sẵn · điều phối nhà cung cấp · giao hàng nội địa',
        title: 'Chuỗi cung ứng và kho vận Thâm Quyến',
        tag: 'DOMESTIC SUPPLY',
        operator: 'Dựa trên cụm công nghiệp điện tử và mạng lưới cung ứng tại Thâm Quyến',
        body: 'Mua hàng có sẵn, điều phối nhà cung cấp, xử lý đơn hàng và giao hàng nội địa nhằm đáp ứng nhu cầu mua thường xuyên và tiến độ dự án; lịch giao được sắp xếp theo số lượng và địa điểm giao.',
        specs: [
          'Mua hàng có sẵn và điều phối nhà cung cấp',
          'Xử lý đơn hàng và logistics nội địa',
          'Xuất hàng theo kế hoạch giao',
          'Chia sẻ dữ liệu tồn kho và lô để truy xuất'
        ],
        coverage: 'Phục vụ: nhà sản xuất điện tử, công ty giải pháp và EMS trong nước',
        action: 'Hỏi tồn kho Thâm Quyến',
        alt: 'Chuỗi cung ứng và kho vận Thâm Quyến'
      },
      {
        tone: 'emerald',
        badge: 'Logistics · bảo đảm giao hàng',
        overlay: 'Tập kết vật tư nước ngoài · phối hợp giao hàng xuyên biên giới',
        title: 'Hệ thống bảo đảm logistics mạnh mẽ',
        tag: 'LOGISTICS ASSURANCE',
        operator: 'Dựa trên đầu mối logistics quốc tế Hồng Kông và phối hợp kho vận Thâm Quyến – Hồng Kông',
        body: 'Dựa trên đầu mối logistics quốc tế Hồng Kông và phối hợp kho vận Thâm Quyến – Hồng Kông, chúng tôi tập kết vật tư từ nhà máy và kênh nước ngoài, hỗ trợ mua và điều chuyển nhiều thương hiệu, nhiều lô, nhiều quy cách, đồng thời sắp xếp vận tải xuyên biên giới, thông quan và giao hàng theo đợt theo yêu cầu giao nhận.',
        specs: [
          'Tập kết vật tư nhà máy và kênh ủy quyền',
          'Điều chuyển đa thương hiệu / đa lô / đa quy cách',
          'Giữ nhãn và bao bì nguyên bản',
          'Phối hợp vận tải xuyên biên giới, thông quan và giao hàng theo đợt'
        ],
        coverage: 'Phục vụ: nhu cầu mua nước ngoài và dự án giao hàng xuyên biên giới',
        action: 'Hỏi phương án logistics và giao hàng',
        alt: 'Hệ thống bảo đảm logistics mạnh mẽ'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: 'Từ yêu cầu đến sản xuất hàng loạt',
    titleLine2: 'bốn bước, cung ứng liên tục',
    desc: 'Không để khoảng trống thông tin giữa chọn linh kiện, mẫu, mua hàng loạt và cung ứng liên tục — mỗi bước có người phụ trách và kết quả rõ ràng.',
    steps: [
      {
        title: 'Trao đổi yêu cầu · ứng dụng và nền tảng',
        body: 'Xác nhận kịch bản ứng dụng, nền tảng xử lý, dung lượng và yêu cầu hiệu năng, cùng đóng gói, lô và nhịp giao hàng.',
        meta: 'LÀM RÕ YÊU CẦU'
      },
      {
        title: 'Chọn linh kiện và mẫu · xác minh trước',
        body: 'Đối chiếu sản phẩm với cấu hình nền tảng và môi trường ứng dụng, cung cấp mẫu, tài liệu và hỗ trợ kỹ thuật để khách hàng xác minh.',
        meta: 'MẪU & TÀI LIỆU'
      },
      {
        title: 'Báo giá và mua hàng loạt',
        body: 'Đưa ra phương án cung ứng theo mã hàng, số lượng và thời gian giao; khi cần phương án thay thế, đánh giá song song tính khả thi Pin-to-Pin.',
        meta: 'PHƯƠNG ÁN CUNG ỨNG'
      },
      {
        title: 'Giao hàng và cung ứng liên tục',
        body: 'Xuất hàng và logistics theo kế hoạch, lưu dữ liệu lô và chuỗi cung ứng; dự án dài hạn có thể thỏa thuận tồn kho an toàn và giao hàng chia lô.',
        meta: 'TRUY XUẤT LÔ'
      }
    ],
    industries: {
      title: 'Lĩnh vực ứng dụng',
      label: 'APPLICATIONS',
      items: [
        'Điện thoại thông minh và máy tính bảng',
        'Kính thông minh và thiết bị đeo',
        'TV thông minh và set-top box',
        'Nhà thông minh và thiết bị IoT',
        'Máy tính công nghiệp và thiết bị nhúng',
        'Robot và thiết bị đầu cuối thông minh',
        'PC và thiết bị tính toán phổ thông',
        'Thiết bị lưu trữ tiêu dùng và công nghiệp'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: 'Những người giữ vững từng mắt xích của chuỗi cung ứng',
    desc: 'Từ trao đổi chọn linh kiện đến xuất hàng, khách hàng làm việc với cùng một chuỗi: hỗ trợ chọn linh kiện, thu mua và kho vận.',
    cards: [
      {
        tag: 'Hỗ trợ chọn linh kiện và kỹ thuật',
        title: 'Đội ngũ sản phẩm và hỗ trợ kỹ thuật',
        body: 'Đánh giá đóng gói, định nghĩa chân, thông số điện và giao thức giao tiếp để xác định khả năng thay thế, cùng khách hàng thống nhất lộ trình xác minh.',
        footLeft: 'Kỹ thuật tham gia chọn linh kiện',
        footRight: 'Mẫu và tài liệu',
        alt: 'Đội ngũ kỹ thuật trao đổi phương án'
      },
      {
        tag: 'Chuỗi cung ứng và kinh doanh',
        title: 'Đội ngũ chuỗi cung ứng và kinh doanh',
        body: 'Kết nối nguồn lực thương hiệu và kênh phân phối, bố trí nguồn hàng và logistics theo số lượng mua, địa điểm giao và yêu cầu cung ứng.',
        footLeft: 'Kênh và tồn kho',
        footRight: 'Thời gian giao linh hoạt',
        alt: 'Phối hợp chuỗi cung ứng và kinh doanh'
      },
      {
        tag: 'Kho vận và chất lượng',
        title: 'Đội ngũ kho vận và quản lý chất lượng',
        body: 'Từ tiếp nhận vật tư đến lưu hồ sơ lô, kiểm tra đầu vào theo chủng loại sản phẩm và yêu cầu khách hàng, giữ nhãn và bao bì nguyên bản.',
        footLeft: 'Lưu hồ sơ lô',
        footRight: 'Truy xuất nguồn gốc',
        alt: 'Kho vận và kiểm tra đầu vào'
      }
    ]
  },
  commitment: {
    quoteLead: '“Lấy bộ nhớ nhúng và bộ nhớ tiêu chuẩn làm trọng tâm sản phẩm, tích hợp chuỗi cung ứng làm nền tảng, hỗ trợ kỹ thuật làm phần mở rộng — ',
    quoteAccent: 'chúng tôi cung cấp dịch vụ cung ứng linh kiện điện tử ổn định và linh hoạt.”',
    primary: 'Liên hệ với chúng tôi'
  }
}

export const ABOUT_COPY: Record<'zh' | 'en' | 'vi', AboutCopy> = { zh: ZH, en: EN, vi: VI }
