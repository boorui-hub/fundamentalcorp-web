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
    phoneLabel: string
    phone: string
  }
}

const ZH: AboutCopy = {
  hero: {
    kicker: 'ABOUT IC STORAGE',
    kickerNative: '关于我们',
    titleLead: '从元器件到解决方案，芯存科技',
    titleAccent: '全程以赴，不负每一次托付。',
    subtitle: [
      '深耕电子元器件分销，立足深圳，服务中国与亚太。',
      '依托深圳保税区物流中心仓与香港神铭仓（香港神铭环球有限公司），以全流程数字化品控、全天候 FAE 方案支持与真实的现货储备，赋能中国智造稳健前行。'
    ],
    team: {
      tag: '充满生机与活力的芯存团队',
      title: '不仅是供货商，更是研发工程师的坚实后盾',
      body: '汇聚半导体原厂资深技术专家、资深 FAE 方案工程师与国际采购精英，以敏捷协同消除供应链断点，助推终端产品加速量产。',
      alt: '芯存科技工程团队研讨'
    },
    logistics: {
      label: '深港双仓无缝协同',
      title: '深圳保税区物流中心仓 · 香港神铭仓',
      meta: '50,000+ 原装现货 SKU · 支持美金与 13% 增票结算',
      alt: '深港双枢纽现代化仓储'
    },
    lab: {
      label: '工业级三级检测防线',
      title: '金相显微检测 + X-Ray 无损探伤 + 电性能验证',
      meta: '100% 正品保障 · 原厂批次溯源',
      alt: '三级质量检验实验室'
    },
    metrics: [
      { value: '50,000+', label: '现货储备 SKU 种类', tone: 'blue' },
      { value: '2 小时', label: 'BOM 极速完整齐套报价', tone: 'emerald' },
      { value: '100%', label: '原厂批次可追溯承诺', tone: 'indigo' },
      { value: '3,200+', label: '深度合作制造与研发客户', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: '三大核心价值支柱 · 诠释专业分销的硬核底蕴',
    desc: '超越常规元器件买卖的传统贸易商界限。我们以真实深厚的基础设施、全链路技术创新赋能与工业级严苛质检，构筑高壁垒供应链护城河。',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW & HERITAGE',
      title: '公司简介',
      intro: '扎根深圳硬科技产业核心，辐射大湾区与亚太自由贸易港，构建兼具重资产现货实力与数字化调配能力的现代化元器件综合服务商。',
      highlights: ['深港双枢纽仓储自主运营', '全球顶级晶圆与原厂直连渠道', '境内外双币种透明结汇体系'],
      lead: '芯存科技（IC Storage）立足中国电子信息产业重镇深圳，是一家专注于高性能芯片与高端电子元器件分销的综合性数字化供应链服务商。我们依托全球半导体产业核心资源与长期沉淀的原厂渠道网络，构建了覆盖主控微处理器（MCU/MPU）、存储芯片（Flash/DRAM/SRAM）、电源管理（PMIC）、射频模组及车规级功率器件等数万种产品的强大现货储备体系。',
      network: {
        title: '深港双核驱动的战略物流网络',
        intro: '为彻底解决跨国物流周期长与关税合规痛点，芯存科技战略布局并运营两大核心枢纽：',
        hubs: [
          {
            name: '深圳保税区物流中心仓',
            body: '依托海关监管保税区政策，专注境内高端制造，实现极速清关、合法合规开具 13% 增值税发票、珠三角 2~4 小时快配与全国核心城市次日达。'
          },
          {
            name: '香港神铭仓（香港神铭环球有限公司 SHEN MING GLOBAL CO LIMITED）',
            body: '立足国际自由贸易港与全球航空枢纽，承担海外原厂物料汇集、美金（USD/HKD/EUR）自由结算、全球空运中转及原厂包装保税暂存，实现全球现货物料 48 小时极速调拨。'
          }
        ]
      },
      closingLead: '从单一的元器件贸易，升级为集“授权分销、紧缺物料调配、技术方案赋能、现代仓配管理”于一体的综合平台，',
      closingStrong: '正品保障是我们坚守的生命线，也是客户每一次托付的信任基石。'
    },
    innovation: {
      index: '02',
      label: 'ACCELERATE INNOVATION & DESIGN',
      title: '加速创新',
      intro: '跳出常规买卖关系，深入研发前端。我们是设计工程师的同盟军，助力研发攻坚，缩短产品上市周期（Time-to-Market）。',
      highlights: ['全职资深 FAE 方案工程师团队', '成熟 Pin-to-Pin 国产替代选型库', 'NPI 试产小批量样片绿色通道'],
      lead: '在硬科技竞争白热化的今天，硬件迭代的速度直接决定企业的生死存亡。无论您是初创研发团队的硬件工程师、大型制造基地的采购专家，还是行业龙头终端制造商，',
      leadStrong: '芯存科技都能深度同频，全力跟上并加速您的创新节奏。',
      features: [
        {
          title: 'Pin-to-Pin 国产化替代方案',
          body: '面对欧美芯片交期不稳或成本压力，FAE 团队精准评估电气参数与时序匹配，提供无需改版 PCB 的软硬件无缝兼容替代方案，综合降本 20%~45%。'
        },
        {
          title: '软硬件参考设计与评估',
          body: '提供经过验证的底层驱动 Demo、电源树参考拓扑及热阻仿真建议，规避设计阶段隐性缺陷，显著降低重板打样风险与测试成本。'
        },
        {
          title: 'NPI 新产品试产小批量快线',
          body: '打破传统大厂“非大单不接、无样片排期”的壁垒，设立专享样片工程仓，满足 1~500 片样片拆零配料，24 小时内发出，让研发验证永不停摆。'
        },
        {
          title: '生命周期与供货预警 (EOL / PCN)',
          body: '前瞻性监控器件停产公告（EOL）与设计变更通知（PCN），为客户提供关键物料安全库存（Buffer Stock）锁定与长线平滑过渡规划。'
        }
      ],
      outro: '我们不仅提供物料清单，更致力于为工业互联、智能座舱、新能源汽车、医疗电子等高精尖领域量身打造端到端的电子技术解决方案。'
    },
    quality: {
      index: '03',
      label: 'QUALITY & DEDICATED SERVICE',
      title: '品质与服务',
      intro: '视品质如生命，视信誉为基石。以不妥协的实验室品控与极致的响应效率，构筑起采购决策的确定性。',
      highlights: ['三级严苛防伪质检闭环', '出具原厂 COC 检验质保书', '1对1 资深客户经理 + FAE 极速响应'],
      leadStart: '芯存科技始终秉持',
      leadStrong: '“品质第一，客户至上”',
      leadEnd: '的立身原则。假冒、翻新或氧化次品一旦流入产线，将为客户带来难以承受的召回损失与信誉崩塌。为此，我们在深圳与香港两大仓储中心全面导入遵循国际 IDEA-STD-1010-B 标准的专业元器件检测实验室。',
      inspection: {
        title: '三级全景质检拦截流程（Zero Defect Policy）',
        levels: [
          {
            title: 'Level 1 外观微距目检',
            body: '高倍金相显微镜检测激光刻字深度、表面磨打痕迹、引脚氧化、管脚共面性与编带密封完整度。'
          },
          {
            title: 'Level 2 X-Ray 无损探伤',
            body: '穿透式透视内部晶圆尺寸（Die Size）、引线框架键合完整性、气孔率，杜绝空壳件与打磨翻新。'
          },
          {
            title: 'Level 3 电性抽检验证',
            body: '静态功耗测试、二极管压降导通曲线比对及关键引脚阻抗分析，确保物料性能符合原厂规格书标准。'
          }
        ]
      },
      services: {
        title: '极致敏捷的服务交付体系：',
        items: [
          {
            title: '2小时极速 BOM 齐套核价',
            body: '成熟算法匹配深港现货及全球一手渠道，迅速锁定最优批次与报价。'
          },
          {
            title: '恒温恒湿与 ESD 防静电标准',
            body: '全仓 20±3°C / 湿度 30%~60% 动态受控，严格执行 ANSI/ESD S20.20-2021。'
          },
          {
            title: '专属铁三角服务制',
            body: '每位签约客户配置“商务经理 + 采购买手 + 方案FAE”，实现需求即提即办。'
          },
          {
            title: '全程追溯与保险承保',
            body: '出库条码直联原厂批次，支持正品保险承保与长线品质追溯。'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'STRATEGIC DUAL-HUB',
    title: '深港双核心自营枢纽仓 · 贯通亚太现货血脉',
    desc: '深圳保税区物流中心仓与香港神铭仓（香港神铭环球有限公司）数据同步互联，兼备国内增票合规与国际自由港自由转配双重优势。',
    hubs: [
      {
        tone: 'blue',
        badge: '深圳保税区仓',
        overlay: '支持 13% 增值税专票 · 极速清关',
        title: '深圳保税区物流中心仓',
        tag: 'DOMESTIC HUB',
        operator: '运营主体：深圳市芯存科技有限公司 · 专注中国境内高科技智造',
        body: '专为国内大型 EMS 制造企业、工业物联网厂商、汽车电子与医疗装备企业量身打造。依托海关特殊监管区域政策红利，境内出库全程阳光合规，可随时根据生产计划分批出库发运。',
        specs: [
          '大湾区专车 2~4 小时直达车间',
          '全国 300+ 核心城市顺丰空运次日达',
          '恒温 20±3°C / 恒湿防潮 MSL 管理',
          'WMS 智能系统批次防混淆管理'
        ],
        coverage: '主要覆盖：国内 OEM、ODM 及自主研发品牌工厂',
        action: '深圳仓现货排查',
        alt: '深圳保税区物流中心仓'
      },
      {
        tone: 'emerald',
        badge: '香港神铭仓',
        overlay: '美金结算 · 免税自由港中转',
        title: '香港神铭仓',
        tag: 'GLOBAL TRANSIT HUB',
        operator: '运营主体：香港神铭环球有限公司（SHEN MING GLOBAL CO LIMITED）',
        body: '香港神铭仓是芯存科技连接欧美半导体晶圆直发、原厂全球免税流转与跨国供应链协同的桥头堡。紧邻香港国际机场货运区，支持多种国际主流货币清算，免税中转直达全球主要电子制造基地。',
        specs: [
          'USD / HKD / EUR 国际原币种快捷直结',
          '欧美原厂航运直达 · 48H 紧急调配',
          '原厂无菌原包密封 · 严格静电防护',
          'DHL / FedEx 国际航空直发直抵全球'
        ],
        coverage: '主要覆盖：跨国制造集团、出海中资企业及海外采购商',
        action: '香港神铭仓现货排查',
        alt: '香港神铭仓'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: '四步闭环服务流程',
    titleLine2: '从 BOM 到产线的确定性交付',
    desc: '标准化流程配合“商务经理 + 采购买手 + 方案 FAE”铁三角，让每一次询价都有明确的时间刻度与责任归属。',
    steps: [
      {
        title: '需求提交 · BOM 与量产节奏',
        body: '提交 BOM 清单、年用量与目标交期，专属客户经理 15 分钟内响应，确认封装、批次与结算方式。',
        meta: '响应 < 15 MIN'
      },
      {
        title: '双仓比对 · 现货与替代评估',
        body: 'WMS 同步比对深圳保税区仓与香港神铭仓在库批次，FAE 同步评估 Pin-to-Pin 国产替代可行性。',
        meta: '2 HUBS SYNCED'
      },
      {
        title: '报价锁定 · 2 小时齐套核价',
        body: '输出含批次、封装、交期与币种的齐套报价单，同时提供 13% 增值税专票与美金结汇两套方案。',
        meta: 'QUOTE < 2 HRS'
      },
      {
        title: '交付追溯 · 出库与批次留档',
        body: '恒温恒湿仓按 ANSI/ESD S20.20 规范真空打包出库，随货附检验报告与唯一批次追溯码。',
        meta: '100% TRACEABLE'
      }
    ],
    industries: {
      title: '深度服务行业',
      label: 'INDUSTRIES WE SERVE',
      items: [
        '工业互联与自动化',
        '智能座舱与车载电子',
        '新能源汽车三电',
        '医疗电子与仪器',
        '通信与算力设备',
        '储能与光伏逆变',
        '安防监控',
        '消费电子与可穿戴'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: '生机勃勃的芯存人 · 用热情与专业服务客户',
    desc: '拒绝冰冷的空洞口号。在芯存科技，有一群年轻、敏锐、充满生机的工程师、采购买手与物流管家，在每一个忙碌的日夜为客户保驾护航。',
    cards: [
      {
        tag: '硬件方案研讨室',
        title: '资深 FAE 工程师团队',
        body: '针对研发工程师提出的紧缺料与国产化诉求，快速提供引脚兼容、电性相符的替代选型方案，协助排查布线与驱动适配问题。',
        footLeft: '技术深度介入',
        footRight: '快速响应',
        alt: 'FAE 方案与替代选型讨论'
      },
      {
        tag: '全球供应链业务中心',
        title: '敏捷高效的客户经理与买手',
        body: '开放平等的办公环境激发团队无限活力，平均 15 分钟内完成物料意向确认，协同全球供应商网络锁定最具竞争力的优势货源。',
        footLeft: '客户需求第一',
        footRight: '高效敏捷',
        alt: '全球供应链商务中心'
      },
      {
        tag: '深港仓配与分拨团队',
        title: '严谨专注的仓配与质检专员',
        body: '从静电手环佩戴到抽真空除湿包装，每一个动作都严格遵循半导体仓储作业规程，让每一颗芯片在最优良的状态下交付。',
        footLeft: '零失误作业',
        footRight: '品质坚守',
        alt: '深港双仓操作实拍'
      }
    ]
  },
  commitment: {
    quoteLead: '“这些承诺，让芯存科技一步步成长为值得信赖的电子元器件分销商。',
    quoteAccent: '我们的目标清晰而坚定：始终以客户需求为先，努力超越期待，再进一步。”',
    primary: '与我们沟通',
    phoneLabel: '0755-8668-9888 (深港直通客服专线)',
    phone: '0755-8668-9888'
  }
}

const EN: AboutCopy = {
  hero: {
    kicker: 'ABOUT IC STORAGE',
    kickerNative: 'About us',
    titleLead: 'From components to solutions,',
    titleAccent: 'IC Storage delivers on every promise — all the way.',
    subtitle: [
      'Electronic component distribution rooted in Shenzhen, serving China and the Asia-Pacific.',
      'Backed by our Shenzhen bonded-zone logistics hub and the Hong Kong Shen Ming warehouse (Shen Ming Global Co Limited), we combine end-to-end digital quality control, round-the-clock FAE support and real in-stock inventory to help Chinese manufacturing move forward with confidence.'
    ],
    team: {
      tag: 'The people behind IC Storage',
      title: 'More than a supplier — a dependable partner to design engineers',
      body: 'Our team brings together seasoned semiconductor technologists, experienced FAE engineers and international sourcing specialists who work in close coordination to remove supply-chain breaks and accelerate volume ramp-up.',
      alt: 'IC Storage engineering team in discussion'
    },
    logistics: {
      label: 'Shenzhen and Hong Kong hubs in sync',
      title: 'Shenzhen bonded-zone logistics hub · Hong Kong Shen Ming warehouse',
      meta: '50,000+ original in-stock SKUs · USD settlement and 13% VAT invoices',
      alt: 'Modern warehousing across the Shenzhen and Hong Kong hubs'
    },
    lab: {
      label: 'Three-stage industrial inspection',
      title: 'Metallurgical microscopy + X-ray inspection + electrical verification',
      meta: '100% genuine products · factory-lot traceability',
      alt: 'Three-stage quality inspection laboratory'
    },
    metrics: [
      { value: '50,000+', label: 'In-stock SKU categories', tone: 'blue' },
      { value: '2 hours', label: 'Complete BOM quotation turnaround', tone: 'emerald' },
      { value: '100%', label: 'Factory-lot traceability commitment', tone: 'indigo' },
      { value: '3,200+', label: 'Manufacturing and R&D customers', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: 'Three pillars of value · the substance behind professional distribution',
    desc: 'Beyond the traditional boundaries of component trading. Real infrastructure, end-to-end technical enablement and industrial-grade quality inspection form a supply-chain moat that is hard to replicate.',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW & HERITAGE',
      title: 'Company overview',
      intro: 'Rooted in Shenzhen’s hard-tech core and reaching across the Greater Bay Area and Asia-Pacific free-trade hubs, we are a modern component service provider combining asset-heavy inventory strength with digital allocation capability.',
      highlights: [
        'Self-operated dual-hub warehousing in Shenzhen and Hong Kong',
        'Direct channels to leading global wafer fabs and manufacturers',
        'Transparent dual-currency settlement, onshore and offshore'
      ],
      lead: 'IC Storage is headquartered in Shenzhen, China’s electronics manufacturing heartland, and specializes in the distribution of high-performance chips and advanced electronic components. Leveraging core global semiconductor resources and a long-established manufacturer network, we maintain deep in-stock coverage across tens of thousands of products, from MCUs/MPUs, Flash/DRAM/SRAM memory and PMICs to RF modules and automotive-grade power devices.',
      network: {
        title: 'A strategic logistics network powered by two hubs',
        intro: 'To eliminate long cross-border lead times and tariff-compliance friction, IC Storage operates two core hubs:',
        hubs: [
          {
            name: 'Shenzhen bonded-zone logistics hub',
            body: 'Leveraging customs-supervised bonded-zone policy, it serves high-end domestic manufacturing with fast clearance, compliant 13% VAT invoices, 2–4 hour delivery across the Pearl River Delta and next-day delivery to major cities nationwide.'
          },
          {
            name: 'Hong Kong Shen Ming warehouse (Shen Ming Global Co Limited)',
            body: 'Located in a free-trade port and global air-freight gateway, it aggregates overseas factory materials, enables settlement in USD/HKD/EUR, handles global air transit and bonded storage in original packaging, and moves in-stock material anywhere within 48 hours.'
          }
        ]
      },
      closingLead: 'We have evolved from a component trader into an integrated platform spanning authorized distribution, shortage allocation, technical solution enablement and modern warehousing. ',
      closingStrong: 'Genuine products are our lifeline — and the foundation of every customer’s trust.'
    },
    innovation: {
      index: '02',
      label: 'ACCELERATE INNOVATION & DESIGN',
      title: 'Accelerating innovation',
      intro: 'We go beyond transactions and work at the front line of R&D — an ally to design engineers, shortening development cycles and time-to-market.',
      highlights: [
        'Full-time senior FAE solution engineering team',
        'Proven pin-to-pin domestic replacement library',
        'Green channel for NPI low-volume sample builds'
      ],
      lead: 'In hard tech, hardware iteration speed can decide a company’s future. Whether you are a hardware engineer in a start-up, a procurement specialist at a large manufacturing base or an OEM leading the industry, ',
      leadStrong: 'IC Storage can match your pace and accelerate your innovation.',
      features: [
        {
          title: 'Pin-to-pin domestic alternatives',
          body: 'When lead times or costs for US/EU chips become unstable, our FAE team evaluates electrical parameters and timing to deliver software- and hardware-compatible replacements without PCB re-spins, cutting total cost by 20%–45%.'
        },
        {
          title: 'Reference designs and evaluation',
          body: 'Validated driver demos, power-tree reference topologies and thermal-simulation guidance help avoid hidden design flaws and significantly reduce re-spin and test costs.'
        },
        {
          title: 'NPI low-volume production line',
          body: 'Breaking the “no large order, no sample slot” barrier of traditional distributors, our dedicated sample warehouse supports 1–500 piece kitting and ships within 24 hours so validation never stalls.'
        },
        {
          title: 'Lifecycle and supply alerts (EOL / PCN)',
          body: 'We proactively track end-of-life notices and product change notifications, helping customers lock in buffer stock for critical parts and plan a smooth long-term transition.'
        }
      ],
      outro: 'We deliver more than a bill of materials — we build end-to-end electronic solutions for industrial connectivity, smart cockpits, new-energy vehicles, medical electronics and other advanced fields.'
    },
    quality: {
      index: '03',
      label: 'QUALITY & DEDICATED SERVICE',
      title: 'Quality and service',
      intro: 'Quality is our lifeblood and reputation our foundation. Uncompromising laboratory control and extreme response speed make every procurement decision more certain.',
      highlights: [
        'Closed-loop three-stage anti-counterfeit inspection',
        'Factory COC inspection and quality certificates',
        'Dedicated account manager + rapid FAE response'
      ],
      leadStart: 'IC Storage upholds the principle of ',
      leadStrong: '“quality first, customer foremost.”',
      leadEnd: ' Counterfeit, refurbished or oxidized parts reaching a production line can trigger recalls and reputational damage no customer can absorb. That is why both our Shenzhen and Hong Kong warehouses operate professional component-testing laboratories compliant with IDEA-STD-1010-B.',
      inspection: {
        title: 'Three-stage full-spectrum inspection (Zero Defect Policy)',
        levels: [
          {
            title: 'Level 1 — Macro visual inspection',
            body: 'High-magnification metallurgical microscopy checks laser-marking depth, surface grinding marks, lead oxidation, coplanarity and tape-and-reel seal integrity.'
          },
          {
            title: 'Level 2 — X-ray non-destructive inspection',
            body: 'Transmission imaging examines die size, lead-frame bond integrity and void rate to rule out empty packages and re-marked parts.'
          },
          {
            title: 'Level 3 — Electrical sampling verification',
            body: 'Static power tests, diode drop curve comparison and key-pin impedance analysis confirm that performance meets the original datasheet.'
          }
        ]
      },
      services: {
        title: 'An agile service delivery system:',
        items: [
          {
            title: '2-hour complete BOM pricing',
            body: 'Mature matching logic aligns Shenzhen and Hong Kong stock with first-tier global channels to lock the best batch and quote quickly.'
          },
          {
            title: 'Constant temperature, humidity and ESD control',
            body: 'All warehouses are maintained at 20±3°C and 30%–60% RH, following ANSI/ESD S20.20-2021.'
          },
          {
            title: 'Dedicated triangle service model',
            body: 'Every contracted customer gets a commercial manager, a buyer and a solution FAE so requests are handled on the spot.'
          },
          {
            title: 'End-to-end traceability and insurance',
            body: 'Outbound barcodes link directly to factory lots, with genuine-product insurance coverage and long-term quality traceability.'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'STRATEGIC DUAL-HUB',
    title: 'Two self-operated hubs · connecting Asia-Pacific supply',
    desc: 'The Shenzhen bonded-zone logistics hub and the Hong Kong Shen Ming warehouse share synchronized data, combining compliant domestic VAT invoicing with free-port international redistribution.',
    hubs: [
      {
        tone: 'blue',
        badge: 'Shenzhen bonded zone',
        overlay: '13% VAT invoice · expedited customs clearance',
        title: 'Shenzhen bonded-zone logistics hub',
        tag: 'DOMESTIC HUB',
        operator: 'Operating entity: Shenzhen IC Storage Technology Co., Ltd. · Focused on high-tech manufacturing in China',
        body: 'Designed for large domestic EMS manufacturers, industrial IoT companies, automotive electronics and medical-equipment makers. Under customs-supervised zone policy, domestic outbound shipments are fully compliant and can be released in batches according to production plans.',
        specs: [
          '2–4 hour dedicated trucking to factories in the Greater Bay Area',
          'Next-day air delivery to 300+ major cities nationwide',
          '20±3°C constant temperature / MSL-managed humidity control',
          'WMS batch-confusion prevention'
        ],
        coverage: 'Coverage: domestic OEMs, ODMs and own-brand factories',
        action: 'Check Shenzhen stock',
        alt: 'Shenzhen bonded-zone logistics hub'
      },
      {
        tone: 'emerald',
        badge: 'Hong Kong Shen Ming warehouse',
        overlay: 'USD settlement · duty-free free-port transit',
        title: 'Hong Kong Shen Ming warehouse',
        tag: 'GLOBAL TRANSIT HUB',
        operator: 'Operating entity: Shen Ming Global Co Limited',
        body: 'A bridgehead connecting IC Storage with direct wafer shipments from Europe and the US, duty-free global factory circulation and cross-border supply-chain coordination. Adjacent to the Hong Kong International Airport cargo area, it supports settlement in major currencies and duty-free transit to key electronics manufacturing bases worldwide.',
        specs: [
          'Fast settlement in USD / HKD / EUR',
          'Direct air freight from US and EU factories · 48-hour emergency allocation',
          'Original sealed packaging · strict ESD protection',
          'DHL / FedEx international air delivery worldwide'
        ],
        coverage: 'Coverage: multinational manufacturers, Chinese companies going global and overseas buyers',
        action: 'Check Hong Kong stock',
        alt: 'Hong Kong Shen Ming warehouse'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: 'A four-step closed-loop service process',
    titleLine2: 'Certain delivery from BOM to production line',
    desc: 'A standardized workflow and a commercial manager + buyer + solution FAE triangle give every inquiry a clear timeline and owner.',
    steps: [
      {
        title: 'Requirement submission · BOM and volume plan',
        body: 'Submit your BOM, annual volume and target delivery date. A dedicated account manager responds within 15 minutes and confirms package, lot and payment terms.',
        meta: 'RESPONSE < 15 MIN'
      },
      {
        title: 'Dual-hub comparison · stock and alternatives',
        body: 'WMS compares in-stock lots across the Shenzhen bonded-zone and Hong Kong Shen Ming warehouses while FAE evaluates pin-to-pin domestic alternatives.',
        meta: '2 HUBS SYNCED'
      },
      {
        title: 'Quote lock · 2-hour complete pricing',
        body: 'Receive a complete quote with batch, package, lead time and currency, plus two options: 13% VAT invoice or USD settlement.',
        meta: 'QUOTE < 2 HRS'
      },
      {
        title: 'Delivery traceability · outbound and lot records',
        body: 'Packed in a constant-temperature, humidity-controlled warehouse under ANSI/ESD S20.20, shipped with inspection reports and a unique lot traceability code.',
        meta: '100% TRACEABLE'
      }
    ],
    industries: {
      title: 'Industries we serve',
      label: 'INDUSTRIES WE SERVE',
      items: [
        'Industrial IoT & automation',
        'Smart cockpit & automotive electronics',
        'New-energy vehicle powertrain',
        'Medical electronics & instruments',
        'Communications & computing equipment',
        'Energy storage & PV inverters',
        'Security surveillance',
        'Consumer electronics & wearables'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: 'The people of IC Storage · serving customers with energy and expertise',
    desc: 'No cold slogans. At IC Storage, a young, sharp and energetic team of engineers, buyers and logistics specialists supports customers through every busy day and night.',
    cards: [
      {
        tag: 'Hardware solution lab',
        title: 'Senior FAE engineering team',
        body: 'For shortage and localization requests from R&D engineers, they quickly propose pin-compatible, electrically equivalent alternatives and help troubleshoot layout and driver adaptation.',
        footLeft: 'Deep technical involvement',
        footRight: 'Fast response',
        alt: 'FAE engineers discussing alternative selection'
      },
      {
        tag: 'Global supply-chain center',
        title: 'Agile account managers and buyers',
        body: 'An open, equal workplace brings out the team’s energy. Material intent is confirmed within 15 minutes on average, and the global supplier network is mobilized to secure the most competitive sources.',
        footLeft: 'Customer needs first',
        footRight: 'Efficient and agile',
        alt: 'Global supply-chain business center'
      },
      {
        tag: 'Shenzhen–Hong Kong warehouse team',
        title: 'Meticulous warehousing and QC specialists',
        body: 'From ESD wrist straps to vacuum-sealed moisture-proof packaging, every step follows semiconductor warehousing procedures so every chip is delivered in peak condition.',
        footLeft: 'Zero-error operations',
        footRight: 'Uncompromising quality',
        alt: 'Warehouse operations in Shenzhen and Hong Kong'
      }
    ]
  },
  commitment: {
    quoteLead: '“These commitments are how IC Storage has grown, step by step, into a trusted electronic component distributor. ',
    quoteAccent: 'Our goal is clear and firm: always put customer needs first, strive to exceed expectations and go one step further.”',
    primary: 'Talk to our team',
    phoneLabel: '0755-8668-9888 (Shenzhen–Hong Kong service line)',
    phone: '0755-8668-9888'
  }
}

const VI: AboutCopy = {
  hero: {
    kicker: 'ABOUT IC STORAGE',
    kickerNative: 'Về chúng tôi',
    titleLead: 'Từ linh kiện đến giải pháp,',
    titleAccent: 'IC Storage đồng hành trọn vẹn, không phụ mỗi sự tin tưởng.',
    subtitle: [
      'Phân phối linh kiện điện tử tại Thâm Quyến, phục vụ Trung Quốc và châu Á - Thái Bình Dương.',
      'Dựa trên kho trung tâm logistics Khu bảo thuế Thâm Quyến và kho Thần Minh Hồng Kông (Shen Ming Global Co Limited), chúng tôi kết hợp kiểm soát chất lượng số hóa toàn quy trình, hỗ trợ FAE 24/7 và hàng tồn kho thực tế để đồng hành cùng ngành sản xuất Trung Quốc.'
    ],
    team: {
      tag: 'Đội ngũ IC Storage tràn đầy năng lượng',
      title: 'Không chỉ là nhà cung cấp — mà còn là hậu phương vững chắc của kỹ sư R&D',
      body: 'Hội tụ các chuyên gia công nghệ bán dẫn, kỹ sư FAE giàu kinh nghiệm và chuyên gia thu mua quốc tế, phối hợp linh hoạt để xóa bỏ điểm đứt gãy chuỗi cung ứng và đẩy nhanh quá trình sản xuất hàng loạt.',
      alt: 'Đội ngũ kỹ sư IC Storage thảo luận'
    },
    logistics: {
      label: 'Hai kho Thâm Quyến – Hồng Kông phối hợp liền mạch',
      title: 'Kho trung tâm logistics Khu bảo thuế Thâm Quyến · Kho Thần Minh Hồng Kông',
      meta: '50.000+ SKU chính hãng có sẵn · Thanh toán USD và hóa đơn VAT 13%',
      alt: 'Hệ thống kho hiện đại tại Thâm Quyến và Hồng Kông'
    },
    lab: {
      label: 'Tuyến kiểm tra công nghiệp ba cấp',
      title: 'Kiểm tra kim tương + X-Ray không phá hủy + xác minh điện tính',
      meta: '100% hàng chính hãng · Truy xuất nguồn gốc theo lô',
      alt: 'Phòng thí nghiệm kiểm định chất lượng ba cấp'
    },
    metrics: [
      { value: '50.000+', label: 'Nhóm SKU tồn kho', tone: 'blue' },
      { value: '2 giờ', label: 'Báo giá BOM trọn bộ', tone: 'emerald' },
      { value: '100%', label: 'Cam kết truy xuất theo lô', tone: 'indigo' },
      { value: '3.200+', label: 'Khách hàng sản xuất và R&D', tone: 'amber' }
    ]
  },
  pillars: {
    eyebrow: 'CORE CAPABILITIES',
    title: 'Ba trụ cột giá trị cốt lõi · Nền tảng của phân phối chuyên nghiệp',
    desc: 'Vượt qua ranh giới của mô hình mua bán linh kiện truyền thống. Hạ tầng thực tế, năng lực công nghệ xuyên suốt và kiểm định công nghiệp khắt khe tạo nên hào bảo vệ chuỗi cung ứng khó sao chép.',
    overview: {
      index: '01',
      label: 'COMPANY OVERVIEW & HERITAGE',
      title: 'Giới thiệu công ty',
      intro: 'Bám rễ tại trung tâm công nghiệp công nghệ cao Thâm Quyến, vươn tới Đồng bằng lớn Vịnh và các trung tâm thương mại tự do châu Á - Thái Bình Dương, chúng tôi là nhà cung cấp linh kiện hiện đại kết hợp thực lực tồn kho và năng lực điều phối số.',
      highlights: [
        'Tự vận hành hai kho trung tâm Thâm Quyến – Hồng Kông',
        'Kênh trực tiếp từ các nhà máy wafer và hãng sản xuất hàng đầu',
        'Thanh toán hai chiều minh bạch trong và ngoài nước'
      ],
      lead: 'IC Storage đặt trụ sở tại Thâm Quyến, trung tâm công nghiệp điện tử của Trung Quốc, chuyên phân phối chip hiệu năng cao và linh kiện điện tử cao cấp. Dựa trên nguồn lực bán dẫn toàn cầu và mạng lưới kênh nhà máy lâu năm, chúng tôi xây dựng hệ thống tồn kho sâu rộng hàng chục nghìn sản phẩm, từ MCU/MPU, bộ nhớ Flash/DRAM/SRAM, PMIC đến module RF và linh kiện công suất đạt chuẩn ô tô.',
      network: {
        title: 'Mạng lưới logistics chiến lược với hai trung tâm',
        intro: 'Để giải quyết triệt để thời gian vận chuyển xuyên biên giới kéo dài và các vướng mắc thuế quan, IC Storage bố trí và vận hành hai trung tâm cốt lõi:',
        hubs: [
          {
            name: 'Kho trung tâm logistics Khu bảo thuế Thâm Quyến',
            body: 'Tận dụng chính sách khu bảo thuế do hải quan giám sát, phục vụ sản xuất cao cấp trong nước với thông quan nhanh, hóa đơn VAT 13% hợp pháp, giao hàng 2–4 giờ tại Đồng bằng sông Châu Giang và giao ngày hôm sau tới các thành phố lớn.'
          },
          {
            name: 'Kho Thần Minh Hồng Kông (Shen Ming Global Co Limited)',
            body: 'Nằm tại cảng thương mại tự do và trung tâm hàng không toàn cầu, đảm nhận tập kết vật tư từ nhà máy nước ngoài, thanh toán tự do bằng USD/HKD/EUR, trung chuyển hàng không và lưu kho bảo thuế nguyên đóng gói, điều phối hàng có sẵn toàn cầu trong 48 giờ.'
          }
        ]
      },
      closingLead: 'Từ mô hình mua bán linh kiện đơn thuần, chúng tôi đã nâng cấp thành nền tảng tổng hợp gồm phân phối ủy quyền, điều phối vật tư khan hiếm, hỗ trợ giải pháp kỹ thuật và quản lý kho vận hiện đại. ',
      closingStrong: 'Hàng chính hãng là sinh mệnh của chúng tôi và là nền tảng niềm tin của mỗi khách hàng.'
    },
    innovation: {
      index: '02',
      label: 'ACCELERATE INNOVATION & DESIGN',
      title: 'Tăng tốc đổi mới',
      intro: 'Chúng tôi vượt ra khỏi giao dịch mua bán, đi sâu vào giai đoạn R&D — đồng minh của kỹ sư thiết kế, rút ngắn chu kỳ phát triển và đưa sản phẩm ra thị trường.',
      highlights: [
        'Đội ngũ kỹ sư FAE giàu kinh nghiệm toàn thời gian',
        'Thư viện thay thế nội địa Pin-to-Pin đã được kiểm chứng',
        'Kênh ưu tiên linh kiện mẫu cho thử nghiệm NPI'
      ],
      lead: 'Trong cuộc cạnh tranh công nghệ khốc liệt, tốc độ lặp vòng phần cứng quyết định sinh mệnh doanh nghiệp. Dù bạn là kỹ sư phần cứng của nhóm khởi nghiệp, chuyên gia thu mua tại cơ sở sản xuất lớn hay nhà sản xuất đầu cuối dẫn đầu ngành, ',
      leadStrong: 'IC Storage đều có thể đồng hành cùng nhịp độ của bạn và tăng tốc đổi mới.',
      features: [
        {
          title: 'Giải pháp thay thế nội địa Pin-to-Pin',
          body: 'Khi nguồn cung hoặc chi phí chip Âu Mỹ biến động, đội ngũ FAE đánh giá thông số điện và timing để đưa ra phương án thay thế tương thích phần cứng, phần mềm mà không cần sửa PCB, giảm 20%–45% tổng chi phí.'
        },
        {
          title: 'Thiết kế tham chiếu và đánh giá',
          body: 'Cung cấp demo driver đã xác minh, sơ đồ cây nguồn tham chiếu và khuyến nghị mô phỏng nhiệt trở, giúp tránh lỗi thiết kế tiềm ẩn và giảm đáng kể chi phí thử nghiệm, làm lại bo mạch.'
        },
        {
          title: 'Dây chuyền thử nghiệm NPI số lượng nhỏ',
          body: 'Phá vỡ rào cản “không đơn lớn, không xếp lịch mẫu” của nhà phân phối truyền thống, kho mẫu chuyên dụng hỗ trợ chia lẻ 1–500 chiếc, xuất hàng trong 24 giờ để quá trình xác minh không gián đoạn.'
        },
        {
          title: 'Cảnh báo vòng đời và nguồn cung (EOL / PCN)',
          body: 'Chủ động theo dõi thông báo ngừng sản xuất (EOL) và thay đổi thiết kế (PCN), giúp khách hàng khóa tồn kho an toàn cho vật tư quan trọng và lập kế hoạch chuyển đổi dài hạn.'
        }
      ],
      outro: 'Chúng tôi không chỉ cung cấp danh mục vật tư mà còn kiến tạo giải pháp điện tử đầu cuối cho công nghiệp kết nối, buồng lái thông minh, xe năng lượng mới, điện tử y tế và các lĩnh vực tiên tiến khác.'
    },
    quality: {
      index: '03',
      label: 'QUALITY & DEDICATED SERVICE',
      title: 'Chất lượng và dịch vụ',
      intro: 'Chất lượng là sinh mệnh, uy tín là nền tảng. Kiểm soát phòng thí nghiệm không thỏa hiệp và tốc độ phản hồi tối đa tạo nên sự chắc chắn cho mọi quyết định mua hàng.',
      highlights: [
        'Vòng kiểm tra chống hàng giả ba cấp khắt khe',
        'Cấp chứng chỉ kiểm định COC từ nhà máy',
        'Quản lý khách hàng 1-1 + FAE phản hồi nhanh'
      ],
      leadStart: 'IC Storage luôn giữ vững nguyên tắc ',
      leadStrong: '“chất lượng hàng đầu, khách hàng trên hết”.',
      leadEnd: ' Hàng giả, hàng tân trang hoặc linh kiện bị oxy hóa lọt vào dây chuyền có thể gây tổn thất thu hồi và uy tín không thể bù đắp. Vì vậy, cả hai kho Thâm Quyến và Hồng Kông đều vận hành phòng thí nghiệm kiểm định linh kiện chuyên nghiệp theo tiêu chuẩn IDEA-STD-1010-B.',
      inspection: {
        title: 'Quy trình kiểm tra toàn diện ba cấp (Zero Defect Policy)',
        levels: [
          {
            title: 'Level 1 — Kiểm tra ngoại quan phóng đại',
            body: 'Kính hiển vi kim tương độ phóng đại cao kiểm tra độ sâu khắc laser, vết mài bề mặt, oxy hóa chân, độ đồng phẳng và độ kín của cuộn băng dính.'
          },
          {
            title: 'Level 2 — Kiểm tra X-Ray không phá hủy',
            body: 'Hình ảnh xuyên thấu kiểm tra kích thước die, độ toàn vẹn liên kết khung dẫn và tỷ lệ rỗng, loại bỏ vỏ rỗng và hàng mài tân trang.'
          },
          {
            title: 'Level 3 — Xác minh điện tính lấy mẫu',
            body: 'Đo công suất tĩnh, so sánh đường cong sụt áp diode và phân tích trở kháng chân chính để đảm bảo hiệu năng đạt datasheet gốc.'
          }
        ]
      },
      services: {
        title: 'Hệ thống cung ứng dịch vụ linh hoạt:',
        items: [
          {
            title: 'Báo giá BOM trọn bộ trong 2 giờ',
            body: 'Thuật toán khớp nối trưởng thành kết hợp tồn kho Thâm Quyến – Hồng Kông và kênh cấp một toàn cầu để nhanh chóng khóa lô hàng và báo giá tốt nhất.'
          },
          {
            title: 'Kiểm soát nhiệt độ, độ ẩm và ESD',
            body: 'Toàn bộ kho duy trì 20±3°C, độ ẩm 30%–60%, tuân thủ ANSI/ESD S20.20-2021.'
          },
          {
            title: 'Mô hình phục vụ tam giác chuyên trách',
            body: 'Mỗi khách hàng hợp đồng được bố trí quản lý kinh doanh + chuyên viên thu mua + FAE giải pháp, xử lý yêu cầu ngay khi phát sinh.'
          },
          {
            title: 'Truy xuất toàn trình và bảo hiểm',
            body: 'Mã vạch xuất kho liên kết trực tiếp với lô nhà máy, hỗ trợ bảo hiểm hàng chính hãng và truy xuất chất lượng dài hạn.'
          }
        ]
      }
    }
  },
  warehouses: {
    eyebrow: 'STRATEGIC DUAL-HUB',
    title: 'Hai trung tâm tự vận hành kết nối huyết mạch hàng hóa châu Á - Thái Bình Dương',
    desc: 'Kho trung tâm logistics Khu bảo thuế Thâm Quyến và kho Thần Minh Hồng Kông đồng bộ dữ liệu, kết hợp lợi thế hóa đơn VAT nội địa và trung chuyển tự do của cảng tự do.',
    hubs: [
      {
        tone: 'blue',
        badge: 'Kho bảo thuế Thâm Quyến',
        overlay: 'Hóa đơn VAT 13% · Thông quan nhanh',
        title: 'Kho trung tâm logistics Khu bảo thuế Thâm Quyến',
        tag: 'DOMESTIC HUB',
        operator: 'Đơn vị vận hành: Công ty TNHH Công nghệ IC Storage Thâm Quyến · Tập trung sản xuất công nghệ cao trong nước',
        body: 'Thiết kế riêng cho các doanh nghiệp EMS lớn, nhà sản xuất IoT công nghiệp, điện tử ô tô và thiết bị y tế trong nước. Nhờ chính sách khu giám sát đặc biệt của hải quan, xuất kho nội địa hoàn toàn hợp pháp và có thể xuất theo lô theo kế hoạch sản xuất.',
        specs: [
          'Xe chuyên dụng 2–4 giờ tới nhà máy tại Đồng bằng lớn Vịnh',
          'Giao hàng hàng không ngày hôm sau tới 300+ thành phố',
          'Nhiệt độ 20±3°C / kiểm soát độ ẩm theo MSL',
          'Hệ thống WMS chống nhầm lẫn theo lô'
        ],
        coverage: 'Phạm vi: OEM, ODM trong nước và nhà máy thương hiệu riêng',
        action: 'Kiểm tra tồn kho Thâm Quyến',
        alt: 'Kho trung tâm logistics Khu bảo thuế Thâm Quyến'
      },
      {
        tone: 'emerald',
        badge: 'Kho Thần Minh Hồng Kông',
        overlay: 'Thanh toán USD · Trung chuyển miễn thuế',
        title: 'Kho Thần Minh Hồng Kông',
        tag: 'GLOBAL TRANSIT HUB',
        operator: 'Đơn vị vận hành: Shen Ming Global Co Limited',
        body: 'Là đầu cầu kết nối IC Storage với nguồn wafer trực tiếp từ Âu Mỹ, luân chuyển miễn thuế toàn cầu và phối hợp chuỗi cung ứng xuyên biên giới. Nằm sát khu hàng hóa sân bay quốc tế Hồng Kông, kho hỗ trợ thanh toán nhiều loại tiền tệ và trung chuyển miễn thuế tới các trung tâm sản xuất điện tử toàn cầu.',
        specs: [
          'Thanh toán nhanh bằng USD / HKD / EUR',
          'Hàng không trực tiếp từ nhà máy Âu Mỹ · điều phối khẩn 48H',
          'Đóng gói kín nguyên bản · bảo vệ ESD nghiêm ngặt',
          'DHL / FedEx vận chuyển hàng không toàn cầu'
        ],
        coverage: 'Phạm vi: tập đoàn sản xuất đa quốc gia, doanh nghiệp Trung Quốc vươn ra biển và khách mua nước ngoài',
        action: 'Kiểm tra tồn kho Hồng Kông',
        alt: 'Kho Thần Minh Hồng Kông'
      }
    ]
  },
  process: {
    eyebrow: 'SERVICE WORKFLOW',
    titleLine1: 'Quy trình dịch vụ khép kín bốn bước',
    titleLine2: 'Giao hàng chắc chắn từ BOM đến dây chuyền',
    desc: 'Quy trình chuẩn hóa kết hợp mô hình tam giác “quản lý kinh doanh + chuyên viên thu mua + FAE giải pháp” giúp mỗi yêu cầu báo giá có mốc thời gian và người chịu trách nhiệm rõ ràng.',
    steps: [
      {
        title: 'Tiếp nhận yêu cầu · BOM và kế hoạch sản lượng',
        body: 'Gửi danh mục BOM, sản lượng năm và thời hạn giao mong muốn. Quản lý khách hàng phản hồi trong 15 phút, xác nhận đóng gói, lô và phương thức thanh toán.',
        meta: 'PHẢN HỒI < 15 PHÚT'
      },
      {
        title: 'So sánh hai kho · Tồn kho và phương án thay thế',
        body: 'WMS đồng bộ so sánh lô tồn kho tại kho bảo thuế Thâm Quyến và kho Thần Minh Hồng Kông, FAE đánh giá khả thi thay thế Pin-to-Pin nội địa.',
        meta: '2 KHO ĐỒNG BỘ'
      },
      {
        title: 'Khóa báo giá · Báo giá trọn bộ trong 2 giờ',
        body: 'Nhận báo giá đầy đủ gồm lô, đóng gói, thời gian giao và tiền tệ, kèm hai phương án hóa đơn VAT 13% hoặc thanh toán USD.',
        meta: 'BÁO GIÁ < 2 GIỜ'
      },
      {
        title: 'Truy xuất giao hàng · Xuất kho và lưu hồ sơ lô',
        body: 'Đóng gói hút chân không tại kho kiểm soát nhiệt ẩm theo ANSI/ESD S20.20, kèm báo cáo kiểm định và mã truy xuất lô duy nhất.',
        meta: '100% TRUY XUẤT'
      }
    ],
    industries: {
      title: 'Ngành công nghiệp phục vụ',
      label: 'INDUSTRIES WE SERVE',
      items: [
        'IoT công nghiệp & tự động hóa',
        'Buồng lái thông minh & điện tử ô tô',
        'Hệ truyền động xe năng lượng mới',
        'Điện tử y tế & thiết bị đo',
        'Thiết bị truyền thông & tính toán',
        'Lưu trữ năng lượng & inverter PV',
        'Giám sát an ninh',
        'Điện tử tiêu dùng & thiết bị đeo'
      ]
    }
  },
  team: {
    eyebrow: 'TEAM & CULTURE',
    title: 'Con người IC Storage · Phục vụ khách hàng bằng nhiệt huyết và chuyên môn',
    desc: 'Không khẩu hiệu sáo rỗng. Tại IC Storage, đội ngũ kỹ sư, chuyên viên thu mua và quản lý logistics trẻ trung, nhạy bén, tràn đầy năng lượng đồng hành cùng khách hàng mỗi ngày.',
    cards: [
      {
        tag: 'Phòng nghiên cứu giải pháp phần cứng',
        title: 'Đội ngũ kỹ sư FAE giàu kinh nghiệm',
        body: 'Với yêu cầu về linh kiện khan hiếm và nội địa hóa từ kỹ sư R&D, đội ngũ nhanh chóng đề xuất phương án thay thế tương thích chân và thông số điện, hỗ trợ xử lý layout và driver.',
        footLeft: 'Can thiệp kỹ thuật sâu',
        footRight: 'Phản hồi nhanh',
        alt: 'Kỹ sư FAE thảo luận phương án thay thế'
      },
      {
        tag: 'Trung tâm chuỗi cung ứng toàn cầu',
        title: 'Quản lý khách hàng và chuyên viên thu mua linh hoạt',
        body: 'Môi trường làm việc cởi mở, bình đẳng khơi dậy năng lượng đội ngũ. Ý định vật tư được xác nhận trong trung bình 15 phút, phối hợp mạng lưới nhà cung cấp toàn cầu để khóa nguồn hàng cạnh tranh nhất.',
        footLeft: 'Nhu cầu khách hàng là trên hết',
        footRight: 'Hiệu quả và linh hoạt',
        alt: 'Trung tâm kinh doanh chuỗi cung ứng toàn cầu'
      },
      {
        tag: 'Đội ngũ kho vận Thâm Quyến – Hồng Kông',
        title: 'Chuyên viên kho vận và QC tận tâm',
        body: 'Từ đeo vòng tay ESD đến đóng gói hút chân không chống ẩm, mỗi thao tác đều tuân thủ quy trình kho bán dẫn để mỗi chip được giao trong trạng thái tốt nhất.',
        footLeft: 'Vận hành không sai sót',
        footRight: 'Giữ vững chất lượng',
        alt: 'Vận hành kho Thâm Quyến và Hồng Kông'
      }
    ]
  },
  commitment: {
    quoteLead: '“Chính những cam kết này đã giúp IC Storage từng bước trở thành nhà phân phối linh kiện điện tử đáng tin cậy. ',
    quoteAccent: 'Mục tiêu của chúng tôi rõ ràng và kiên định: luôn lấy nhu cầu khách hàng làm đầu, nỗ lực vượt kỳ vọng và tiến thêm một bước.”',
    primary: 'Liên hệ với chúng tôi',
    phoneLabel: '0755-8668-9888 (Đường dây dịch vụ Thâm Quyến – Hồng Kông)',
    phone: '0755-8668-9888'
  }
}

export const ABOUT_COPY: Record<'zh' | 'en' | 'vi', AboutCopy> = { zh: ZH, en: EN, vi: VI }
