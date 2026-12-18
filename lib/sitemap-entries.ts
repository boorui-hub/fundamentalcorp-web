import type {MetadataRoute} from 'next'

export type SitemapSource = {
  slug: string
  updatedAt?: string | Date | null
  isSample?: boolean | null
  noIndex?: boolean | null
}

/* 静态页清单：搜索页是 noindex，不在这里；/products/catalog 与 /products/selection 是筛选入口，值得收录。 */
const STATIC_PATHS = [
  '',
  '/products',
  '/products/catalog',
  '/products/selection',
  '/applications',
  '/documents',
  '/about',
  '/standard-storage',
  '/standard-storage/ssd',
  '/standard-storage/dram',
  '/standard-storage/tf-sd',
  '/partnership',
  '/blog',
  '/inquiry',
  '/privacy',
  '/cookie-policy',
]

function lastModified(value?: string | Date | null) {
  if (!value) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

/* 系列页只有在含至少一个可收录型号时才进 sitemap：
   整条系列都是示例数据时，页面没有可核验内容，不对外宣告。
   系列总览行（recordType=overview）只是目录入口，不算「型号」。 */
export function indexableSeries<T extends {id: number}>(
  series: T[],
  products: Array<{series?: unknown; isSample?: boolean | null; noIndex?: boolean | null; recordType?: string | null}>,
): T[] {
  const covered = new Set<number>()
  for (const product of products) {
    if (product.isSample || product.noIndex || product.recordType === 'overview') continue
    const value = product.series
    if (typeof value === 'number') covered.add(value)
    else if (typeof value === 'object' && value !== null && 'id' in value) covered.add((value as {id: number}).id)
  }
  return series.filter(line => covered.has(line.id))
}

/* 纯函数：取数与排除规则分离，规则本身可单测。lastmod 只写真实修改时间，拿不到就整条省略。 */
export function sitemapEntries({
  base,
  series = [],
  products = [],
  applications = [],
  posts = [],
}: {
  base: string
  series?: SitemapSource[]
  products?: SitemapSource[]
  applications?: SitemapSource[]
  posts?: SitemapSource[]
}): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []
  const seen = new Set<string>()
  const push = (url: string, updatedAt?: string | Date | null) => {
    if (seen.has(url)) return
    seen.add(url)
    const modified = lastModified(updatedAt)
    entries.push(modified ? { url, lastModified: modified } : { url })
  }

  for (const path of STATIC_PATHS) push(base + path)
  for (const item of series) push(`${base}/products/series/${encodeURIComponent(item.slug)}`, item.updatedAt)
  for (const item of products) {
    if (item.isSample || item.noIndex) continue
    push(`${base}/products/${encodeURIComponent(item.slug)}`, item.updatedAt)
  }
  for (const item of applications) {
    if (item.isSample || item.noIndex) continue
    push(`${base}/applications/${encodeURIComponent(item.slug)}`, item.updatedAt)
  }
  for (const item of posts) {
    if (item.isSample) continue
    push(`${base}/blog/${encodeURIComponent(item.slug)}`, item.updatedAt)
  }
  return entries
}
