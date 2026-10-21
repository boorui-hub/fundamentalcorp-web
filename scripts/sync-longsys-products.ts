process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

async function main() {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })

  console.log('--- Step 1: Querying Series ---')
  const seriesDocs = await payload.find({ collection: 'series', limit: 100 })
  const seriesMap: Record<string, any> = {}
  seriesDocs.docs.forEach((s: any) => {
    seriesMap[s.category] = s.id
  })
  console.log('Series map:', seriesMap)

  console.log('--- Step 2: Querying Image Assets ---')
  const mediaDocs = await payload.find({ collection: 'media', limit: 100 })
  const chipMedia = mediaDocs.docs.find((m: any) => m.filename === 'chip.png') || mediaDocs.docs[0]
  const chipMediaId = chipMedia?.id
  console.log('Using Chip Media ID:', chipMediaId)

  console.log('--- Step 3: Querying Applications ---')
  const appDocs = await payload.find({ collection: 'applications', limit: 100 })
  const autoApp = appDocs.docs.find((a: any) => a.industry === 'automotive')?.id
  const indApp = appDocs.docs.find((a: any) => a.industry === 'industrial')?.id
  const secApp = appDocs.docs.find((a: any) => a.industry === 'security')?.id
  const conApp = appDocs.docs.find((a: any) => a.industry === 'consumer')?.id

  // 1. Update existing overview products
  console.log('--- Step 4: Updating Series Overview Products ---')
  const overviews = [
    {
      slug: 'emmc',
      name: 'FORESEE eMMC 嵌入式存储系列',
      category: 'eMMC',
      modelNumber: 'FORESEE-EMMC-FAMILY',
      tagline: 'JEDEC eMMC 5.1 标准，覆盖车规级 Grade 2/3、工业宽温及消费级全矩阵。',
      description: '江波龙 FORESEE eMMC 拥有中国大陆率先规模化量产经验，采用自研高性能固件算法与高品质 NAND Flash，具备 pSLC 硬件加速与毫秒级断电保护机制。',
      capacity: '4GB ~ 512GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (车载) / -40°C ~ +85°C (工业)',
      package: 'FBGA 153Ball (11.5×13mm / 9×7.5mm)',
      applications: ['automotive', 'industrial', 'security', 'consumer'],
      scenarios: [autoApp, indApp, secApp, conApp].filter(Boolean)
    },
    {
      slug: 'ufs',
      name: 'FORESEE UFS 高性能存储系列',
      category: 'UFS',
      modelNumber: 'FORESEE-UFS-FAMILY',
      tagline: '车规级 UFS 3.1 / 2.1 与高带宽通用 UFS 2.2，驱动智能座舱与边缘 AI。',
      description: '面向高吞吐量与极低时延需求设计，采用 MIPI M-PHY Gear 4 双通道架构与 AEC-Q100 严苛车规验证，持续读取带宽突破 2100MB/s。',
      capacity: '64GB ~ 512GB',
      interface: 'UFS 3.1 / UFS 2.1 (MIPI M-PHY)',
      temperature: '-40°C ~ +105°C (车载) / -25°C ~ +85°C (通用)',
      package: 'FBGA 153Ball (11.5×13×1.2mm)',
      applications: ['automotive', 'consumer', 'industrial'],
      scenarios: [autoApp, indApp, conApp].filter(Boolean)
    },
    {
      slug: 'spi-nand',
      name: 'FORESEE SPI NAND 微存储系列',
      category: 'SPI NAND',
      modelNumber: 'FORESEE-SPINAND-FAMILY',
      tagline: '精简 8 引脚高集成度闪存，集成片上 ECC 与硬件写保护。',
      description: '专为微型物联网网关、智能安防摄像头与工业通讯模块打造，提供标准/双/四通道 SPI 接口与 108MHz 高频传输，全面兼容 1.8V 与 3.3V 供电。',
      capacity: '512Mbit ~ 8Gbit',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +105°C (车规) / -40°C ~ +85°C (工业)',
      package: 'WSON8 (8×6mm / 6×5mm) / BGA24',
      applications: ['industrial', 'security', 'consumer', 'automotive'],
      scenarios: [indApp, secApp, conApp].filter(Boolean)
    }
  ]

  for (const o of overviews) {
    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: o.slug } }
    })
    const data: any = {
      recordType: 'overview',
      name: o.name,
      slug: o.slug,
      category: o.category,
      modelNumber: o.modelNumber,
      series: seriesMap[o.category],
      lifecycle: 'production',
      specificationsConfirmed: true,
      publicationStatus: 'published',
      isSample: false,
      tagline: o.tagline,
      description: o.description,
      capacity: o.capacity,
      interface: o.interface,
      temperature: o.temperature,
      package: o.package,
      applications: o.applications,
      scenarios: o.scenarios,
      image: chipMediaId
    }

    if (existing.totalDocs > 0) {
      await payload.update({
        collection: 'products',
        id: existing.docs[0].id,
        data
      })
      console.log(`Updated overview product: ${o.name} (${o.slug})`)
    } else {
      await payload.create({
        collection: 'products',
        data
      })
      console.log(`Created overview product: ${o.name} (${o.slug})`)
    }
  }

  // 2. Official Longsys Part Numbers & Models
  console.log('--- Step 5: Syncing Real Longsys Part Numbers & Models ---')
  const models = [
    // --- Automotive eMMC Grade 2 (-40°C ~ +105°C) ---
    {
      pn: 'FEMDME004G-A8A39',
      name: 'FORESEE 汽车级 eMMC 5.1 (4GB pSLC Grade 2)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '4GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: 'AEC-Q100 Grade 2 车规级 pSLC 极速存储，适用于 T-Box、仪表盘与严苛车载节点。',
      description: '采用高可靠性 pSLC 擦写模式，擦写寿命提升数十倍。严格符合 AEC-Q100 Grade 2 车载环境测试，工作温度跨越 -40°C 至 +105°C，集成硬件级异常掉电保护。',
      apps: ['automotive', 'industrial'],
      scenarios: [autoApp, indApp]
    },
    {
      pn: 'FEMDME008G-A8A43',
      name: 'FORESEE 汽车级 eMMC 5.1 (8GB pSLC Grade 2)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '8GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: '高性能 pSLC 架构车规芯片，为 ADAS 传感器与网联终端提供零误码存储支撑。',
      description: '专为高安全等级车载电子设计，满足 IATF 16949 体系制造。支持 HS400 接口模式与动态写入加速，内置自主研发低时延坏块预替换算法。',
      apps: ['automotive', 'industrial'],
      scenarios: [autoApp, indApp]
    },
    {
      pn: 'FEMDME016G-A8A43',
      name: 'FORESEE 汽车级 eMMC 5.1 (16GB MLC Grade 2)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '16GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: '16GB 车规级 MLC 闪存，满足行车记录仪、数字仪表与车联网系统长期运行需求。',
      description: '通过严苛的冷热循环与高温老化应力测试，数据保存年限满足车规标准，支持完整固件健康状态自检与寿命预警报告。',
      apps: ['automotive', 'security'],
      scenarios: [autoApp, secApp]
    },
    {
      pn: 'FEMDME032G-A8A58',
      name: 'FORESEE 汽车级 eMMC 5.1 (32GB MLC Grade 2)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '32GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: '车载高通量智能座舱主流配置，AEC-Q100 Grade 2 认证保证全温区平稳读写。',
      description: '提供稳定的顺序读取达 310MB/s、写入 140MB/s 性能，完美适配主流座舱高通/联发科/恩智浦车机主控平台。',
      apps: ['automotive'],
      scenarios: [autoApp]
    },
    {
      pn: 'FEMDME064G-A8A58',
      name: 'FORESEE 汽车级 eMMC 5.1 (64GB MLC Grade 2)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '64GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.8V / 3.3V',
      tagline: '64GB 大容量车规存储标杆，全面覆盖高阶导航、高精地图与驾驶辅助系统。',
      description: '具备出色的高低温电磁兼容性 (EMC) 与抗震动耐冲击能力，支持全容量段 pSLC 分区配置以应对极端密集写入场景。',
      apps: ['automotive'],
      scenarios: [autoApp]
    },

    // --- Automotive eMMC Grade 3 & Industrial Wide-Temp (-40°C ~ +85°C) ---
    {
      pn: 'FEMDMW128G-88A19',
      name: 'FORESEE 汽车级 eMMC 5.1 (128GB Grade 3)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '128GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +85°C (AEC-Q100 Grade 3)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.8V / 3.3V',
      tagline: '128GB 3D NAND 高集成车规芯片，为域控制器与车身娱乐大屏提供海量存储。',
      description: '基于成熟 3D NAND 堆叠工艺与低功耗控制架构，通过 AEC-Q100 Grade 3 验证，提供卓越的数据完整性与长期使用寿命。',
      apps: ['automotive', 'consumer'],
      scenarios: [autoApp, conApp]
    },
    {
      pn: 'FEMDRW032G-88A19',
      name: 'FORESEE 工业宽温级 eMMC 5.1 (32GB)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '32GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +85°C (工业宽温级)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: '-40°C 至 +85°C 工业全天候连续运行，专为工业边缘网关、PLC 与电力终端研发。',
      description: '具备出色的热稳定性与掉电保护特性，在电网波动与极寒极热环境下保障系统不宕机、数据不丢失。',
      apps: ['industrial', 'security'],
      scenarios: [indApp, secApp]
    },
    {
      pn: 'FEMDRW064G-88A19',
      name: 'FORESEE 工业宽温级 eMMC 5.1 (64GB)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '64GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +85°C (工业宽温级)',
      package: 'FBGA153 (11.5×13×1.0mm)',
      voltage: '1.8V / 3.3V',
      tagline: '工控与智能电网核心存储，支持密集数据流记录与固件在线安全升级。',
      description: '高耐久度闪存配置，支持 Smart Report 健康度监测与擦写均衡技术，有效避免工业现场坏块扩散。',
      apps: ['industrial', 'security'],
      scenarios: [indApp, secApp]
    },
    {
      pn: 'FEMDRW128G-88A19',
      name: 'FORESEE 工业宽温级 eMMC 5.1 (128GB)',
      category: 'eMMC',
      seriesSlug: 'emmc',
      capacity: '128GB',
      interface: 'eMMC 5.1 (HS400)',
      temperature: '-40°C ~ +85°C (工业宽温级)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.8V / 3.3V',
      tagline: '128GB 工业宽温旗舰，支撑工控机视觉检测、智慧交通与重工业自动化。',
      description: '提供企业级数据容错算法与持续读写带宽，支持宽压工作与抗硫化防护涂层。',
      apps: ['industrial'],
      scenarios: [indApp]
    },

    // --- Automotive UFS 2.1 & 3.1 (-40°C ~ +105°C) ---
    {
      pn: 'FEUDME064G-B8A19',
      name: 'FORESEE 汽车级 UFS 2.1 (64GB)',
      category: 'UFS',
      seriesSlug: 'ufs',
      capacity: '64GB',
      interface: 'UFS 2.1 Gear3 2L',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.8V / 3.3V',
      tagline: 'MIPI M-PHY Gear3 双通道车规闪存，高带宽低延迟保障中控仪表实时渲染。',
      description: '相比传统 eMMC 吞吐率提升 3 倍以上，具备车规级硬件 ECC 与命令队列 (Command Queue) 技术，杜绝车载多任务卡顿。',
      apps: ['automotive'],
      scenarios: [autoApp]
    },
    {
      pn: 'FEUDME128G-C8H09',
      name: 'FORESEE 汽车级 UFS 3.1 (128GB)',
      category: 'UFS',
      seriesSlug: 'ufs',
      capacity: '128GB',
      interface: 'UFS 3.1 Gear4 2L',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.2V / 2.5V',
      tagline: '次世代高通量车规闪存标杆，写入加速 WriteBooster 与主机性能增强器 HPB。',
      description: '符合 JEDEC JESD220E 规范与 AEC-Q100 Grade 2。读写带宽高达 1950MB/s，深度赋能智能驾驶辅助感知与多模态座舱大模型。',
      apps: ['automotive'],
      scenarios: [autoApp]
    },
    {
      pn: 'FEUDME256G-C8H09',
      name: 'FORESEE 汽车级 UFS 3.1 (256GB)',
      category: 'UFS',
      seriesSlug: 'ufs',
      capacity: '256GB',
      interface: 'UFS 3.1 Gear4 2L',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'FBGA153 (11.5×13×1.2mm)',
      voltage: '1.2V / 2.5V',
      tagline: '256GB 超大容量车规旗舰，为高阶中央计算架构与中央网关提供极致响应速度。',
      description: '支持低功耗深度睡眠模式与毫秒级唤醒，结合自研固件多线程并发处理机制，大幅缩短汽车冷启动与地图加载时间。',
      apps: ['automotive'],
      scenarios: [autoApp]
    },

    // --- SPI SLC NAND Flash ---
    {
      pn: 'F35SQA512M-WWT',
      name: 'FORESEE 工业级 SPI NAND Flash (512Mbit)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '512Mbit (64MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +85°C (工业级)',
      package: 'WSON8 (8×6mm)',
      voltage: '2.7V ~ 3.6V',
      tagline: '高可靠 SLC 闪存颗粒，微型 8 引脚封装替代传统并行 NAND。',
      description: '采用高耐久度 SLC NAND 介质，内置片上 ECC 纠错引擎与硬件保护引脚，支持高速 108MHz 4-bit 连续时钟读取。',
      apps: ['industrial', 'security'],
      scenarios: [indApp, secApp]
    },
    {
      pn: 'F35SQA001G-WWT',
      name: 'FORESEE 工业级 SPI NAND Flash (1Gbit 3.3V)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '1Gbit (128MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +85°C (工业级)',
      package: 'WSON8 (8×6mm)',
      voltage: '2.7V ~ 3.6V',
      tagline: '主流物联网通信网关标准配置，广泛应用于 Wi-Fi 6 路由器、PON 与工业 PLC。',
      description: '提供 1Gbit 存储密度与极简硬件引脚设计，大幅简化 PCB 布线难度与布板面积，完全兼容主流嵌入式操作系统启动。',
      apps: ['industrial', 'consumer', 'security'],
      scenarios: [indApp, conApp, secApp]
    },
    {
      pn: 'F35UQA001G-W2R',
      name: 'FORESEE 汽车级 SPI NAND Flash (1Gbit Grade 2)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '1Gbit (128MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'WSON8 (8×6mm)',
      voltage: '1.7V ~ 1.95V',
      tagline: '1.8V 低功耗车规级 SLC 微存储，通过 AEC-Q100 Grade 2 严苛温度测试。',
      description: '满足汽车智能化控制器微型化、低功耗、高可靠启动需求，支持安全启动代码常驻与抗强电磁干扰防护。',
      apps: ['automotive', 'industrial'],
      scenarios: [autoApp, indApp]
    },
    {
      pn: 'F35SQA002G-WWT',
      name: 'FORESEE 工业级 SPI NAND Flash (2Gbit 3.3V)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '2Gbit (256MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +85°C (工业级)',
      package: 'WSON8 (8×6mm)',
      voltage: '2.7V ~ 3.6V',
      tagline: '2Gbit 紧凑型 SLC 闪存，满足智能 IPC 安防摄像头多算法固件部署。',
      description: '支持双倍数据速率，具备 10 万次擦写寿命与超过 10 年数据保存期，内置坏块管理与状态监测指令。',
      apps: ['security', 'industrial'],
      scenarios: [secApp, indApp]
    },
    {
      pn: 'F35SQB004G-WWT',
      name: 'FORESEE 工业级 SPI NAND Flash (4Gbit 3.3V)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '4Gbit (512MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +85°C (工业级)',
      package: 'WSON8 (8×6mm)',
      voltage: '2.7V ~ 3.6V',
      tagline: '4Gbit 超高集成度单芯片 WSON8 封装，释放边缘算力设备主板空间。',
      description: '在单颗 8x6mm 封装内实现 512MB 海量系统代码与模型存储，无需外部内存芯片即可流畅完成系统热启动。',
      apps: ['industrial', 'security', 'consumer'],
      scenarios: [indApp, secApp, conApp]
    },
    {
      pn: 'F35UQB004G-W2R',
      name: 'FORESEE 汽车级 SPI NAND Flash (4Gbit Grade 2)',
      category: 'SPI NAND',
      seriesSlug: 'spi-nand',
      capacity: '4Gbit (512MB)',
      interface: 'Quad SPI (108MHz)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      package: 'WSON8 (8×6mm)',
      voltage: '1.7V ~ 1.95V',
      tagline: '车规级最高密度 SPI 闪存，赋能车载激光雷达与高精度惯导传感器。',
      description: '1.8V 极低能耗工作，全面符合 AEC-Q100 车载认证规范，保障智能底盘与激光雷达主控实时参数持久保存。',
      apps: ['automotive', 'industrial'],
      scenarios: [autoApp, indApp]
    }
  ]

  const createdProductIds: Record<string, number> = {}

  for (const m of models) {
    const slug = m.pn.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: slug } }
    })

    const payloadData: any = {
      recordType: 'model',
      name: m.name,
      slug,
      category: m.category,
      modelNumber: m.pn,
      series: seriesMap[m.category],
      lifecycle: 'production',
      specificationsConfirmed: true,
      publicationStatus: 'published',
      isSample: false,
      tagline: m.tagline,
      description: m.description,
      capacity: m.capacity,
      interface: m.interface,
      temperature: m.temperature,
      package: m.package,
      applications: m.apps,
      scenarios: m.scenarios.filter(Boolean),
      image: chipMediaId
    }

    if (existing.totalDocs > 0) {
      const updated = await payload.update({
        collection: 'products',
        id: existing.docs[0].id,
        data: payloadData
      })
      createdProductIds[m.pn] = updated.id as number
      console.log(`Updated model: ${m.pn} (id=${updated.id})`)
    } else {
      const created = await payload.create({
        collection: 'products',
        data: payloadData
      })
      createdProductIds[m.pn] = created.id as number
      console.log(`Created model: ${m.pn} (id=${created.id})`)
    }
  }

  // 3. Technical Specifications & Datasheets (规格书) in Documents Collection
  console.log('--- Step 6: Syncing Technical Datasheets (规格书) ---')
  const datasheets = [
    {
      title: 'FORESEE 汽车级 eMMC 5.1 (AEC-Q100 Grade 2) 完整技术规格书',
      version: 'Rev 2.1',
      releasedAt: '2026-03-15T00:00:00.000Z',
      distribution: 'request',
      publicationStatus: 'published',
      summary: '包含 FEMDME004G ~ FEMDME064G 系列 AEC-Q100 Grade 2 (-40°C~105°C) 汽车级 eMMC 5.1 的完整引脚定义 (Pinout)、AC/DC 电气参数、时序图、pSLC 加速模式与硬件掉电保护固件规范。',
      changeLog: '更新 AEC-Q100 Grade 2 温度循环应力测试数据及 HS400 阻抗匹配推荐值。',
      modelKeys: ['FEMDME004G-A8A39', 'FEMDME008G-A8A43', 'FEMDME016G-A8A43', 'FEMDME032G-A8A58', 'FEMDME064G-A8A58']
    },
    {
      title: 'FORESEE 工业宽温级 eMMC 5.1 选型与产品手册 (Product Brief)',
      version: 'Rev 1.8',
      releasedAt: '2026-02-10T00:00:00.000Z',
      distribution: 'public',
      publicationStatus: 'published',
      summary: '涵盖 FEMDRW016G ~ FEMDRW128G 工业宽温级 (-40°C~85°C) 快速选型单页，提供各容量颗粒性能对照、封装尺寸图、读写速度及订购信息。',
      changeLog: '增加 128GB 大容量型号参数与 MTBF 可靠性预测指标。',
      modelKeys: ['FEMDRW032G-88A19', 'FEMDRW064G-88A19', 'FEMDRW128G-88A19']
    },
    {
      title: 'FORESEE 工业宽温级 eMMC 5.1 完整电气与设计规范书',
      version: 'Rev 2.0',
      releasedAt: '2026-02-28T00:00:00.000Z',
      distribution: 'request',
      publicationStatus: 'published',
      summary: '面向工业嵌入式硬件工程师的完整数据手册，详述 JEDEC JESD84-B51 协议实现、Smart Health Report、产线贴片温度曲线及焊盘设计建议。',
      changeLog: '新增宽温工况下连续写入功耗模型与抗振动加固指导。',
      modelKeys: ['FEMDRW032G-88A19', 'FEMDRW064G-88A19', 'FEMDRW128G-88A19', 'FEMDMW128G-88A19']
    },
    {
      title: 'FORESEE 车载 UFS 3.1 极速存储技术规格书 (AEC-Q100 Grade 2)',
      version: 'Rev 2.2',
      releasedAt: '2026-03-20T00:00:00.000Z',
      distribution: 'request',
      publicationStatus: 'published',
      summary: 'FEUDME128G-C8H09 及 FEUDME256G-C8H09 车载 UFS 3.1 规格书。详述 MIPI M-PHY Gear 4 双通道物理层电气特性、WriteBooster 性能加速与低功耗深度睡眠参数。',
      changeLog: '加入与高通骁龙 8295 及英伟达 Orin 芯片平台的眼图测试报告与走线要求。',
      modelKeys: ['FEUDME064G-B8A19', 'FEUDME128G-C8H09', 'FEUDME256G-C8H09']
    },
    {
      title: 'FORESEE 车载与高性能 UFS 系列选型手册 (Product Brief)',
      version: 'Rev 1.5',
      releasedAt: '2026-01-18T00:00:00.000Z',
      distribution: 'public',
      publicationStatus: 'published',
      summary: '包含车载 UFS 2.1 / 3.1 核心架构概览、容量矩阵与极限读写带宽指标对比单页。',
      changeLog: '初始版本发布，集成 UFS 2.1 与 3.1 全系列参数。',
      modelKeys: ['FEUDME064G-B8A19', 'FEUDME128G-C8H09', 'FEUDME256G-C8H09']
    },
    {
      title: 'FORESEE 工业级 SPI NAND Flash 产品选型手册 (Product Brief)',
      version: 'Rev 1.6',
      releasedAt: '2026-02-15T00:00:00.000Z',
      distribution: 'public',
      publicationStatus: 'published',
      summary: '512Mbit 至 4Gbit 工业级 SPI SLC NAND Flash 快速选型指南，列出 3.3V 与 1.8V 电压配置及 WSON8 8x6mm / 6x5mm 封装。',
      changeLog: '新增 4Gbit 单芯片大容量型号及 Quad SPI 108MHz 时钟配置。',
      modelKeys: ['F35SQA512M-WWT', 'F35SQA001G-WWT', 'F35SQA002G-WWT', 'F35SQB004G-WWT'],
      pdfFile: 'foresee-spi-nand-flash-product-brief.pdf'
    },
    {
      title: 'FORESEE 工业与车规级 SPI NAND Flash 完整电气时序规格书',
      version: 'Rev 2.0',
      releasedAt: '2026-03-01T00:00:00.000Z',
      distribution: 'request',
      publicationStatus: 'published',
      summary: '包含 F35SQA / F35UQA 系列指令集 (Standard / Dual / Quad SPI)、内置片上 ECC 纠错时序、坏块标记协议及 -40°C~105°C 车规 Grade 2 极端环境电气参数。',
      changeLog: '加入 F35UQA001G-W2R / F35UQB004G-W2R 车规级 Grade 2 验证数据。',
      modelKeys: ['F35SQA001G-WWT', 'F35UQA001G-W2R', 'F35SQB004G-WWT', 'F35UQB004G-W2R'],
      pdfFile: 'foresee-spi-nand-flash-full-datasheet.pdf'
    }
  ]

  // Add pdfFile to earlier entries
  datasheets[0].pdfFile = 'foresee-automotive-emmc-grade2-datasheet.pdf'
  datasheets[1].pdfFile = 'foresee-industrial-emmc-5-1-product-brief.pdf'
  datasheets[2].pdfFile = 'foresee-industrial-emmc-5-1-full-datasheet.pdf'
  datasheets[3].pdfFile = 'foresee-automotive-ufs-3-1-full-datasheet.pdf'
  datasheets[4].pdfFile = 'foresee-automotive-ufs-3-1-product-brief.pdf'

  const fs = await import('node:fs')
  const path = await import('node:path')
  const pdfBaseDir = 'd:/app/IC/public/downloads'

  for (const ds of datasheets) {
    const matchedProductIds = ds.modelKeys
      .map(k => createdProductIds[k])
      .filter(Boolean)

    const existingDoc = await payload.find({
      collection: 'documents',
      where: { title: { equals: ds.title } }
    })

    const docData: any = {
      title: ds.title,
      version: ds.version,
      releasedAt: ds.releasedAt,
      distribution: ds.distribution,
      publicationStatus: ds.publicationStatus,
      summary: ds.summary,
      changeLog: ds.changeLog,
      products: matchedProductIds
    }

    const filePath = path.join(pdfBaseDir, ds.pdfFile)
    const fileBuffer = fs.readFileSync(filePath)
    const filePayload = {
      data: fileBuffer,
      name: ds.pdfFile,
      mimetype: 'application/pdf',
      size: fileBuffer.length
    }

    if (existingDoc.totalDocs > 0) {
      await payload.update({
        collection: 'documents',
        id: existingDoc.docs[0].id,
        data: docData
      })
      console.log(`Updated datasheet: ${ds.title}`)
    } else {
      await payload.create({
        collection: 'documents',
        data: docData,
        file: filePayload
      })
      console.log(`Created datasheet: ${ds.title}`)
    }
  }

  console.log('--- All Longsys specifications and datasheets synchronized successfully! ---')
  await payload.destroy()
}

main().catch(err => {
  console.error('Sync failed:', err)
  process.exit(1)
})
