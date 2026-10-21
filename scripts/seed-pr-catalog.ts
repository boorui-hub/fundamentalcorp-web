/**
 * 把 pr 选型目录（lib/longsys-spec-catalog.json，9 个系列 / 89 行真实参数表）写入 CMS：
 *   series  = 产品线（卖点、优势、特性、应用、兼容平台、参数表列配置）
 *   products= 型号行（有官方料号的为正式型号，无料号的标记为示例条目）
 *   documents.series = 让规格书按系列对所有型号可见
 * 可重复执行：按 modelNumber / slug upsert。
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import fs from 'node:fs'
import {inlineSpecText} from '../lib/product-catalog'
nextEnv.loadEnvConfig(process.cwd())

type Src = 'series' | 'modelNumber' | 'nandFlash' | 'capacity' | 'protocol' | 'interface' | 'package' | 'temperature' | 'voltage' | 'dimensions' | 'bitWidth' | 'dataRate'

const HEADER_SOURCE: [RegExp, Src][] = [
  [/^product series$/i, 'series'],
  [/^(pn|p\/n|part number)$/i, 'modelNumber'],
  [/nand flash/i, 'nandFlash'],
  [/^capacity$/i, 'capacity'],
  [/^(protocol|protocol and interface|protocol\/interface|protocal\/interface)$/i, 'protocol'],
  [/^(interface|interface mode)$/i, 'interface'],
  [/^package$/i, 'package'],
  [/operating temperature/i, 'temperature'],
  [/^(operating voltage|voltage)$/i, 'voltage'],
  [/^size$/i, 'dimensions'],
  [/bit width/i, 'bitWidth'],
  [/^(data rate|dram frequency)$/i, 'dataRate'],
]
const sourceFor = (header: string): Src | null => HEADER_SOURCE.find(([re]) => re.test(header.trim()))?.[1] ?? null

const clean = (value: unknown) => inlineSpecText(value).replace(/[\u2013\u2014\u00F7]/g, '\u002D')
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

type Line = {
  key: string
  slug: string
  name: string
  short: string
  category: 'eMMC' | 'UFS' | 'SPI NAND' | 'Parallel NAND' | 'LPDDR' | 'ePOP'
  sortOrder: number
  summary: string
  description: string
  advantages: string[]
  features: { title: string; description: string }[]
  applications: { label: string; icon: string }[]
  platforms: { name: string; vendor: string }[]
  fields: string[]
  interfaceFallback?: (get: (source: Src) => string) => string
}

const ICON = (icon: string, label: string) => ({icon, label})

const LINES: Line[] = [
  {
    key: 'eMMC', slug: 'emmc', name: '消费级 eMMC', short: 'eMMC', category: 'eMMC', sortOrder: 10,
    summary: '兼容稳定的嵌入式闪存，广泛用于智能终端设备。',
    description: 'JEDEC eMMC 5.1 标准，覆盖 4GB 至 512GB 容量段，MLC 与 TLC 双介质可选，适用于智能电视、机顶盒、平板与 IPC 等量产终端。',
    advantages: ['153-Ball FBGA 标准封装，11.5×13 mm  footprint 与主流平台参考设计一致', 'eMMC 5.1 HS400 接口，兼容 DDR52/HS200/HS400 工作模式', '固件内置掉电保护与坏块管理，异常断电不丢映射表'],
    features: [
      {title: '断电保护机制', description: '软硬件协同的异常掉电保护，在瞬时低压或直接断电时保护 FAT/映射表完整性，避免坏块扩散。'},
      {title: '主流 SoC 平台兼容性', description: '已完成 MediaTek、Qualcomm、UNISOC、Allwinner、Rockchip 平台的长跑兼容与眼图验证。'},
    ],
    applications: [ICON('tv', '智能电视'), ICON('box', '机顶盒'), ICON('phone', '智能手机'), ICON('tablet', '平板电脑'), ICON('ipc', '智能摄像头')],
    platforms: [{name: '联发科', vendor: 'MediaTek'}, {name: '高通', vendor: 'Qualcomm'}, {name: '紫光展锐', vendor: 'UNISOC'}, {name: '全志', vendor: 'Allwinner'}, {name: '瑞芯微', vendor: 'Rockchip'}],
    fields: ['nandFlash', 'capacity', 'package', 'temperature', 'protocol', 'interface', 'voltage', 'dimensions'],
  },
  {
    key: 'Automotive & Industrial eMMC', slug: 'automotive-industrial-emmc', name: '车规 / 工业宽温 eMMC', short: 'Automotive / Industrial eMMC', category: 'eMMC', sortOrder: 20,
    summary: '在严苛环境下长时间不间断工作。',
    description: 'AEC-Q100 Grade 2/3 车规与工业宽温两个分支，-40°C~+105°C 全温区覆盖，支持 pSLC 分区直写与抗硫化设计，用于座舱域控、T-Box、行车记录与工业边缘设备。',
    advantages: ['AEC-Q100 Grade 2 (-40°C~+105°C) 与 Grade 3 (-40°C~+85°C) 双等级供货', 'pSLC / MLC / TLC 介质可选，写入寿命最高提升数十倍', '硬件级掉电保护 + 健康度报告，支持整车与工业现场的寿命预警'],
    features: [
      {title: '车规级可靠性架构', description: '符合 IATF 16949 制造体系与 AEC-Q100 认证，通过温度循环、机械振动与 EMC 应力测试。'},
      {title: '宽温固件补偿', description: '全温区读写时序补偿与动态刷新策略，保证高低温工况下持续稳定的带宽与数据保持能力。'},
    ],
    applications: [ICON('car', '智能座舱'), ICON('car', 'T-Box / 行车记录'), ICON('ipc', '工业视觉'), ICON('box', '边缘网关')],
    platforms: [{name: '英特尔', vendor: 'Intel'}, {name: '全志', vendor: 'Allwinner'}, {name: '联发科', vendor: 'MediaTek'}, {name: '晶晨', vendor: 'Amlogic'}, {name: '安霸', vendor: 'Ambarella'}, {name: '瑞芯微', vendor: 'Rockchip'}, {name: '迈威尔', vendor: 'Marvell'}],
    fields: ['modelNumber', 'nandFlash', 'capacity', 'protocol', 'interface', 'package', 'temperature', 'voltage', 'dimensions'],
  },
  {
    key: 'Subsize eMMC', slug: 'subsize-emmc', name: '小尺寸 eMMC', short: 'Subsize eMMC', category: 'eMMC', sortOrder: 30,
    summary: '更小体积、更低功耗，为可穿戴设备而生。',
    description: '7.2×7.2 mm 等小封装 eMMC 5.1，面向智能手表、手环与音频类穿戴设备，在有限主板面积下提供系统级存储。',
    advantages: ['7.2×7.2 mm 小封装，比标准 153-Ball 节省约 60% 布局面积', '低功耗待机与浅睡眠模式，延长穿戴设备续航', '与标准 eMMC 5.1 命令集一致，固件无需重写'],
    features: [
      {title: '穿戴级功耗控制', description: '针对电池供电设备调优的电流曲线，待机与低频读写工况下显著降低平均功耗。'},
      {title: '紧凑堆叠封装', description: '薄型化封装满足手表、手环等 0.9 mm 以内的板高限制。'},
    ],
    applications: [ICON('watch', '智能手表'), ICON('band', '运动手环'), ICON('earphone', '智能耳机')],
    platforms: [],
    fields: ['nandFlash', 'capacity', 'package', 'temperature', 'protocol', 'interface', 'voltage', 'dimensions'],
  },
  {
    key: 'UFS', slug: 'ufs', name: '通用 UFS', short: 'UFS', category: 'UFS', sortOrder: 40,
    summary: '大容量高性能，面向旗舰智能手机。',
    description: 'UFS 2.2 消费级闪存，支持 Write Booster 与主机性能增强器 HPB，容量覆盖至 512GB，用于旗舰手机、平板与 XR 终端。',
    advantages: ['UFS 2.2 HS-Gear3 双通道，顺序读取带宽成倍于 eMMC', '支持 Write Booster 与 HPB，随机写入与应用启动响应更快', '大容量段覆盖 64GB 至 512GB'],
    features: [
      {title: 'Write Booster 写入加速', description: 'SLC 缓存策略与固件级写入调度，缓解高负载连续写入时的性能跌落。'},
      {title: 'HPB 主机性能增强', description: '通过地址映射缓存减少 LUN 查询开销，缩短冷启动与大型应用加载时间。'},
    ],
    applications: [ICON('phone', '旗舰手机'), ICON('tablet', '平板电脑')],
    platforms: [],
    fields: ['nandFlash', 'capacity', 'package', 'temperature', 'protocol', 'voltage', 'dimensions'],
  },
  {
    key: 'Automotive UFS', slug: 'automotive-ufs', name: '车规级 UFS', short: 'Automotive UFS', category: 'UFS', sortOrder: 50,
    summary: '高可靠车规级 UFS，全天候稳定工作。',
    description: 'AEC-Q100 Grade 2 车规 UFS，覆盖 64GB 至 256GB，用于智能座舱、中控仪表与高阶智驾域控的大容量高带宽存储。',
    advantages: ['AEC-Q100 Grade 2 认证，-40°C~+105°C 全温区工作', 'MIPI M-PHY + UniPro 协议栈，命令队列支持多任务并发', '端到端数据路径保护与硬件掉电保护'],
    features: [
      {title: '座舱高带宽支撑', description: '多屏渲染、高精地图与多模态大模型的持续读取需求下保持带宽稳定。'},
      {title: '车规固件安全', description: '支持安全启动、固件双副本与异常回滚，满足整车 OTA 升级要求。'},
    ],
    applications: [ICON('car', '智能座舱'), ICON('car', '智驾域控')],
    platforms: [{name: '高通', vendor: 'Qualcomm'}, {name: '联发科', vendor: 'MediaTek'}, {name: '英伟达', vendor: 'NVIDIA'}],
    fields: ['modelNumber', 'nandFlash', 'capacity', 'protocol', 'package', 'temperature', 'voltage', 'dimensions'],
  },
  {
    key: 'LPDDR', slug: 'lpddr', name: 'LPDDR 内存', short: 'LPDDR4x / LPDDR5', category: 'LPDDR', sortOrder: 80,
    summary: '低功耗 DRAM，广泛用于便携设备。',
    description: 'LPDDR4X / LPDDR5 运行内存，数据速率最高 4266 Mbps，x32 / x64 位宽，与 eMMC / UFS 搭配提供存储 + 内存成套方案。',
    advantages: ['LPDDR4X 4266 Mbps / LPDDR5 6400 Mbps 高带宽', '1.1V / 1.8V 低压供电，显著降低整机功耗', '与主存储同一可靠性验证体系，成套供货减少适配风险'],
    features: [
      {title: '低功耗状态机', description: '深度睡眠与快速唤醒模式适配电池供电的便携与穿戴设备。'},
      {title: '带宽支撑端侧 AI', description: '为座舱与终端侧大模型推理提供足够的内存带宽余量。'},
    ],
    applications: [ICON('phone', '智能手机'), ICON('tablet', '平板电脑'), ICON('watch', '智能穿戴')],
    platforms: [],
    fields: ['capacity', 'package', 'temperature', 'protocol', 'bitWidth', 'voltage', 'dataRate', 'dimensions'],
  },
  {
    key: 'ePOP', slug: 'epop', name: 'ePOP 集成存储', short: 'ePOP', category: 'ePOP', sortOrder: 90,
    summary: '小尺寸、低功耗，为智能穿戴而生。',
    description: 'ePOP3 / ePOP4x 将 NAND 与 LPDDR 堆叠在同一封装，厚度低至 0.6 mm，用于智能手表、手环与 TWS 耳机等极限空间设计。',
    advantages: ['NAND + DRAM 单封装堆叠，厚度可至 0.6 mm', '相比分立方案节省约 50% 主板面积', '面向穿戴设备的低功耗时序与休眠策略'],
    features: [
      {title: 'SiP 堆叠封装', description: 'ePOP 把存储与内存合封，简化穿戴设备 PCB 层数与装配工序。'},
      {title: '穿戴级验证', description: '针对手表/手环的振动、温循与长时间待机工况做整体验证。'},
    ],
    applications: [ICON('watch', '智能手表'), ICON('band', '运动手环'), ICON('earphone', 'TWS 耳机')],
    platforms: [],
    fields: ['protocol', 'capacity', 'dataRate', 'package', 'temperature', 'dimensions', 'voltage'],
  },
]

async function main() {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })
  const catalog = JSON.parse(fs.readFileSync('lib/longsys-spec-catalog.json', 'utf8')) as Record<string, { headers: string[]; rows: string[][] }>

  const media = await payload.find({ collection: 'media', limit: 200 })
  const chipMediaId = (media.docs.find((m: any) => m.filename === 'chip.png') || media.docs[0])?.id ?? null

  const industryApps = await payload.find({ collection: 'applications', limit: 100 })
  const scenarioId = (industry: string) => industryApps.docs.find((a: any) => a.industry === industry)?.id
  const LINE_DOMAINS: Record<string, string[]> = {
    emmc: ['consumer', 'security'], 'automotive-industrial-emmc': ['automotive', 'industrial', 'security'],
    'subsize-emmc': ['consumer'], ufs: ['consumer'], 'automotive-ufs': ['automotive', 'industrial'],
    lpddr: ['consumer'], epop: ['consumer'],
  }

  const summary = { series: { created: 0, updated: 0 }, products: { created: 0, updated: 0, skipped: 0 }, documents: { updated: 0 }, unmappedHeaders: [] as string[] }
  const lineIdBySlug: Record<string, number> = {}

  for (const line of LINES) {
    const entry = catalog[line.key]
    if (!entry) { console.log(`!! spec-catalog 缺少系列 ${line.key}，跳过`); continue }

    const tableColumns = entry.headers.map((header) => {
      const source = sourceFor(header)
      if (!source) { summary.unmappedHeaders.push(`${line.key}: ${header}`); return null }
      return { label: header, source }
    }).filter(Boolean) as { label: string; source: string }[]

    const seriesData = {
      name: line.name, slug: line.slug, category: line.category, sortOrder: line.sortOrder,
      summary: line.summary, description: line.description, note: '*数据来源于江波龙内部测试，实际性能随设备配置、测试环境可能有所不同。' + (line.key === 'Automotive UFS' ? ' 兼容平台清单待业务确认。' : ''),
      specRowsHeading: 'Product Parameter',
      advantages: line.advantages.map((text) => ({ text })),
      features: line.features.map(({ title, description }) => ({ title, description })),
      applications: line.applications.map(({ icon, label }) => ({ label, icon })),
      platforms: line.platforms.map(({ name, vendor }) => ({ name, vendor })),
      tableColumns,
      publicationStatus: 'published' as const,
    }
    const existingSeries = await payload.find({ collection: 'series', where: { slug: { equals: line.slug } }, limit: 1 })
    if (existingSeries.totalDocs) {
      const updated = await payload.update({ collection: 'series', id: existingSeries.docs[0].id, data: seriesData })
      lineIdBySlug[line.slug] = updated.id as number
      summary.series.updated++
    } else {
      const created = await payload.create({ collection: 'series', data: seriesData })
      lineIdBySlug[line.slug] = created.id as number
      summary.series.created++
    }

    // 列名 → 列下标，参数表按表头取值，避免各系列列顺序不同导致错位。
    const columnIndex: Partial<Record<Src, number>> = {}
    entry.headers.forEach((header, idx) => {
      const source = sourceFor(header)
      if (source && columnIndex[source] === undefined) columnIndex[source] = idx
    })
    const cell = (row: string[], source: Src) => clean(row[columnIndex[source] ?? -1] ?? '')
    const interfaceOf = (row: string[]) => cell(row, 'interface') || cell(row, 'protocol') || (line.interfaceFallback ? clean(line.interfaceFallback((source) => cell(row, source))) : '')

    const usedSlugs = new Set<string>()
    for (const [rowIdx, row] of entry.rows.entries()) {
      const pn = cell(row, 'modelNumber')
      const rowSeries = cell(row, 'series') || line.short
      const capacity = cell(row, 'capacity')
      const nand = cell(row, 'nandFlash')
      const name = `FORESEE ${rowSeries} ${capacity}${nand ? ` ${nand}` : ''}`.replace(/\s+/g, ' ').trim()
      let slug = pn ? slugify(pn) : slugify(`${line.slug}-${rowSeries}-${nand}-${capacity}`)
      while (usedSlugs.has(slug)) slug = `${slug}-${rowIdx}`
      usedSlugs.add(slug)

      const data: Record<string, unknown> = {
        recordType: 'model', name, slug, category: line.category, series: lineIdBySlug[line.slug],
        lifecycle: 'production', publicationStatus: 'published', isSample: pn ? false : true,
        specificationsConfirmed: pn ? true : false, sortOrder: (rowIdx + 1) * 10,
        modelNumber: pn || null, nandFlash: nand || null, capacity: capacity || null,
        protocol: cell(row, 'protocol') || null, interface: interfaceOf(row) || null,
        package: cell(row, 'package') || null, temperature: cell(row, 'temperature') || null,
        voltage: cell(row, 'voltage') || null, dimensions: cell(row, 'dimensions') || null,
        bitWidth: cell(row, 'bitWidth') || null, dataRate: cell(row, 'dataRate') || null,
        applications: LINE_DOMAINS[line.slug] ?? [],
        scenarios: (LINE_DOMAINS[line.slug] ?? []).map(scenarioId).filter(Boolean),
        image: chipMediaId,
      }
      const matchKey = pn ? { modelNumber: { equals: pn } } : { slug: { equals: slug } }
      const existing = await payload.find({ collection: 'products', where: matchKey, limit: 1 })
      if (existing.totalDocs) {
        await payload.update({ collection: 'products', id: existing.docs[0].id, data: { ...data, slug: existing.docs[0].slug } })
        summary.products.updated++
      } else {
        const fallback = await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1 })
        if (fallback.totalDocs) { await payload.update({ collection: 'products', id: fallback.docs[0].id, data }); summary.products.updated++ }
        else { await payload.create({ collection: 'products', data }); summary.products.created++ }
      }
    }
    console.log(`系列 ${line.key} → ${line.slug} (id=${lineIdBySlug[line.slug]}), ${entry.rows.length} 行 / ${tableColumns.length} 列`)
  }

  // 规格书按系列关联：从已挂型号反推系列，使该系列下所有型号都能看到同一份资料。
  const docs = await payload.find({ collection: 'documents', limit: 200, depth: 1 })
  for (const doc of docs.docs as any[]) {
    const linked: any[] = Array.isArray(doc.products) ? doc.products : []
    const seriesIds = [...new Set(linked.map((product) => typeof product?.series === 'object' ? product.series.id : product?.series).filter((id: unknown) => typeof id === 'number'))] as number[]
    if (!seriesIds.length) continue
    await payload.update({ collection: 'documents', id: doc.id, data: { series: seriesIds } })
    summary.documents.updated++
    console.log(`资料「${doc.title}」→ 系列 ${seriesIds.join(', ')}`)
  }

  console.log('\n=== 汇总 ===')
  console.log(JSON.stringify(summary, null, 2))
  if (summary.unmappedHeaders.length) console.log('!! 未能映射的表头：\n' + summary.unmappedHeaders.join('\n'))
  await payload.destroy()
}

main().catch((err) => { console.error('Seed failed:', err); process.exit(1) })
