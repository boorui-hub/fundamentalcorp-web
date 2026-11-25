/* 公开产品数据：给 AI 抓取器与外部工具用的只读投影。
   只输出可核验的公开字段——不含内部 id、发布状态、示例标记、联系方式、价格与私有资料链接。 */
import type {Product, Series} from '@/payload-types'

export type OpenProduct = {
  slug: string
  url: string
  name: string
  modelNumber: string | null
  category: string | null
  series: {name: string; slug: string; url: string} | null
  capacity: string | null
  interface: string | null
  temperature: string | null
  package: string | null
  description: string | null
  updatedAt: string | null
}

const text = (value: string | null | undefined) => (typeof value === 'string' && value.trim() ? value.trim() : null)

const seriesIdOf = (value: Product['series'] | Series | number | null | undefined): number | null => {
  if (typeof value === 'number') return value
  if (typeof value === 'object' && value !== null && 'id' in value) return (value as {id: number}).id
  return null
}

export function openCatalog({
  origin,
  generatedAt,
  products,
  series,
}: {
  origin: string | null
  generatedAt: string
  products: Product[]
  series: Series[]
}) {
  const link = (path: string) => `${origin ?? ''}${path}`
  const seriesById = new Map(series.map(item => [item.id, item]))

  const rows: OpenProduct[] = products
    /* 系列总览行不是可订型号，机器可读目录里只放真实型号。 */
    .filter(product => product.publicationStatus === 'published' && !product.isSample && !product.noIndex && product.recordType !== 'overview')
    .map(product => {
      const id = seriesIdOf(product.series)
      const line = id === null ? null : seriesById.get(id)
      return {
        slug: product.slug,
        url: link(`/products/${encodeURIComponent(product.slug)}`),
        name: product.name,
        modelNumber: text(product.modelNumber),
        category: text(product.category),
        series: line
          ? {name: line.name, slug: line.slug, url: link(`/products/series/${encodeURIComponent(line.slug)}`)}
          : null,
        capacity: text(product.capacity),
        interface: text(product.interface),
        temperature: text(product.temperature),
        package: text(product.package),
        description: text(product.description),
        updatedAt: text(product.updatedAt),
      }
    })

  return {schemaVersion: '1', generatedAt, count: rows.length, products: rows}
}
