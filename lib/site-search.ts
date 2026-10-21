import type {Where} from 'payload'
import {cms} from './payload'
import {getServerLocale,type SiteLocale} from './locale'
import type {Product, Series, Application, Post} from '@/payload-types'
import {GROUP_LIMIT} from './search-shared'

/* 站内搜索：跨产品型号、产品系列、应用场景与技术文章四组聚合。
   只 like 顶层 text 字段——category / industry 是 select 枚举，
   对枚举列做 like 会触发 PostgreSQL 22P02（与 productWhere 同一道防线）。 */
const SEARCH_FIELDS = {
  products: ['name', 'modelNumber', 'tagline', 'description', 'interface', 'capacity', 'temperature', 'package', 'nandFlash', 'protocol'],
  series: ['name', 'summary', 'description'],
  applications: ['title', 'headline', 'eyebrow', 'description'],
  posts: ['title', 'summary'],
} as const

export type SearchGroupKey = keyof typeof SEARCH_FIELDS
export type SearchItem = {id: string; group: SearchGroupKey; title: string; meta?: string; snippet?: string; href: string; score: number}
export type SearchResults = {q: string; terms: string[]; items: SearchItem[]; counts: Record<SearchGroupKey, number>; total: number}

export const MAX_TERMS = 6
const SNIPPET_RADIUS = 46

export function normalizeSearchQuery(raw: Record<string, unknown>): string {
  const value = Array.isArray(raw.q) ? raw.q[0] : raw.q
  return String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 120)
}

export function searchTerms(q: string): string[] {
  return [...new Set(q.toLowerCase().split(' ').map(t => t.trim()).filter(Boolean))].slice(0, MAX_TERMS)
}

/* 每个检索词都要命中（词间 AND），命中任一字段即可（字段间 OR）。
   这样「车规 AEC-Q100」不会退化成只查整串子串。 */
function whereFor(terms: string[], fields: readonly string[]): Where {
  return {and: terms.map(term => ({or: fields.map(f => ({[f]: {like: term}}))}))}
}

function scoreOf(terms: string[], title: string, ...rest: (string | null | undefined)[]): number {
  const t = title.toLowerCase()
  const others = rest.filter(Boolean).join(' ').toLowerCase()
  let best = 0
  for (const term of terms) {
    let s = 0
    if (t === term) s = 120
    else if (t.startsWith(term)) s = 90
    else if (t.includes(term)) s = 70
    else if (others.includes(term)) s = 40
    best = Math.max(best, s)
  }
  return best
}

/* 摘要取第一个命中词附近的一段，交给视图做高亮；命中在开头时不前置省略号。 */
function snippetOf(terms: string[], source?: string | null): string | undefined {
  const text = String(source ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return undefined
  const lower = text.toLowerCase()
  let at = -1
  for (const term of terms) {
    const i = lower.indexOf(term)
    if (i >= 0 && (at < 0 || i < at)) at = i
  }
  if (at < 0) return text.length > SNIPPET_RADIUS * 2 ? text.slice(0, SNIPPET_RADIUS * 2) + '…' : text
  let from = Math.max(0, at - 16)
  let to = Math.min(text.length, at + SNIPPET_RADIUS * 2)
  /* 两端都回退/前进到词边界：从中间截断型号（FEMDME016G → 6G-A8A43）
     或英文单词（read/write → read/wr）都像乱码。 */
  while (from > 0 && !/\s/.test(text[from - 1])) from--
  if (to < text.length) {
    const nextSpace = text.indexOf(' ', to)
    if (nextSpace > -1 && nextSpace - to <= 20) to = nextSpace
  }
  return (from > 0 ? '…' : '') + text.slice(from, to) + (to < text.length ? '…' : '')
}

export async function siteSearch(q: string, locale?: SiteLocale): Promise<SearchResults> {
  const L = locale ?? await getServerLocale()
  /* 越南语内容还没录入（与 pageCopy 同一批），检索先落到英文字段，
     否则 vi 站对任何关键词都返回 0 条。 */
  const contentLocale: SiteLocale = L === 'vi' ? 'en' : L
  const terms = searchTerms(q)
  const empty: SearchResults = {q, terms, items: [], counts: {products: 0, series: 0, applications: 0, posts: 0}, total: 0}
  if (!terms.length) return empty
  const p = await cms()
  const [products, series, applications, posts] = await Promise.all([
    p.find({collection: 'products', overrideAccess: false, where: whereFor(terms, SEARCH_FIELDS.products), limit: 60, sort: 'sortOrder', locale: contentLocale}),
    p.find({collection: 'series', overrideAccess: false, where: whereFor(terms, SEARCH_FIELDS.series), limit: 40, sort: 'sortOrder', locale: contentLocale}),
    p.find({collection: 'applications', overrideAccess: false, where: whereFor(terms, SEARCH_FIELDS.applications), limit: 40, sort: 'sortOrder', locale: contentLocale}),
    p.find({collection: 'posts', overrideAccess: false, where: whereFor(terms, SEARCH_FIELDS.posts), limit: 40, sort: ['_order', '-publishedAt'], locale: contentLocale}),
  ])

  const items: SearchItem[] = []
  const push = (group: SearchGroupKey, id: number | string, title: string, href: string, score: number, meta?: string, snippet?: string) => {
    if (score > 0) items.push({id: `${group}:${id}`, group, title, meta, snippet, href, score})
  }

  for (const d of products.docs as Product[]) {
    const meta = [d.category, d.capacity, d.interface, d.temperature].filter(Boolean).join(' · ')
    push('products', d.id, String(d.name ?? ''), `/products/${d.slug}`, scoreOf(terms, String(d.name ?? ''), d.modelNumber, d.tagline, d.description, d.interface, d.capacity, d.package), meta, snippetOf(terms, [d.modelNumber, d.tagline, d.description].filter(Boolean).join(' — ')))
  }
  for (const d of series.docs as Series[]) {
    push('series', d.id, String(d.name ?? ''), `/products/series/${d.slug}`, scoreOf(terms, String(d.name ?? ''), d.summary, d.description, d.category), d.category, snippetOf(terms, [d.summary, d.description].filter(Boolean).join(' — ')))
  }
  for (const d of applications.docs as Application[]) {
    const title = String(d.title ?? '') || String(d.headline ?? '')
    push('applications', d.id, title, `/applications/${d.slug}`, scoreOf(terms, title, d.headline, d.eyebrow, d.description), d.industry ?? undefined, snippetOf(terms, [d.headline, d.description].filter(Boolean).join(' — ')))
  }
  for (const d of posts.docs as Post[]) {
    push('posts', d.id, String(d.title ?? ''), `/blog/${d.slug}`, scoreOf(terms, String(d.title ?? ''), d.summary), d.category ?? undefined, snippetOf(terms, d.summary))
  }

  items.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, L === 'en' ? 'en' : undefined))

  const counts = {products: 0, series: 0, applications: 0, posts: 0} as Record<SearchGroupKey, number>
  for (const item of items) counts[item.group] += 1
  const order: SearchGroupKey[] = ['products', 'series', 'applications', 'posts']
  const limited = order.flatMap(key => items.filter(i => i.group === key).slice(0, GROUP_LIMIT))

  return {q, terms, items: limited, counts, total: items.length}
}
