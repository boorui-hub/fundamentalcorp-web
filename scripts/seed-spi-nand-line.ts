process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

/* 上架 SPI NAND 这条产品线：库里 11 个 F35 料号一直是草稿，官网看不到整条线。
   参数只取两份官方 PDF 的 SPI NAND 章节：
   - datasheets/BP_FORESEE_Embedded-Storage-Product-Catalogue_20230423（密度/电压/SLC/温度/总线/封装/尺寸）
   - datasheets/FORESEEIndustrialStorageProductSelectorGuide_2022Q1（Speed 与 Status 列）
   只发布 2022 选型指南标注 Production 的 4 个料号；标 Sample 的 512Mb 与 2Gb 1.8V、
   以及任何文档里查不到的 F35SQB*、*WWR 料号继续留草稿，不猜参数。
   可重复执行：按 slug / modelNumber upsert。 */

type Locale = 'zh' | 'en'

const SERIES_SLUG = 'spi-nand'

const SERIES_COPY: Record<Locale, {
  name: string; summary: string; description: string; note: string;
  advantages: string[];
  features: Array<{title: string; description: string; highlight?: boolean}>;
  applications: Array<{label: string; icon: string}>;
}> = {
  zh: {
    name: 'SPI NAND Flash',
    summary: '内置 ECC 的串行 SLC NAND，WSON8 最小 6×5 mm，为 xPON、路由器与 IPC 压缩板面积与整机成本。',
    description: 'FORESEE SPI NAND Flash 片内集成 SPI 控制器与 ECC 校验，支持 Standard / Dual / Quad SPI（x1/x2/x4），提供 1.8V 与 3.3V 两种供电。封装为 WSON8，最小设计尺寸 6×5 mm，比常规并行口 NAND TSOP 封装（20×12 mm）小约 80%，也小于同类主流的 8×6 mm WSON；6×5 mm 版本与主流 NOR Flash 在形态与引脚标准上兼容，终端客户可以从 NOR 直接切换到 NAND。芯片另带不可擦除的 OTP 区，配合唯一 ID 可做软件加密，可用空间最大 16K 字节。',
    note: '*参数取自江波龙《嵌入式存储产品目录》(2023-04-23) 与《工业级存储选型指南》(2022 Q1) 的 SPI NAND 章节；供货状态与更新密度请以 FAE 确认为准。耐久与数据保存的测试条件为配合相应 ECC。',
    advantages: [
      '率先以 512Mb 降低整机成本：作为中国大陆首款 512Mb SPI NAND Flash，采用优化晶圆设计，在帮助客户降低整机系统成本的同时提升产品竞争力。',
      '极致紧凑的 WSON 封装：512Mb 产品支持 8 引脚 WSON，最小设计尺寸 6×5 mm，比常规并行口 NAND TSOP 封装（20×12 mm）小 80%，也小于同类主流 WSON（8×6 mm），可减少 PCB 层数与板面积；6×5 mm 版本与主流 NOR Flash 形态与引脚标准兼容，便于从 NOR 切换到 NAND。',
      '一次性可编程（OTP）：OTP 区数据不可擦除，借助芯片唯一 ID 可实现软件加密，16K 字节的空间为安全存储留出更多余量。',
    ],
    features: [
      {title: '内置 ECC 校验', description: '片内 ECC 支持，提升数据传输效率并保证数据可靠性。'},
      {title: '2K 字节缓存与唯一 ID', description: '内置 2K byte cache，并提供 Unique ID 功能。'},
      {title: '集成 SPI 控制器', description: '片内集成 SPI 控制器，支持 Standard / Dual / Quad SPI 总线模式。'},
      {title: 'WSON 小封装', description: 'WSON8 封装满足小尺寸设计需求，最小 6×5 mm。'},
    ],
    applications: [
      {label: 'xPON', icon: 'box'}, {label: '路由器', icon: 'chip'}, {label: 'AI 音箱', icon: 'earphone'},
      {label: 'IPC 摄像头', icon: 'ipc'}, {label: 'MiFi', icon: 'chip'}, {label: 'CPE', icon: 'chip'},
      {label: '可视门铃', icon: 'ipc'}, {label: 'TV', icon: 'tv'}, {label: '机顶盒', icon: 'tv'},
    ],
  },
  en: {
    name: 'SPI NAND Flash',
    summary: 'Serial SLC NAND with on-die ECC in WSON8 down to 6×5 mm, cutting board area and system cost for xPON, routers and IPCs.',
    description: 'FORESEE SPI NAND Flash integrates the SPI controller and internal ECC on-die, supports Standard / Dual / Quad SPI (x1/x2/x4) and comes in 1.8V and 3.3V supply options. The WSON8 package goes down to a 6mm×5mm design size — about 80% smaller than a conventional parallel NAND TSOP (20mm×12mm) and smaller than the mainstream 8mm×6mm WSON of comparable products. The 6×5 mm option matches mainstream NOR Flash form factor and pin standards, so end customers can move from NOR to NAND directly. A non-erasable OTP area with a unique chip ID enables software encryption, with up to 16K bytes available.',
    note: '*Parameters taken from the Longsys Embedded Storage Product Catalogue (2023-04-23) and Industrial Storage Selection Guide (2022 Q1), SPI NAND sections; availability and updated densities are subject to FAE confirmation. Endurance and data retention test conditions use the relevant ECC.',
    advantages: [
      'First 512Mb SPI NAND Flash in mainland China: an optimized wafer design reduces complete-machine system costs while improving product competitiveness.',
      'Extremely compact WSON package: the 512Mb product supports an 8-pin WSON with a minimum design size of 6mm×5mm — 80% smaller than the conventional parallel NAND TSOP (20mm×12mm) and smaller than the mainstream 8mm×6mm WSON. Fewer PCB layers and a smaller board follow, and the 6mm×5mm option is pin- and form-factor-compatible with mainstream NOR Flash for a direct NOR-to-NAND conversion.',
      'One Time Programmable (OTP): a non-erasable OTP area plus a unique chip ID allows software encryption, and the larger 16K byte area leaves more room for securely storing information.',
    ],
    features: [
      {title: 'Internal ECC support', description: 'On-die ECC improves data transmission efficiency and reliability.'},
      {title: '2K byte cache and Unique ID', description: 'A 2K byte cache is integrated together with a unique ID function.'},
      {title: 'Integrated SPI controller', description: 'On-chip SPI controller supporting Standard / Dual / Quad SPI bus modes.'},
      {title: 'WSON small package', description: 'WSON8 package for compact designs, down to 6mm×5mm.'},
    ],
    applications: [
      {label: 'xPON', icon: 'box'}, {label: 'Router', icon: 'chip'}, {label: 'AI speaker', icon: 'earphone'},
      {label: 'IPC', icon: 'ipc'}, {label: 'MiFi', icon: 'chip'}, {label: 'CPE', icon: 'chip'},
      {label: 'Visual doorbell', icon: 'ipc'}, {label: 'TV', icon: 'tv'}, {label: 'STB', icon: 'tv'},
    ],
  },
}

const TABLE_COLUMNS = [
  {label: 'PN', source: 'modelNumber'},
  {label: 'Density', source: 'capacity'},
  {label: 'NAND Flash', source: 'nandFlash'},
  {label: 'Voltage', source: 'voltage'},
  {label: 'Bus / Interface', source: 'interface'},
  {label: 'Speed (max)', source: 'dataRate'},
  {label: 'Operating Temp (Tc)', source: 'temperature'},
  {label: 'Package', source: 'package'},
  {label: 'Size', source: 'dimensions'},
] as const

/* 4 条只取文档里成行的数据：目录给密度/电压/SLC/温度/总线/封装/尺寸，2022 指南给 Speed 与 Status。 */
const MODELS: Array<{
  pn: string; density: string; voltage: string; speed: string;
  copy: Record<Locale, {name: string; tagline: string; description: string}>;
}> = [
  {
    pn: 'F35SQA001G-WWT', density: '1Gbit', voltage: '3.3V', speed: '104MHz',
    copy: {
      zh: {name: 'F35SQA001G-WWT', tagline: '1Gbit 串行 SLC NAND，3.3V 供电，WSON8 8×6×0.8 mm。', description: '支持 Standard / Dual / Quad SPI（x1/x2/x4）与片内 ECC，工作温度 -40°C ~ +85°C（Tc），Tray 包装。2022 年工业级存储选型指南标注为量产。'},
      en: {name: 'F35SQA001G-WWT', tagline: '1Gbit serial SLC NAND, 3.3V supply, WSON8 8×6×0.8 mm.', description: 'Standard / Dual / Quad SPI (x1/x2/x4) with internal ECC, -40°C to +85°C (Tc), tray packing. Listed as Production in the 2022 industrial storage selection guide.'},
    },
  },
  {
    pn: 'F35UQA001G-WWT', density: '1Gbit', voltage: '1.8V', speed: '108MHz',
    copy: {
      zh: {name: 'F35UQA001G-WWT', tagline: '1Gbit 串行 SLC NAND，1.8V 供电，WSON8 8×6×0.8 mm。', description: '支持 Standard / Dual / Quad SPI（x1/x2/x4）与片内 ECC，工作温度 -40°C ~ +85°C（Tc），Tray 包装。2022 年工业级存储选型指南标注为量产。'},
      en: {name: 'F35UQA001G-WWT', tagline: '1Gbit serial SLC NAND, 1.8V supply, WSON8 8×6×0.8 mm.', description: 'Standard / Dual / Quad SPI (x1/x2/x4) with internal ECC, -40°C to +85°C (Tc), tray packing. Listed as Production in the 2022 industrial storage selection guide.'},
    },
  },
  {
    pn: 'F35SQA002G-WWT', density: '2Gbit', voltage: '3.3V', speed: '104MHz',
    copy: {
      zh: {name: 'F35SQA002G-WWT', tagline: '2Gbit 串行 SLC NAND，3.3V 供电，WSON8 8×6×0.8 mm。', description: '支持 Standard / Dual / Quad SPI（x1/x2/x4）与片内 ECC，工作温度 -40°C ~ +85°C（Tc），Tray 包装。2022 年工业级存储选型指南标注为量产。'},
      en: {name: 'F35SQA002G-WWT', tagline: '2Gbit serial SLC NAND, 3.3V supply, WSON8 8×6×0.8 mm.', description: 'Standard / Dual / Quad SPI (x1/x2/x4) with internal ECC, -40°C to +85°C (Tc), tray packing. Listed as Production in the 2022 industrial storage selection guide.'},
    },
  },
  {
    pn: 'FS35ND04G-S2Y2QWFI000', density: '4Gbit', voltage: '3.3V', speed: '108MHz',
    copy: {
      zh: {name: 'FS35ND04G-S2Y2QWFI000', tagline: '4Gbit 串行 SLC NAND，3.3V 供电，WSON8 8×6×0.8 mm。', description: '支持 Standard / Dual / Quad SPI（x1/x2/x4）与片内 ECC，工作温度 -40°C ~ +85°C（Tc），Tray 包装。2022 年工业级存储选型指南标注为量产。'},
      en: {name: 'FS35ND04G-S2Y2QWFI000', tagline: '4Gbit serial SLC NAND, 3.3V supply, WSON8 8×6×0.8 mm.', description: 'Standard / Dual / Quad SPI (x1/x2/x4) with internal ECC, -40°C to +85°C (Tc), tray packing. Listed as Production in the 2022 industrial storage selection guide.'},
    },
  },
]

const slugOf = (pn: string) => pn.toLowerCase()

async function main() {
  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const seriesData = (locale: Locale) => {
    const c = SERIES_COPY[locale]
    return {
      name: c.name, summary: c.summary, description: c.description, note: c.note,
      specRowsHeading: 'SPI NAND Flash Line-up',
      advantages: c.advantages.map((text) => ({text})),
      features: c.features,
      applications: c.applications,
      platforms: [],
    }
  }

  const existing = await payload.find({collection: 'series', where: {slug: {equals: SERIES_SLUG}}, limit: 1})
  let seriesId: number
  if (existing.totalDocs) {
    seriesId = existing.docs[0].id
    console.log(`系列已存在 id=${seriesId}，执行更新`)
  } else {
    const created = await payload.create({
      collection: 'series',
      locale: 'en',
      data: {slug: SERIES_SLUG, category: 'SPI NAND', sortOrder: 60, publicationStatus: 'published', ...seriesData('en')},
    })
    seriesId = created.id
    console.log(`新建系列 id=${seriesId}`)
  }

  /* 优势/特性/应用场景/兼容平台的子字段是本地化的（series_*_locales），
     但行本身跨语言共用：更新时必须带上已有行 id，否则 Payload 按新行校验，
     本地化子字段读不到值就报「必填」。 */
  const withRowIds = <T extends {id?: string}>(rows: T[] | null | undefined, values: Array<Record<string, unknown>>) =>
    values.map((value, index) => ({...(rows?.[index]?.id ? {id: rows[index].id} : {}), ...value}))

  for (const locale of ['en', 'zh'] as Locale[]) {
    const current = await payload.findByID({collection: 'series', id: seriesId, locale, depth: 1})
    const c = SERIES_COPY[locale]
    await payload.update({
      collection: 'series', id: seriesId, locale,
      data: {
        name: c.name, summary: c.summary, description: c.description, note: c.note,
        specRowsHeading: 'SPI NAND Flash Line-up',
        advantages: withRowIds(current.advantages, c.advantages.map((text) => ({text}))),
        features: withRowIds(current.features, c.features),
        applications: withRowIds(current.applications, c.applications),
        // 列名与其他系列一样保持英文（参数表表头不翻译），但 label 也是本地化子字段。
        tableColumns: withRowIds(current.tableColumns, TABLE_COLUMNS.map(({label, source}) => ({label, source}))),
      },
    })
    console.log(`系列文案已写入 ${locale}`)
  }

  let published = 0
  const publishedIds: number[] = []
  for (const [index, model] of MODELS.entries()) {
    const shared = {
      recordType: 'model', category: 'SPI NAND', series: seriesId, slug: slugOf(model.pn),
      modelNumber: model.pn, lifecycle: 'production', specificationsConfirmed: true,
      publicationStatus: 'published', isSample: false, sortOrder: (index + 1) * 10,
    }
    const localized = (locale: Locale) => ({
      name: model.copy[locale].name, tagline: model.copy[locale].tagline, description: model.copy[locale].description,
      capacity: model.density, nandFlash: 'SLC', voltage: model.voltage,
      interface: 'SPI x1/x2/x4 (Standard / Dual / Quad)', protocol: 'SPI NAND',
      dataRate: model.speed, temperature: '-40°C ~ +85°C (Tc)', package: 'WSON8', dimensions: '8 × 6 × 0.8 mm',
    })

    const found = await payload.find({collection: 'products', where: {modelNumber: {equals: model.pn}}, limit: 1})
    let id: number
    if (found.totalDocs) {
      id = found.docs[0].id
      console.log(`料号 ${model.pn} 已有记录 id=${id}（原状态 ${found.docs[0].publicationStatus}），发布并补齐参数`)
    } else {
      const created = await payload.create({collection: 'products', locale: 'en', data: {...shared, ...localized('en')}})
      id = created.id
      console.log(`新建料号 ${model.pn} id=${id}`)
    }
    for (const locale of ['en', 'zh'] as Locale[]) {
      await payload.update({collection: 'products', id, locale, data: {...shared, ...localized(locale)}})
    }
    publishedIds.push(id)
    published += 1
  }

  /* 资料关联补挂：SPI NAND 单页 PDF 入库时还没有这条系列，所以只挂了型号没挂系列；
     三份目录 PDF 的正文里出现过这 4 个料号，按 import-longsys-documents 的同一规则
     （正文文本比对 modelNumber）补到型号上，否则新型号详情页的资料区是空的。 */
  const docs = await payload.find({collection: 'documents', limit: 200, depth: 1})
  for (const doc of docs.docs) {
    const filename = String(doc.filename ?? '')
    const isFlyer = filename.startsWith('FORESEE_SPI-NAND-Flash')
    const isCatalogue = ['BP_FORESEE_Embedded-Storage-Product-Catalogue', 'BP_FORESEE_嵌入式存储选型指南', 'FORESEEIndustrialStorageProductSelectorGuide']
      .some((prefix) => filename.startsWith(prefix))
    if (!isFlyer && !isCatalogue) continue

    const data: Record<string, unknown> = {}
    if (isFlyer) {
      const seriesRows = (doc.series ?? []).map((row) => typeof row === 'object' ? row.id : row)
      if (!seriesRows.includes(seriesId)) data.series = [...seriesRows, seriesId]
    }
    if (isCatalogue) {
      const productRows = (doc.products ?? []).map((row) => typeof row === 'object' ? row.id : row) as number[]
      const missing = publishedIds.filter((id) => !productRows.includes(id))
      if (missing.length) data.products = [...productRows, ...missing]
    }
    if (Object.keys(data).length) {
      await payload.update({collection: 'documents', id: doc.id, data})
      console.log(`资料 ${doc.id} 关联已更新：${filename}`)
    }
  }

  console.log(`完成：系列 ${SERIES_SLUG} + ${published} 个已发布料号`)
  process.exit(0)
}

main().catch((error) => {console.error(error); process.exit(1)})
