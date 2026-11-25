/* FORESEE / 江波龙料号 → 系列归属规则。
   证据来源：datasheets/ 下的官方 PDF（其 pdftotext 输出在 scratch/dstxt/）与立创、DigiKey 等
   分销商目录。只收录文档里真实出现过的订货码段；取不到证据的料号一律返回 null 交人工确认，
   不按容量、字形相似度或"看起来像"来猜。 */

export type SeriesSlug =
  | 'emmc' | 'automotive-industrial-emmc' | 'subsize-emmc'
  | 'ufs' | 'automotive-ufs' | 'lpddr' | 'spi-nand' | 'epop'

export type SeriesResolution = {
  seriesSlug: SeriesSlug | null
  reason: string
}

export type SeriesRow = {slug: string; category?: string | null}

export type SeriesIndex = {
  /* 系列 → 所属分类，用于校验"前缀判出的系列"和"记录自己的分类"是否一致。 */
  categoryOf: Map<string, string>
  /* 分类 → 系列，仅在该分类下只有一个系列时才有值。 */
  soleSeriesIn: Map<string, SeriesSlug>
}

export const SERIES_ROWS: SeriesRow[] = [
  {slug: 'emmc', category: 'eMMC'},
  {slug: 'automotive-industrial-emmc', category: 'eMMC'},
  {slug: 'subsize-emmc', category: 'eMMC'},
  {slug: 'ufs', category: 'UFS'},
  {slug: 'automotive-ufs', category: 'UFS'},
  {slug: 'spi-nand', category: 'SPI NAND'},
  {slug: 'lpddr', category: 'LPDDR'},
  {slug: 'epop', category: 'ePOP'}
]

export function buildSeriesIndex(rows: SeriesRow[]): SeriesIndex {
  const categoryOf = new Map<string, string>()
  const counts = new Map<string, number>()
  for (const row of rows) {
    if (!row.category) continue
    categoryOf.set(row.slug, row.category)
    counts.set(row.category, (counts.get(row.category) ?? 0) + 1)
  }
  const soleSeriesIn = new Map<string, SeriesSlug>()
  for (const row of rows) {
    if (row.category && counts.get(row.category) === 1) soleSeriesIn.set(row.category, row.slug as SeriesSlug)
  }
  return {categoryOf, soleSeriesIn}
}

const DEFAULT_INDEX = buildSeriesIndex(SERIES_ROWS)

/* 前缀越具体排越前：FEMDNN 必须排在 FEMDM 之前才不会互相吞掉。 */
const FORESEE_RULES: {prefix: string; seriesSlug: SeriesSlug; evidence: string}[] = [
  {prefix: 'FEMDNN', seriesSlug: 'emmc', evidence: '官方选型手册商规 eMMC 段，工作温度 -25℃~+85℃（FEMDNN008G/016G/032G-A3A55 等）'},
  {prefix: 'FEMDM', seriesSlug: 'automotive-industrial-emmc', evidence: '车规单页按 FEMDME / FEMDMW 订货码列出容量与温度等级'},
  {prefix: 'FEMDR', seriesSlug: 'automotive-industrial-emmc', evidence: '工业宽温 eMMC FEMDRM / FEMDRW -40℃~+85℃'},
  {prefix: 'FSEIA', seriesSlug: 'automotive-industrial-emmc', evidence: '工业宽温 eMMC 老订货码段 FSEIASLD，库内已按该系列归类'},
  {prefix: 'FEMJNM', seriesSlug: 'subsize-emmc', evidence: '官方选型手册小尺寸 eMMC 段 FEMJNM032G-58C29'},
  {prefix: 'FEMKNN', seriesSlug: 'subsize-emmc', evidence: '官方选型手册小尺寸 eMMC 段 FEMKNN004G / FEMKNN008G'},
  {prefix: 'FEUDNN', seriesSlug: 'ufs', evidence: '通用 UFS 段 FEUDNN064G/128G/256G/512G-C2G07'},
  {prefix: 'FEUDM', seriesSlug: 'automotive-ufs', evidence: '车规级 UFS 单页 FEUDME 段'},
  {prefix: 'FS35ND', seriesSlug: 'spi-nand', evidence: 'SPI NAND 料号段 FS35ND04G-S2Y2QWFI000'},
  {prefix: 'F35', seriesSlug: 'spi-nand', evidence: 'SPI NAND 规格书标题，如 1Gbit SPI NAND Flash F35SQB001G'},
  {prefix: 'FLXC', seriesSlug: 'lpddr', evidence: 'LPDDR4X/LPDDR4 规格书标题，如 FLXC2002G-26、FLXC4008G-30'},
  {prefix: 'FAP', seriesSlug: 'epop', evidence: 'ePOP 订货码段 FAPEA3216 / FAPUA0804 / FAPUB3208-58C29'}
]

/* 站内的系列是江波龙产品线，其他原厂的料号不能挂进来，应进跨品牌资料库。 */
const OTHER_VENDOR_RULES: {prefix: string; vendor: string}[] = [
  {prefix: 'K4E', vendor: 'Samsung'},
  {prefix: 'KLM', vendor: 'Samsung'},
  {prefix: 'H9CC', vendor: 'SK hynix'},
  {prefix: 'MT52L', vendor: 'Micron'},
  {prefix: 'MT62F', vendor: 'Micron'}
]

export function vendorOf(modelNumber?: string | null): string | null {
  const model = (modelNumber ?? '').trim().toUpperCase()
  return OTHER_VENDOR_RULES.find((r) => model.startsWith(r.prefix))?.vendor ?? null
}

/* 只回答"这个订货码段在江波龙官方文档里出现过吗"，不带系列判定。 */
export function isForeseeCode(modelNumber?: string | null): boolean {
  const model = (modelNumber ?? '').trim().toUpperCase()
  return FORESEE_RULES.some((r) => model.startsWith(r.prefix))
}

export function resolveSeries(
  input: {category?: string | null; modelNumber?: string | null},
  index: SeriesIndex = DEFAULT_INDEX
): SeriesResolution {
  const category = input.category ?? null
  const model = (input.modelNumber ?? '').trim().toUpperCase()

  if (!model) {
    const sole = category ? index.soleSeriesIn.get(category) : undefined
    if (sole) return {seriesSlug: sole, reason: `无料号，分类 ${category} 下只有一个系列`}
    return {seriesSlug: null, reason: '缺料号，无法按订货码判定系列'}
  }

  const other = OTHER_VENDOR_RULES.find((r) => model.startsWith(r.prefix))
  if (other) {
    return {seriesSlug: null, reason: `料号属 ${other.vendor} 订货码，站内系列为江波龙产品线，应录入跨品牌资料库`}
  }

  const rule = FORESEE_RULES.find((r) => model.startsWith(r.prefix))
  if (!rule) {
    return {seriesSlug: null, reason: `江波龙官方文档中未出现订货码段 ${model.slice(0, 5)}，无归类依据`}
  }

  const seriesCategory = index.categoryOf.get(rule.seriesSlug)
  if (category && seriesCategory && seriesCategory !== category) {
    return {seriesSlug: null, reason: `前缀 ${rule.prefix} 指向 ${rule.seriesSlug}（分类 ${seriesCategory}），与记录分类 ${category} 冲突`}
  }

  return {seriesSlug: rule.seriesSlug, reason: rule.evidence}
}

export type DatasheetMeta = {
  version: string | null
  releasedAt: string | null
  /* 日期出自哪一处：Revision History 表 / 首页页眉与版权页。取不到为 null。 */
  releasedAtSource: 'revision-history' | 'front-matter' | null
  titleLine: string | null
}

/* 水印逐字穿插在正文里（如 "2022-07-25 09:48" 被打散），下载链接还会塞进 UUID，
   先按行剔除这些噪声再匹配。 */
function stripWatermark(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line
      .replace(/users\.[A-Za-z0-9.]*/gi, '')
      .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '')
      .replace(/受控|江波龙电?子?|保密/g, '')
      .replace(/c(onf)?idential/gi, '')
      .replace(/longsys|everything for memory/gi, ' '))
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/* 日期必须完整（水印会把 2024-03-26 打散成 2024-03-2:46），并且不能紧跟时钟：
   下载水印 "2024-03-26 09:46" 是打印时间，不是文档修订日期，一律排除。 */
const DATE_RE = /(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)(?!:\d{2})(?! ?\d{1,2}:\d{2})/g
const ONE_DATE_RE = /(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)(?!:\d{2})(?! ?\d{1,2}:\d{2})/
const VERSION_INLINE_RE = /(?:rev\.?|version)\s*((?:\d+\.\d+)(?:\s+(?:\d+\.\d+))*)/i
/* 表头行：Revision History 标题、修订日期列头，或列头成行 "Rev.  Date  Changes"。
   目录里的 "Revision History ...... 28" 是点线引导行，指向页码而不是表格，必须排除。 */
const HISTORY_RE = /history\b/i
const BARE_ANCHOR_RE = /^(?:revision\s*history|rev(?:ision)?\.?|revision|version|date)$/i
const COLUMN_HEADER_RE = /^(?:rev(?:ision)?\.?|version)\s+date\b/i
const DOT_LEADER_RE = /\.{4,}/
/* 下载水印把日期逐页刷在页眉页脚，同一日期会重复出现几十次；
   正文里印出的修订日期一份文档只出现一两次，超过 2 次的判为水印。 */
const MAX_PRINTED_OCCURRENCES = 2

function tableAnchor(line: string): boolean {
  if (DOT_LEADER_RE.test(line)) return false
  return HISTORY_RE.test(line) || BARE_ANCHOR_RE.test(line) || COLUMN_HEADER_RE.test(line)
}

function isoDate(raw: string): string | null {
  const match = raw.match(ONE_DATE_RE)
  if (!match) return null
  const [, y, m, d] = match
  const month = Number(m), day = Number(d)
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function dateOccurrences(lines: string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const line of lines) for (const raw of line.match(DATE_RE) || []) counts.set(raw, (counts.get(raw) || 0) + 1)
  return counts
}

function compareVersion(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  return (pa[0]! - pb[0]!) || (pa[1]! - pb[1]!)
}

function collectVersionsAndDates(lines: string[], counts: Map<string, number>): {versions: string[]; dates: string[]} {
  const versions: string[] = []
  const dates: string[] = []
  for (const line of lines) {
    const inline = line.match(VERSION_INLINE_RE)
    const printedDate = line.match(DATE_RE) || []
    if (inline) versions.push(...inline[1].split(/\s+/))
    else if (/^\d+\.\d+$/.test(line)) versions.push(line)
    /* 列式排版里版本号单独占一格：「1.0   2025.10.14」。 */
    else if (printedDate.length) {
      const lead = line.match(/^(\d+\.\d+)\s/)
      if (lead) versions.push(lead[1]!)
    }
    for (const raw of printedDate) {
      if ((counts.get(raw) || 0) <= MAX_PRINTED_OCCURRENCES) dates.push(raw)
    }
  }
  return {versions, dates}
}

/**
 * 版本与日期只取文档自己印出来的内容：优先 Revision History 表里最后一个版本及其日期，
 * 表被水印打散/缺列时退回首页页眉与版权页的标注。两处都没有就返回 null，
 * 由调用方决定不入库——不用文件时间、下载水印时间戳或猜测值填 required 字段。
 */
export function parseDatasheetMeta(text: string): DatasheetMeta {
  const lines = stripWatermark(text)
  const titleLine = lines.find((l) => /datasheet/i.test(l) && /[A-Z][A-Z0-9]{5,}/.test(l))?.trim() ?? null
  const counts = dateOccurrences(lines)

  const table: {versions: string[]; dates: string[]} = {versions: [], dates: []}
  for (let i = 0; i < lines.length; i++) {
    if (!tableAnchor(lines[i])) continue
    const found = collectVersionsAndDates(lines.slice(i + 1, i + 15), counts)
    table.versions.push(...found.versions)
    table.dates.push(...found.dates)
  }

  const front = collectVersionsAndDates(lines.slice(0, 20), counts)
  /* 页眉标的版本与表末行都可能是最新的：列被水印打散时表里只剩最早的一行
     （FLXC2002G 页眉 1.2、表格里只剩 1.0），所以取两处印出版本里最高的那个。 */
  const allVersions = [...table.versions, ...front.versions]
  const highest = allVersions.length ? allVersions.reduce((a, b) => (compareVersion(a, b) >= 0 ? a : b)) : null

  const tableDate = table.dates.length ? isoDate(table.dates[table.dates.length - 1]!) : null
  const frontDate = front.dates.length ? isoDate(front.dates[front.dates.length - 1]!) : null
  const releasedAt = tableDate ?? frontDate

  return {
    version: highest ? `Rev ${highest}` : null,
    releasedAt,
    releasedAtSource: releasedAt ? (tableDate ? 'revision-history' : 'front-matter') : null,
    titleLine
  }
}

/* PDF 里出现的订货码 token，用于把资料自动关联到库内型号。 */
export function partNumberTokens(text: string): Set<string> {
  return new Set(text.match(/\b[A-Z][A-Z0-9]{5,}(?:-[A-Z0-9]{2,8})?\b/g) || [])
}
