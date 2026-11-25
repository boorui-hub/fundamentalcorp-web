/* 从 FORESEE/Longsys 官方规格书的 pdftotext -layout 文本里取参数。
   只认文档印出来的字面量：取不到就留空，绝不按容量前缀、系列默认值或行业惯例补数。

   三条防错约束（都来自实际文档）：
   1. 料号被水印逐字符塞进每一页页眉，所以「料号出现在某行」不等于那行是数据行；
      必须再加上表格列的特征（字节数 / 容量单位 / FBGA / 温度 / Mbps）才当候选行。
   2. family 文档一份 PDF 承载两个料号（web/family/A__B.pdf），两者的温度、封装可能不同。
      所以先在候选行 ±1 行窗口里取值；窗口取不到时，只有全文对该字段只印出**一种**值才敢填，
      印出两种就判为歧义、留空，交给人工。
   3. 兜底匹配也必须先确认这份文档真的承载该料号（hasDataRow），否则三星/美光的号会被
      错认成 FORESEE 选型手册里的某一行。 */

export type SpecField =
  | 'capacity'
  | 'interface'
  | 'protocol'
  | 'temperature'
  | 'package'
  | 'voltage'
  | 'dimensions'
  | 'dataRate'
  | 'bitWidth'

export type SpecHit = {value: string; line: string}
export type SpecExtract = Partial<Record<SpecField, SpecHit>>

const MARKETING_GB = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048]

/* 文档「CapacityBytes」列（如 31,037,849,600）换成官方 Density 标称值（32GB）：
   取最接近的标称容量，并要求比值落在 0.75~1.33 之间，超出就当作读错了、返回 null。 */
export function marketingSize(bytes: number): string | null {
  if (!Number.isFinite(bytes) || bytes < 1e6) return null
  let best: number | undefined
  let bestGap = Number.POSITIVE_INFINITY
  for (const gb of MARKETING_GB) {
    const gap = Math.abs(bytes - gb * 1e9)
    if (gap < bestGap) {
      bestGap = gap
      best = gb
    }
  }
  if (!best) return null
  const ratio = bytes / (best * 1e9)
  return ratio >= 0.75 && ratio <= 1.33 ? `${best}GB` : null
}

export function compact(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

const looksLikeDataRow = (line: string): boolean =>
  /\d{9,}/.test(line.replace(/,/g, '')) ||
  /\b\d+(?:\.\d+)?\s*(?:GB|Gb|MB|Mb)\b/.test(line) ||
  /FBGA|WSON/i.test(line) ||
  /-?\d{2,3}\s*°?\s*C?\s*~\s*\+?\d{2,3}/.test(line) ||
  /\d{4,5}\s*Mbps/i.test(line)

/** 全文里该料号出现的行数。单颗料的规格书会在页眉、订货表、封装图里反复印同一个码，
   ≥2 行说明这份文档就是围绕它出的；选型手册只在清单里提一次的不算。 */
export function mentionCount(text: string, modelNumber: string): number {
  const target = compact(modelNumber)
  if (target.length < 5) return 0
  return text.replace(/\r/g, '').split('\n').reduce((n, line) => (compact(line).includes(target) ? n + 1 : n), 0)
}

/** 这份文档是否真的承载该料号（有带表格列特征的行），而不是正文顺口提到。 */
export function hasDataRow(text: string, modelNumber: string): boolean {
  return rowIndexes(text.replace(/\r/g, '').split('\n'), modelNumber).length > 0
}

const CODE_SHAPED = /[A-Z0-9]{7,}-[A-Z0-9]{2,}/g
function carriesOtherCode(line: string, modelNumber: string): boolean {
  const target = compact(modelNumber)
  return (line.toUpperCase().match(CODE_SHAPED) ?? []).some((token) => compact(token) !== target && compact(token).length >= 8)
}

/* 料号所在行 ±1；但剔除出现「别的料号形状」的行（表格里相邻订货码各占一行），
   合并单元格的续行（200ball FBGA、max）没有料号，保留。 */
function windowAround(lines: string[], indexes: number[], modelNumber: string, span = 1): string[] {
  const picked = new Set<number>()
  for (const index of indexes) {
    for (let i = index - span; i <= index + span; i++) {
      if (i < 0 || i >= lines.length) continue
      if (i !== index && carriesOtherCode(lines[i], modelNumber)) continue
      picked.add(i)
    }
  }
  return [...picked].sort((a, b) => a - b).map((i) => lines[i])
}

/* 候选数据行：整行压缩后含料号，且带表格列特征。 */
function rowIndexes(lines: string[], modelNumber: string): number[] {
  const target = compact(modelNumber)
  if (target.length < 5) return []
  return lines.reduce<number[]>((picked, line, index) => {
    if (compact(line).includes(target) && looksLikeDataRow(line)) picked.push(index)
    return picked
  }, [])
}

const clean = (value: string): string => value.replace(/\s+/g, ' ').trim()

/** 一个作用域里只印出一种值才返回；两种以上判为歧义，宁可不填。
   normalize 用来抹平 "2.7V ~ 3.6V" 与 "2.7V~3.6V" 这种排版差异。 */
function uniqueIn(scope: string[], pattern: RegExp, group = 1, normalize?: (value: string) => string): SpecHit | undefined {
  const values = new Map<string, string>()
  for (const line of scope) {
    for (const raw of line.matchAll(pattern)) {
      const value = clean(raw[group] ?? raw[0])
      if (!value) continue
      const key = normalize ? normalize(value) : value
      if (!values.has(key)) values.set(key, clean(line))
    }
  }
  if (values.size !== 1) return undefined
  const [key, line] = [...values][0]
  return {value: key, line}
}

function pick(scope: string[], patterns: RegExp[]): SpecHit | undefined {
  for (const pattern of patterns) {
    const hit = uniqueIn(scope, pattern)
    if (hit) return hit
  }
  return undefined
}

/** uniqueIn 的宽松版：把去重后的候选值连同出处行都交出去，由调用方判断能不能用。 */
function distinctOf(scope: string[], pattern: RegExp, normalize?: (value: string) => string): Array<{value: string; line: string}> {
  const values = new Map<string, string>()
  for (const line of scope) {
    for (const raw of line.matchAll(pattern)) {
      const value = clean(raw[1] ?? raw[0])
      if (!value) continue
      const key = normalize ? normalize(value) : value
      if (!values.has(key)) values.set(key, clean(line))
    }
  }
  return [...values].map(([value, line]) => ({value, line}))
}

/* 跨行才印得出来的排版（Density 单独一行、Operation (…)）用 joined 文本匹配，
   但出处一律回指到真正包含该值的那一行，别把整篇文档当证据。 */
function lineHolding(lines: string[], needle: string): string {
  return clean(lines.find((line) => line.includes(needle)) ?? needle)
}

/* 压缩字符串只用来定位料号（水印会把字挤成 FEMDNN032G-C9A5532GB29.14GB），
   取值一律回到原始行，保留 512Mb / 32GB 的大小写。 */
function packedLine(line: string): {packed: string; starts: number[]} {
  const chars: string[] = []
  const starts: number[] = []
  for (let i = 0; i < line.length; i++) {
    const ch = line[i].toUpperCase()
    if (/[A-Z0-9]/.test(ch)) {
      chars.push(ch)
      starts.push(i)
    }
  }
  return {packed: chars.join(''), starts}
}

const CAPACITY_RIGHT_AFTER_CODE = /^(\d+(?:\.\d+)?\s*(?:GB|Gb|MB|Mb))/

/* 订货表的表头（Part Number | Capacity | User Area | Package Size …）。 */
const ORDERING_HEADER = /Part Number\s+Capacity/i
const ORDERING_BLOCK_END = /Everything for Memory|Longsys Copyright|^Table \d+|^\d+(?:\.\d+)*\s+\S|^\s*2\s+\w+ Specifications/i

/* 只在订货表内取值：文档里还有 Table 20 IDA Maximum Size 这类「料号后面印别的数量」的表
   （FEMDNN064G-C9A61 在 IDA 表里对着 19GB），全文找会撞上。 */
function orderingRows(lines: string[]): string[] {
  const rows: string[] = []
  lines.forEach((line, index) => {
    if (!ORDERING_HEADER.test(line)) return
    for (let i = index + 1; i < lines.length && i < index + 30; i++) {
      if (ORDERING_BLOCK_END.test(lines[i])) break
      rows.push(lines[i])
    }
  })
  return rows
}

/* 订货表把容量印在料号的右邻列：`FEMDNN064G-C9A61   64GB   116.48GB`。
   同行的 116.48GB 是 User Area、邻行还有 128GB/256GB，窗口规则只会判成歧义；
   紧挨料号的那一个值才是这一行的容量。同一料号在表里给出两个值就当读错，不填。 */
function capacityOnCodeLine(scope: string[], modelNumber: string): SpecHit | undefined {
  const target = compact(modelNumber)
  if (target.length < 5) return undefined
  const values = new Map<string, SpecHit>()
  for (const line of scope) {
    const {packed, starts} = packedLine(line)
    const at = packed.indexOf(target)
    if (at < 0 || at + target.length >= starts.length) continue
    const rest = line.slice(starts[at + target.length])
    const matched = CAPACITY_RIGHT_AFTER_CODE.exec(rest)
    if (!matched) continue
    const key = compact(matched[1])
    if (!values.has(key)) values.set(key, {value: clean(matched[1]), line: clean(line)})
  }
  if (values.size !== 1) return undefined
  return [...values.values()][0]
}

function capacityOf(window: string[], lines: string[], modelNumber: string): SpecHit | undefined {
  const ownRow = capacityOnCodeLine(orderingRows(lines), modelNumber)
  if (ownRow) return ownRow
  const bytes = uniqueIn(window, /(\d{1,3}(?:,\d{3}){2,})/g)
  if (bytes) {
    const size = marketingSize(Number(bytes.value.replace(/,/g, '')))
    if (size) return {value: size, line: bytes.line}
  }
  const printed = pick(window, [/\b(\d+(?:\.\d+)?\s*(?:GB|Gb|MB|Mb))\b/g])
  if (printed) return printed
  const joined = lines.join('\n')
  const density = joined.match(/Density\s*\n\s*(\d+(?:\.\d+)?\s*(?:GB|Gb|MB|Mb)\b)/)
  if (density) return {value: clean(density[1]), line: lineHolding(lines, density[1])}
  /* LPDDR 订货表把 Density 印成表头、16Gb 落在下一行的行中，窗口取不到；
     全篇只出现一种密度时才敢用这个兜底，两种以上一律留空。 */
  return uniqueIn(lines, /\b(\d+(?:\.\d+)?\s*(?:GB|Gb|MB|Mb))\b/g)
}

/* 只取 Operation 那一档；Storage 是仓储温度，不能当工作温度。
   标签与区间必须印在同一行才配得上对（LPDDR 规格书值先印、标签后印，取不到就留空）。
   两道否决，都来自官方文档里的真实排版问题：
   1) 同一份文档给 Operation 印出两个区间——FEMDNNxxxG-C9C76 正文 -20°C ~ +70°C、
      表格 -25 ~ +70°C，文档自相矛盾，挑哪个都是猜，留空交人工。
   2) Operation 档反而比 Storage 档宽——FEMDNNxxG-A3A55 的温度表在 pdftotext 里标签列
      与数值列错开一行，Operation 正对着 Storage 的 -40~+85；仓储范围只会 ≥ 工作范围，
      反过来了就说明这行配对不可信。 */
const OPERATION_LABELLED = /\bOperation\b\s*:?\s*(-?\d{2,3})\s*°?\s*C?\s*(?:~|to)\s*\+?(\d{2,3})\s*°\s*C/
const STORAGE_LABELLED = /\bStorage\b\s*:?\s*(-?\d{2,3})\s*°?\s*C?\s*(?:~|to)\s*\+?(\d{2,3})\s*°\s*C/

function labelledOperationOf(lines: string[]): {hit?: SpecHit; veto: boolean} {
  const ranges = new Map<string, {hit: SpecHit; min: number; max: number}>()
  const storage: Array<{min: number; max: number}> = []
  for (const line of lines) {
    const op = line.match(OPERATION_LABELLED)
    if (op && !STORAGE_LABELLED.test(line)) {
      const key = `${op[1]}~${op[2]}`
      if (!ranges.has(key)) {
        ranges.set(key, {
          hit: {value: `${op[1]}°C ~ +${op[2]}°C`, line: clean(line)},
          min: Number(op[1]),
          max: Number(op[2]),
        })
      }
    }
    const sto = line.match(STORAGE_LABELLED)
    if (sto) storage.push({min: Number(sto[1]), max: Number(sto[2])})
  }
  if (ranges.size === 0) return {veto: false}
  if (ranges.size > 1) return {veto: true}
  const [operation] = [...ranges.values()]
  if (storage.some((range) => range.min > operation.min || range.max < operation.max)) return {veto: true}
  return {hit: operation.hit, veto: false}
}

function temperatureOf(window: string[], lines: string[]): SpecHit | undefined {
  const labelled = labelledOperationOf(lines)
  if (labelled.veto) return undefined
  if (labelled.hit) return labelled.hit
  const scoped = uniqueIn(window, /(-?\d{2,3}\s*°?\s*C?\s*~\s*\+?\d{2,3}\s*°?\s*C)/g)
  if (scoped) {
    const matched = scoped.value.match(/(-?\d{2,3})\s*°?\s*C?\s*~\s*\+?(\d{2,3})/)
    if (matched) return {value: `${matched[1]}°C ~ ${matched[2]}°C`, line: scoped.line}
  }
  const opLines = lines.filter((line) => /\bOperation\s*\(\s*-?\d+\s*~\s*\+?\d+\s*\)/.test(line))
  const distinct = new Set(opLines.map((line) => line.match(/\bOperation\s*\(\s*(-?\d+)\s*~\s*\+?(\d+)\s*\)/)?.[0]))
  if (distinct.size !== 1) return undefined
  const op = opLines[0].match(/\bOperation\s*\(\s*(-?\d+)\s*~\s*\+?(\d+)\s*\)/)
  if (!op) return undefined
  return {value: `${op[1]}°C ~ +${op[2]}°C`, line: clean(opLines[0])}
}

function packageOf(window: string[], lines: string[]): SpecHit | undefined {
  const balls = uniqueIn(window, /(\d{2,3})\s*(?:ball\s*)?FBGA/gi) ?? uniqueIn(lines, /(\d{2,3})\s*ball\s*FBGA/gi)
  if (balls) return {value: `FBGA${balls.value}`, line: balls.line}
  const wson = uniqueIn(window, /(\d{1,2}-WSON\s*\([^)]*\))/gi) ?? uniqueIn(lines, /(\d{1,2}-WSON\s*\([^)]*\))/gi)
  if (wson) return {value: wson.value.replace(/\s+/g, ' '), line: wson.line}
  return pick(window, [/((?:T|L)FBGA[^\n]{0,10}\d{2,3}[^\n]{0,6})/gi])
}

function voltageOf(window: string[], lines: string[]): SpecHit | undefined {
  const scope = [...window, ...lines]
  const dash = (value: string): string => value.replace(/\s*-\s*/g, '-').replace(/\s+/g, '')
  // VCC(NAND) 与 VCCQ(Controller) 在文档里分属两行，各自必须全篇只印一种值才敢拼。
  const vcc = distinctOf(scope, /V\s*c\s*c\s*\(\s*NAND\s*\)\s*:?\s*([\d.]+\s*[-~]\s*[\d.]+\s*V)/gi, dash)
  const vccq = distinctOf(scope, /V\s*c\s*c\s*q\s*\(\s*Controller\s*\)\s*:?\s*((?:[\d.]+\s*-\s*[\d.]+V)(?:\s*\/\s*(?:[\d.]+\s*-\s*[\d.]+V))*)/gi)
  if (vcc.length === 1) {
    const suffix = vccq.length === 1 ? ` / VCCQ ${clean(vccq[0].value).replace(/\s*-\s*/g, '-')}` : ''
    return {value: `VCC ${dash(vcc[0].value)}${suffix}`, line: `${vcc[0].line}${vccq.length === 1 ? ` ${vccq[0].line}` : ''}`.slice(0, 160)}
  }
  const squeeze = (value: string): string => value.replace(/\s+/g, '')
  const single =
    uniqueIn(window, /(\d\.\d+\s*V\s*[~\-]\s*\d\.\d+\s*V)/g, 1, squeeze) ?? uniqueIn(lines, /(\d\.\d+\s*V\s*[~\-]\s*\d\.\d+\s*V)/g, 1, squeeze)
  if (single) return single
  const rails =
    uniqueIn(window, /((?:\d\.\d+V\s*\/\s*){1,}\d\.\d+V(?:\s*or\s*\d\.\d+V)?)/g, 1, squeeze) ??
    uniqueIn(lines, /((?:\d\.\d+V\s*\/\s*){1,}\d\.\d+V(?:\s*or\s*\d\.\d+V)?)/g, 1, squeeze)
  return rails
}

function dimensionsOf(window: string[]): SpecHit | undefined {
  const hit = uniqueIn(window, /(\d+(?:\.\d+)?\s*[x*×]\s*\d+(?:\.\d+)?\s*[x*×]\s*\d+(?:\.\d+)?)/g)
  if (!hit) return undefined
  return {value: `${hit.value.replace(/\s*[x*×]\s*/g, '*')} mm`, line: hit.line}
}

function dataRateOf(window: string[], lines: string[]): SpecHit | undefined {
  const scope = [...window, ...lines]
  const mbps = uniqueIn(scope, /(\d{4,5}\s*Mbps)/g, 1, (value) => value.replace(/\s+/g, ''))
  if (mbps) return mbps
  const upTo = uniqueIn(scope, /up to\s*(\d+\s*MB\/s)/gi, 1, (value) => value.replace(/\s+/g, ''))
  return upTo
}

function interfaceOf(window: string[], lines: string[]): SpecHit | undefined {
  const scope = [...window, ...lines]
  const text = scope.join('\n')
  if (/LPDDR4X/i.test(text) && /LPDDR4\b/i.test(text)) {
    const line = scope.find((entry) => /LPDDR4/.test(entry)) ?? ''
    return {value: 'LPDDR4/LPDDR4X', line: clean(line)}
  }
  const lp = uniqueIn(scope, /(LPDDR[45]X?)/g)
  if (lp) return lp
  const timing = uniqueIn(scope, /\((HS\d{2,3})\)/g)
  if (timing) return timing
  if (/x1, x2, x4/i.test(text) || /Serial Peripheral Interface \(SPI\)/i.test(text)) {
    const line = scope.find((entry) => /x1, x2, x4|Serial Peripheral Interface/i.test(entry)) ?? ''
    return {value: 'SPI (x1/x2/x4)', line: clean(line)}
  }
  return uniqueIn(scope, /(HS-\w?\d+)/g)
}

function protocolOf(lines: string[]): SpecHit | undefined {
  return (
    uniqueIn(lines, /JEDEC standard\s+(eMMC\s*[\d.]+)/gi) ??
    uniqueIn(lines, /(eMMC\s*[\d.]+)\s+specification compatibility/gi) ??
    uniqueIn(lines, /JEDEC\s+(UFS\s*[\d.]+)/gi) ??
    uniqueIn(lines, /\b(UFS\s*version\s*[\d.]+)/gi) ??
    uniqueIn(lines, /\b(UFS\s*\d\.\d+)\b/gi)
  )
}

function bitWidthOf(window: string[], lines: string[]): SpecHit | undefined {
  const scope = [...window, ...lines]
  // 贪婪到最后一个 bit/bits，否则 "1 bit (default), 4 bits, 8 bits" 会被截成 "1 bit"。
  const bus = uniqueIn(scope, /Data bus width:\s*((?:.+)?bits?)/gi)
  if (bus) return {value: clean(bus.value), line: bus.line}
  if (/x1, x2, x4/i.test(scope.join('\n'))) {
    const line = scope.find((entry) => /x1, x2, x4/i.test(entry)) ?? ''
    return {value: 'x1, x2, x4', line: clean(line)}
  }
  return uniqueIn(window, /\b(\d{1,2})-bit\b/gi)
}

/** 输入规格书全文（pdftotext -layout，latin1 解码）与该文档承载的料号，返回有印证的字段与出处行。 */
export function extractSpecs(text: string, modelNumber: string): SpecExtract {
  const lines = text.replace(/\r/g, '').split('\n')
  const window = windowAround(lines, rowIndexes(lines, modelNumber), modelNumber)
  const hit: SpecExtract = {}
  const set = (field: SpecField, value?: SpecHit) => {
    if (value && clean(value.value)) hit[field] = {value: clean(value.value), line: clean(value.line)}
  }
  set('capacity', capacityOf(window, lines, modelNumber))
  set('interface', interfaceOf(window, lines))
  set('protocol', protocolOf(lines))
  set('temperature', temperatureOf(window, lines))
  set('package', packageOf(window, lines))
  set('voltage', voltageOf(window, lines))
  set('dimensions', dimensionsOf(window))
  set('dataRate', dataRateOf(window, lines))
  set('bitWidth', bitWidthOf(window, lines))
  return hit
}

/** 齐到什么程度才谈得上发布：容量/接口/温度/封装四项缺一不可，其余留空不算缺。 */
export const REQUIRED_SPEC_FIELDS: SpecField[] = ['capacity', 'interface', 'temperature', 'package']

export function missingRequiredFields(extract: SpecExtract): SpecField[] {
  return REQUIRED_SPEC_FIELDS.filter((field) => !extract[field]?.value)
}
