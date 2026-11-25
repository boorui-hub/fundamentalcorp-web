import type {Application, Product, Series} from '@/payload-types'
import type {CatalogDoc} from '@/templates/contracts'
import {cache} from 'react'
import {modelNumbersOf} from './document-library'
import {cms} from './payload'
import {getServerLocale,type SiteLocale} from './locale'

export type CatalogBundle = {series: Series[]; products: Product[]; documents: CatalogDoc[]}

const idOf = (value: unknown) => (typeof value === 'object' && value !== null && 'id' in value ? (value as {id: number}).id : value)

// 全站级的目录快照：一次渲染里 /products、详情页与导航都会用到同一批数据，用 cache() 保证只查一次。
export const catalogBundle = cache(async (locale?: SiteLocale): Promise<CatalogBundle> => {
  const L = locale ?? await getServerLocale()
  const p = await cms()
  const [seriesRes, documentsRes] = await Promise.all([
    p.find({collection: 'series', overrideAccess: false, where: {publicationStatus: {equals: 'published'}}, sort: 'sortOrder', limit: 60, depth: 1, locale: L}),
    p.find({collection: 'documents', overrideAccess: true, where: {publicationStatus: {equals: 'published'}}, sort: '-releasedAt', limit: 200, depth: 0, locale: L})
  ])
  const products: Product[] = []
  let page = 1, more = true
  while (more) {
    const result = await p.find({collection: 'products', overrideAccess: false, where: {and: [{publicationStatus: {equals: 'published'}}, {recordType: {not_equals: 'overview'}}]}, sort: 'sortOrder', limit: 200, page, depth: 1, locale: L})
    products.push(...result.docs)
    more = result.hasNextPage
    page++
  }
  const documents: CatalogDoc[] = documentsRes.docs.map((doc) => {
    const productIds = (doc.products ?? []).map(idOf).filter((value): value is number => typeof value === 'number')
    const seriesIds = (doc.series ?? []).map(idOf).filter((value): value is number => typeof value === 'number')
    return {
      id: doc.id,
      title: doc.title,
      version: doc.version,
      releasedAt: doc.releasedAt,
      distribution: doc.distribution,
      summary: doc.summary,
      url: doc.distribution === 'public' ? doc.url : null,
      products: productIds,
      series: seriesIds,
      modelNumbers: modelNumbersOf({products: productIds, series: seriesIds}, products)
    }
  })
  return {series: seriesRes.docs, products, documents}
})

export async function documentsFor(product: Product, bundle: CatalogBundle): Promise<CatalogDoc[]> {
  const seriesId = typeof product.series === 'object' && product.series !== null ? product.series.id : undefined
  const merged = bundle.documents.filter(
    (doc) => (doc.products ?? []).includes(product.id) || (typeof seriesId === 'number' && (doc.series ?? []).includes(seriesId))
  )
  const seen = new Set<number>()
  return merged.filter((doc) => !seen.has(doc.id) && !!seen.add(doc.id))
}

export async function siblingsOf(product: Product, bundle: CatalogBundle): Promise<Product[]> {
  const seriesId = typeof product.series === 'object' && product.series !== null ? product.series.id : undefined
  if (typeof seriesId !== 'number') return [product]
  const rows = bundle.products.filter((item) => (typeof item.series === 'object' && item.series !== null ? item.series.id : undefined) === seriesId)
  return rows.length ? rows : [product]
}

export function modelsOfSeries(line: Series, bundle: CatalogBundle): Product[] {
  return bundle.products.filter((item) => typeof item.series === 'object' && item.series !== null && item.series.id === line.id)
}

// 资料可以挂系列（全系列通用）也可以只挂该系列下的某个型号。
export function documentsOfSeries(line: Series, models: Product[], bundle: CatalogBundle): CatalogDoc[] {
  const modelIds = new Set(models.map((model) => String(model.id)))
  return bundle.documents.filter((doc) => (doc.series ?? []).some((id) => String(id) === String(line.id)) || (doc.products ?? []).some((id) => modelIds.has(String(id))))
}

export function scenariosOf(product: Product, applications: Application[]): Application[] {
  const ids = (product.scenarios ?? []).map((value) => (typeof value === 'object' && value !== null ? value.id : value))
  return applications.filter((app) => (product.applications as string[] | undefined)?.includes(String(app.industry ?? '')) || ids.includes(app.id))
}
