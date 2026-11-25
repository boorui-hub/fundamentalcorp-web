import {isStorageCategory, type StorageCategory} from './product-catalog'
import type {Product} from '@/payload-types'

/* 技术资料分组：只认资料自身标题与它已关联的系列/型号分类，
   标题里没有的信息不参与判断，避免按型号前缀臆测适用范围。 */

export const DOC_GROUPS = ['eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP', 'guide', 'other'] as const
export type DocGroup = (typeof DOC_GROUPS)[number]

export type LibraryDoc = {
  id: number
  title: string
  version?: string | null
  releasedAt?: string
  distribution: 'public' | 'request'
  summary?: string | null
  url?: string | null
  group: DocGroup
  linkedModels: string[]
}

const GUIDE_TITLE = /选型指南|选型手册|产品总览|Selector Guide|Product Catalogue|Catalogue/i
const TITLE_KEYWORDS: Array<[DocGroup, RegExp]> = [
  ['SPI NAND', /SPI\s*NAND/i],
  ['Parallel NAND', /Parallel\s*NAND|PPI\s*NAND/i],
  ['LPDDR', /LPDDR/i],
  ['ePOP', /ePOP/i],
  ['eMMC', /eMMC/i],
  ['UFS', /UFS/i]
]

export function documentGroup(title: string | null | undefined, categories: Array<string | null | undefined>): DocGroup {
  const name = title ?? ''
  if (GUIDE_TITLE.test(name)) return 'guide'
  const scoped = [...new Set(categories.filter(isStorageCategory))]
  if (scoped.length >= 2) return 'guide'
  if (scoped.length === 1) return scoped[0]
  const hit = TITLE_KEYWORDS.find(([, re]) => re.test(name))
  return hit ? hit[0] : 'other'
}

export function sortLibraryDocs(docs: LibraryDoc[]): LibraryDoc[] {
  return [...docs].sort((a, b) => {
    const byGroup = DOC_GROUPS.indexOf(a.group) - DOC_GROUPS.indexOf(b.group)
    if (byGroup !== 0) return byGroup
    return String(b.releasedAt ?? '').localeCompare(String(a.releasedAt ?? ''))
  })
}

export function libraryByGroup(docs: LibraryDoc[]): Array<{group: DocGroup; docs: LibraryDoc[]}> {
  const sorted = sortLibraryDocs(docs)
  const buckets = new Map<DocGroup, LibraryDoc[]>()
  for (const doc of sorted) {
    const list = buckets.get(doc.group)
    if (list) list.push(doc)
    else buckets.set(doc.group, [doc])
  }
  return DOC_GROUPS.filter((group) => buckets.has(group)).map((group) => ({group, docs: buckets.get(group)!}))
}

const lower = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim()
/* 订货码常被用户连着写或省略连字符，因此再比一次去掉符号的紧凑形式。 */
const compact = (value: string) => value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '')

/* 资料搜索：关键词按空格拆分后需全部命中（AND），字段为标题、摘要、版本与覆盖型号。 */
export function searchLibraryDocs(docs: LibraryDoc[], query: string): LibraryDoc[] {
  const tokens = lower(query).split(' ').filter(Boolean)
  if (!tokens.length) return docs
  return docs.filter((doc) => {
    const fields = [doc.title, doc.summary ?? '', doc.version ?? '', doc.linkedModels.join(' ')].map(lower)
    const compactFields = fields.map(compact)
    return tokens.every((token) => {
      if (fields.some((field) => field.includes(token))) return true
      const tight = compact(token)
      return !!tight && compactFields.some((field) => field.includes(tight))
    })
  })
}

/* 资料覆盖的规格型号：显式关联的型号，加上挂系列时该系列下全部在册型号。
   没有料号的型号不参与展示，避免把未确认的记录写成空料号。 */
export function modelNumbersOf(
  linked: {products?: (number | string)[]; series?: (number | string)[]},
  rows: Pick<Product, 'id' | 'modelNumber' | 'series'>[]
): string[] {
  const productIds = new Set((linked.products ?? []).map(String))
  const seriesIds = new Set((linked.series ?? []).map(String))
  const models = new Set<string>()
  for (const row of rows) {
    const model = row.modelNumber?.trim()
    if (!model) continue
    const seriesId = typeof row.series === 'object' && row.series !== null ? String(row.series.id) : undefined
    if (productIds.has(String(row.id)) || (seriesId !== undefined && seriesIds.has(seriesId))) models.add(model)
  }
  return [...models].sort()
}
