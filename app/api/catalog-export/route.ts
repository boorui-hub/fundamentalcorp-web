import ExcelJS from 'exceljs'
import {cms} from '@/lib/payload'
import {publicOrigin} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {DEFAULT_SPEC_COLUMNS, resolveSpecCell, type SpecColumn} from '@/lib/product-catalog'
import type {Product, Series} from '@/payload-types'

const BRAND_RED = 'FFC8102E'
const MAX_ROWS = 200

const isIdArray = (value: unknown): value is number[] => Array.isArray(value) && value.every((item) => typeof item === 'number' && Number.isSafeInteger(item))

const displayWidth = (value: string) => {
  let width = 0
  for (const char of value) width += /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(char) ? 2 : 1
  return width
}

const sheetName = (value: string) => value.replace(/[/\\?*\[\]:]/g, '-').slice(0, 31) || 'Selection'

const columnsOf = (line?: Series): SpecColumn[] =>
  line?.tableColumns?.length ? line.tableColumns.map((column) => ({label: column.label, source: column.source})) : DEFAULT_SPEC_COLUMNS

// 与静态原型一致：导出真正的 xlsx 工作簿（品牌页眉 + Download Dated + 冻结表头 + AutoFilter + Product Info 工作表）。
export async function POST(req: Request) {
  let payloadIds: unknown
  try {
    payloadIds = (await req.json())?.ids
  } catch {
    return new Response('请求格式不正确', {status: 400})
  }
  if (!isIdArray(payloadIds) || !payloadIds.length) return new Response('请选择要导出的型号', {status: 400})

  const locale = await getServerLocale()
  const p = await cms()
  const {docs} = await p.find({collection: 'products', overrideAccess: false, depth: 1, where: {id: {in: payloadIds.slice(0, MAX_ROWS)}}, limit: MAX_ROWS, sort: 'sortOrder', locale})
  const products = docs as Product[]
  if (!products.length) return new Response('没有可导出的已发布型号', {status: 404})

  const seriesValues = products.map((product) => product.series).filter((value): value is Series => !!value && typeof value === 'object')
  const line = seriesValues[0]
  const columns = columnsOf(line)
  const origin = publicOrigin() || 'https://www.fundamentalcorp.com'
  const now = new Date()
  const dated = `${now.getFullYear()}. ${String(now.getMonth() + 1).padStart(2, '0')}. ${String(now.getDate()).padStart(2, '0')}`

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'FORESEE Selection Catalog'
  workbook.created = now

  const data = workbook.addWorksheet(sheetName(line?.name || 'FORESEE Selection'), {views: [{state: 'frozen', ySplit: 3}], pageSetup: {fitToPage: true, fitToWidth: 1}})
  const headers = [...columns.map((column) => column.label), 'Datasheet', 'Page URL']
  const lastColumn = headers.length

  // 标题与日期同行：merge 只覆盖到最后一列之前，否则 ExcelJS 会把日期写进 A1 这个合并主格。
  data.mergeCells(1, 1, 1, Math.max(1, lastColumn - 1))
  const brand = data.getCell('A1')
  brand.value = `${line?.name || 'FORESEE'} · Selection List`
  brand.font = {bold: true, size: 16, color: {argb: BRAND_RED}, underline: true}
  brand.alignment = {horizontal: 'left', vertical: 'middle'}
  data.getRow(1).height = 26

  data.getCell(1, lastColumn).value = `Download Dated: ${dated}`
  data.getCell(1, lastColumn).alignment = {horizontal: 'right', vertical: 'middle'}
  data.getCell(1, lastColumn).font = {size: 10, color: {argb: 'FF64748B'}}

  const headerRow = data.getRow(3)
  headerRow.values = headers
  headerRow.eachCell((cell) => {
    cell.font = {bold: true, color: {argb: 'FFFFFFFF'}}
    cell.fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: BRAND_RED}}
    cell.alignment = {horizontal: 'center', vertical: 'middle', wrapText: true}
    cell.border = {top: {style: 'thin'}, left: {style: 'thin'}, bottom: {style: 'thin'}, right: {style: 'thin'}}
  })
  headerRow.height = 22

  const docsOf = await documentsFor(p, products, locale)
  for (const product of products) {
    const docs = docsOf(product)
    const row = data.addRow([...columns.map((column) => resolveSpecCell(product, column.source) || '-'), docs.map((doc) => `${doc.title} ${doc.version}`.trim()).join(' / ') || 'On request', `${origin}/products/${encodeURIComponent(product.slug)}`])
    row.eachCell((cell) => {
      cell.alignment = {horizontal: 'left', vertical: 'middle'}
      cell.border = {bottom: {style: 'hair', color: {argb: 'FFE2E8F0'}}}
    })
  }

  const noteRow = data.addRow(['For all purchase related inquiries, please contact our regional office or agent.'])
  noteRow.font = {size: 10, color: {argb: 'FF94A3B8'}}
  const copyrightRow = data.addRow(['Copyright© FORESEE Storage (Longsys). All Rights Reserved.'])
  copyrightRow.font = {size: 10, color: {argb: 'FF94A3B8'}}

  data.autoFilter = {from: {row: 3, column: 1}, to: {row: 3, column: lastColumn}}
  data.columns?.forEach((column, index) => {
    let width = displayWidth(String(column.header ?? headers[index] ?? ''))
    data.getColumn(index + 1).eachCell({includeEmpty: false}, (cell) => {
      const value = cell.value
      if (value !== null && value !== undefined) width = Math.max(width, displayWidth(String(value)))
    })
    column.width = Math.min(60, Math.max(12, width + 2))
  })

  const info = workbook.addWorksheet('Product Info')
  const rows: [string, string][] = [
    ['Series', line?.name ?? '-'],
    ['Category', products[0]?.category ?? '-'],
    ['Summary', line?.summary ?? '-'],
    ['Description', line?.description ?? '-'],
    ['Advantages', (line?.advantages ?? []).map((item) => item.text).join(' | ') || '-'],
    ['Applications', (line?.applications ?? []).map((item) => item.label).join(' | ') || '-'],
    ['Compatible Platforms', (line?.platforms ?? []).map((item) => (item.vendor ? `${item.name} (${item.vendor})` : item.name)).join(' | ') || '-'],
    ['Models Exported', String(products.length)],
    ['Source URL', `${origin}/products${line ? `?series=${encodeURIComponent(line.slug)}` : ''}`],
    ['Exported At', now.toISOString()],
  ]
  for (const [key, value] of rows) {
    const row = info.addRow([key, value])
    row.getCell(1).font = {bold: true}
    row.getCell(2).alignment = {wrapText: true, vertical: 'top'}
  }
  info.getColumn(1).width = 24
  info.getColumn(2).width = 96

  const buffer = await workbook.xlsx.writeBuffer()
  // HTTP 头只允许 ByteString：文件名一律用 ASCII 的系列 slug，中文名会直接 500。
  const filename = `FORESEE-${(line?.slug || 'selection').toLowerCase().replace(/[^a-z0-9-]/g, '-')}-selection.xlsx`
  return new Response(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store'
    }
  })
}

// 资料既可能挂型号也可能挂系列，一次查回所选型号与其系列的全部资料再按行分配。
const idOf = (value: unknown) => (typeof value === 'object' && value !== null && 'id' in value ? (value as {id: number}).id : value)

async function documentsFor(p: Awaited<ReturnType<typeof cms>>, products: Product[], locale: Awaited<ReturnType<typeof getServerLocale>>) {
  const seriesIds = [...new Set(products.map((product) => (typeof product.series === 'object' && product.series !== null ? product.series.id : undefined)).filter((id): id is number => typeof id === 'number'))]
  const or = [...products.map((product) => ({products: {contains: product.id}})), ...seriesIds.map((id) => ({series: {contains: id}}))]
  const {docs} = await p.find({collection: 'documents', overrideAccess: true, depth: 0, limit: 200, where: {and: [{publicationStatus: {equals: 'published'}}, {or}]}, locale})
  return (product: Product) => {
    const seriesId = typeof product.series === 'object' && product.series !== null ? product.series.id : undefined
    return docs
      .filter((doc) => (doc.products ?? []).some((value) => idOf(value) === product.id) || (typeof seriesId === 'number' && (doc.series ?? []).some((value) => idOf(value) === seriesId)))
      .map((doc) => ({title: doc.title, version: doc.version ?? ''}))
  }
}
