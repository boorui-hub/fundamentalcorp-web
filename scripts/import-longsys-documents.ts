process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'

/* 江波龙官网公开的产品单页 / 选型手册 PDF。
   资料名、版本与日期均取自官网下载按钮上的原始文件名与文档自身页脚（"This version is to be
   updated on ..."），不额外补充文档里没有的参数。
   型号关联不在这里手写：脚本会把 PDF 文字层里出现的料号与数据库 modelNumber 逐一比对。 */
type Def = {
  file: string
  titleZh: string
  titleEn: string
  version: string
  releasedAt: string
  summaryZh: string
  summaryEn: string
  seriesSlugs: string[]
  /* PDF 只印出订货码前段（如 FEMDME004G）时，按前缀关联同前缀的完整料号。 */
  prefixes?: string[]
}

const DEFS: Def[] = [
  {
    file: 'BP_FORESEE_Embedded-Storage-Product-Catalogue_20230423_R_1704766935.pdf',
    titleZh: 'FORESEE 嵌入式存储产品总览手册（英文）',
    titleEn: 'FORESEE Embedded Storage Product Catalogue (EN)',
    version: '2023-04-23',
    releasedAt: '2023-04-23T00:00:00.000Z',
    summaryZh: '江波龙官方英文产品总览，按产品线汇编 eMMC、UFS、SPI NAND、Parallel NAND、LPDDR、ePOP 的规格摘要与订货信息，含各系列容量与封装对照页。',
    summaryEn: 'Official Longsys catalogue covering eMMC, UFS, SPI NAND, Parallel NAND, LPDDR and ePOP product lines with capacity, package and ordering information.',
    seriesSlugs: ['emmc', 'ufs', 'lpddr', 'epop']
  },
  {
    file: 'BP_FORESEE_嵌入式存储选型指南_20230405_R_1704704824.pdf',
    titleZh: 'FORESEE 嵌入式存储选型指南（中文）',
    titleEn: 'FORESEE Embedded Storage Selection Guide (ZH)',
    version: '2023-04-05',
    releasedAt: '2023-04-05T00:00:00.000Z',
    summaryZh: '与英文总览对应的中文选型指南，用于按接口与容量快速定位产品系列。',
    summaryEn: 'Chinese edition of the embedded storage selection guide, used to locate product series by interface and capacity.',
    seriesSlugs: ['emmc', 'ufs', 'lpddr', 'epop']
  },
  {
    file: 'FORESEEIndustrialStorageProductSelectorGuide_2022Q1_1652861708.pdf',
    titleZh: 'FORESEE 工业存储选型指南（Industrial Storage Selector Guide · 2022 Q1）',
    titleEn: 'FORESEE Industrial Storage Product Selector Guide (2022 Q1)',
    version: '2022 Q1',
    releasedAt: '2022-03-01T00:00:00.000Z',
    summaryZh: '面向工业应用的选型手册，含工业级 eMMC、NAND Flash、nMCP、CDDR3L 等条目；文档页脚注明版本更新日期为 2022 年 3 月 1 日。',
    summaryEn: 'Industrial selector guide listing industrial eMMC, NAND Flash, nMCP and CDDR3L entries; the document footer dates this version to 1 March 2022.',
    seriesSlugs: ['emmc', 'automotive-industrial-emmc']
  },
  {
    file: 'FORESEESubsizeeMMC产品详情_2022Q2_1655108002.pdf',
    titleZh: 'FORESEE 小尺寸 eMMC 产品详情（Subsize eMMC）',
    titleEn: 'FORESEE Subsize eMMC Product Brief',
    version: '2022 Q2',
    releasedAt: '2022-04-01T00:00:00.000Z',
    summaryZh: '小尺寸 eMMC 图文产品详情，说明紧凑封装形态与适用场景。',
    summaryEn: 'Illustrated product brief for the subsize eMMC line, describing the compact package format and target applications.',
    seriesSlugs: ['subsize-emmc']
  },
  {
    file: 'FORESEEUFS产品详情_2023Q1_1676257999.pdf',
    titleZh: 'FORESEE UFS 产品详情（2023 Q1）',
    titleEn: 'FORESEE UFS Product Brief (2023 Q1)',
    version: '2023 Q1',
    releasedAt: '2023-01-01T00:00:00.000Z',
    summaryZh: 'UFS 产品线中文详情手册，列出各容量档位的订货码与接口配置。',
    summaryEn: 'Chinese UFS product brief listing orderable part codes and interface configurations by capacity.',
    seriesSlugs: ['ufs']
  },
  {
    file: 'FORESEE_UFS_ProductFlyer_EN_20240801_BM_1722587023.pdf',
    titleZh: 'FORESEE UFS 产品单页（英文）',
    titleEn: 'FORESEE UFS Product Flyer (EN)',
    version: '2024-08-01',
    releasedAt: '2024-08-01T00:00:00.000Z',
    summaryZh: '官方英文 UFS 单页，页脚注明版本更新日期为 2024 年 8 月 1 日，含容量矩阵与性能指标摘要。',
    summaryEn: 'Official English UFS flyer dated 1 August 2024 in the page footer, with the capacity matrix and headline performance figures.',
    seriesSlugs: ['ufs']
  },
  {
    file: 'FORESEE_AutomotiveUFS_ProductFlyer_EN_20240724_BM_1721917759.pdf',
    titleZh: 'FORESEE 车规级 UFS 产品单页（英文）',
    titleEn: 'FORESEE Automotive UFS Product Flyer (EN)',
    version: '2024-07-24',
    releasedAt: '2024-07-24T00:00:00.000Z',
    summaryZh: '车规级 UFS 英文单页，页脚注明版本更新日期为 2024 年 7 月 24 日，列出车载型号的容量与温度等级。',
    summaryEn: 'English automotive UFS flyer dated 24 July 2024, listing capacity and temperature grades of the vehicle-grade parts.',
    seriesSlugs: ['automotive-ufs']
  },
  {
    file: 'FORESEE车规级UFS产品详情_2023Q1_1676258132.pdf',
    titleZh: 'FORESEE 车规级 UFS 产品详情（2023 Q1）',
    titleEn: 'FORESEE Automotive UFS Product Brief (2023 Q1)',
    version: '2023 Q1',
    releasedAt: '2023-01-01T00:00:00.000Z',
    summaryZh: '车规级 UFS 中文详情手册，含型号订货码与车载应用场景说明。',
    summaryEn: 'Chinese automotive UFS brief with orderable codes and automotive application notes.',
    seriesSlugs: ['automotive-ufs']
  },
  {
    file: 'FORESEE_AutomotiveeMMC_ProductFlyer_EN__20240724_BM_1721917896.pdf',
    titleZh: 'FORESEE 车规级 eMMC 产品单页（英文）',
    titleEn: 'FORESEE Automotive eMMC Product Flyer (EN)',
    version: '2024-07-24',
    releasedAt: '2024-07-24T00:00:00.000Z',
    summaryZh: '车规级 eMMC 英文单页，页脚注明版本更新日期为 2024 年 7 月 24 日；单页按 FEMDME / FEMDMW 订货码前段列出容量与温度等级，完整后缀需结合封装与批次确认。',
    summaryEn: 'English automotive eMMC flyer dated 24 July 2024. It lists capacity and temperature grade by FEMDME / FEMDMW order-code prefix; the full suffix depends on package and batch.',
    seriesSlugs: ['automotive-industrial-emmc'],
    prefixes: ['FEMDME', 'FEMDMW']
  },
  {
    file: 'FORESEE车规级eMMC产品详情_2022Q2_1655107422.pdf',
    titleZh: 'FORESEE 车规级 eMMC 产品详情（2022 Q2）',
    titleEn: 'FORESEE Automotive eMMC Product Brief (2022 Q2)',
    version: '2022 Q2',
    releasedAt: '2022-04-01T00:00:00.000Z',
    summaryZh: '车规级 eMMC 中文详情手册，按 FEMDME / FEMDMW 系列列出容量与温度等级；完整订货码后缀以订单确认为准。',
    summaryEn: 'Chinese automotive eMMC brief covering the FEMDME / FEMDMW families by capacity and temperature grade; full order-code suffixes are confirmed per order.',
    seriesSlugs: ['automotive-industrial-emmc'],
    prefixes: ['FEMDME', 'FEMDMW']
  },
  {
    file: 'FORESEE_SPI-NAND-Flash_ProductFlyer_EN_20240719_BM_1721639957.pdf',
    titleZh: 'FORESEE SPI NAND Flash 产品单页（英文）',
    titleEn: 'FORESEE SPI NAND Flash Product Flyer (EN)',
    version: '2024-07-19',
    releasedAt: '2024-07-19T00:00:00.000Z',
    summaryZh: 'SPI NAND Flash 英文单页，页脚注明版本更新日期为 2024 年 7 月 19 日，说明 WSON8 封装、片上 ECC、2K 缓存与 Unique ID 等特性及 xPON、路由器、IPC、CPE 等适用范围。',
    summaryEn: 'English SPI NAND Flash flyer dated 19 July 2024, covering the WSON8 package, on-die ECC, 2K cache and Unique ID features, plus xPON, router, IPC and CPE applications.',
    seriesSlugs: []
  },
  {
    file: 'FORESEE_SPI-NAND-Flash(CN)_V3_20240719_BM_1721640617.pdf',
    titleZh: 'FORESEE SPI NAND Flash 产品单页（中文 V3）',
    titleEn: 'FORESEE SPI NAND Flash Product Flyer (Chinese V3)',
    version: 'V3 · 2024-07-19',
    releasedAt: '2024-07-19T00:00:00.000Z',
    summaryZh: 'SPI NAND Flash 中文单页第三版，内容与英文单页对应，用于国内客户选型沟通。',
    summaryEn: 'Third Chinese edition of the SPI NAND Flash flyer, matching the English version for local selection discussions.',
    seriesSlugs: []
  },
  {
    file: 'FORESEE_DDR3L_PorductFlyer_EN_V1_20240327_BM_1711597106.pdf',
    titleZh: 'FORESEE DDR3L 产品单页（英文 V1）',
    titleEn: 'FORESEE DDR3L Product Flyer (EN V1)',
    version: 'V1 · 2024-03-27',
    releasedAt: '2024-03-27T00:00:00.000Z',
    summaryZh: 'DDR3L 内存产品英文单页第一版，说明容量配置与适用平台。',
    summaryEn: 'First English flyer for the DDR3L memory line, covering capacity options and target platforms.',
    seriesSlugs: []
  }
]

const RETIRE = [9, 10, 11, 12, 13]

function pnTokens(text: string): Set<string> {
  return new Set(text.match(/\b[A-Z][A-Z0-9]{5,}(?:-[A-Z0-9]{2,8})?\b/g) || [])
}

function pdfText(pdfPath: string): string {
  try {
    return execFileSync('pdftotext', ['-layout', pdfPath, '-'], {maxBuffer: 64 * 1024 * 1024}).toString('latin1')
  } catch {
    return ''
  }
}

async function main() {
  const {getPayload} = await import('payload')
  const {default: config} = await import('../payload.config')
  const payload = await getPayload({config})

  const baseDir = path.resolve(process.cwd(), 'datasheets')
  const mapPath = path.join(baseDir, 'import-map.json')
  const map: Record<string, number> = await fs.readFile(mapPath, 'utf-8').then(JSON.parse).catch(() => ({}))

  const products = await payload.find({collection: 'products', limit: 500, depth: 0})
  const byPn = new Map<string, number>()
  for (const p of products.docs) if (p.modelNumber) byPn.set(String(p.modelNumber).toUpperCase(), p.id as number)

  const series = await payload.find({collection: 'series', limit: 100, depth: 0})
  const bySeriesSlug = new Map<string, number>()
  for (const s of series.docs) bySeriesSlug.set(String(s.slug), s.id as number)

  for (const id of RETIRE) {
    try {
      await payload.update({collection: 'documents', id, data: {publicationStatus: 'draft'}})
      console.log(`retired synthetic document id=${id}`)
    } catch (e) {
      console.log(`retire skipped id=${id}: ${(e as Error).message}`)
    }
  }

  for (const def of DEFS) {
    const pdfPath = path.join(baseDir, def.file)
    const buf = await fs.readFile(pdfPath)
    const tokens = pnTokens(pdfText(pdfPath))

    const productIds = new Set<number>()
    for (const t of tokens) {
      const id = byPn.get(t)
      if (id !== undefined) productIds.add(id)
    }
    for (const prefix of def.prefixes || []) {
      for (const [pn, id] of byPn) if (pn.startsWith(prefix)) productIds.add(id)
    }

    const seriesIds = def.seriesSlugs.map((s) => bySeriesSlug.get(s)).filter((v): v is number => v !== undefined)
    const missing = def.seriesSlugs.filter((s) => !bySeriesSlug.has(s))
    if (missing.length) console.log(`  ! unknown series slugs skipped: ${missing.join(', ')}`)

    const core = {
      publicationStatus: 'published' as const,
      distribution: 'public' as const,
      version: def.version,
      releasedAt: def.releasedAt,
      products: [...productIds],
      series: seriesIds
    }

    let id = map[def.file]
    if (id) {
      await payload.update({collection: 'documents', id, data: core, locale: 'zh'})
      await payload.update({collection: 'documents', id, data: {title: def.titleZh, summary: def.summaryZh}, locale: 'zh'})
      await payload.update({collection: 'documents', id, data: {title: def.titleEn, summary: def.summaryEn}, locale: 'en'})
      console.log(`updated   ${def.file}  id=${id}  products=${productIds.size} series=${seriesIds.length}`)
    } else {
      const created = await payload.create({
        collection: 'documents',
        data: {...core, title: def.titleZh, summary: def.summaryZh},
        locale: 'zh',
        file: {data: buf, name: def.file, mimetype: 'application/pdf', size: buf.length}
      })
      id = created.id as number
      await payload.update({collection: 'documents', id, data: {title: def.titleEn, summary: def.summaryEn}, locale: 'en'})
      map[def.file] = id
      await fs.writeFile(mapPath, JSON.stringify(map, null, 1), 'utf-8')
      console.log(`created   ${def.file}  id=${id}  products=${productIds.size} series=${seriesIds.length}`)
    }
  }

  const total = await payload.count({collection: 'documents', where: {publicationStatus: {equals: 'published'}}})
  console.log(`Done. published documents = ${total.totalDocs}`)
}

main().then(() => process.exit(0)).catch((e) => {
  console.error(e)
  process.exit(1)
})
