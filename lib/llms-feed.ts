/* 三个 llms.txt 出口共用的取数与渲染：路由只声明语言，避免三份重复取数代码。
   非纯函数（读 CMS），不进单测，由 scripts/verify-seo-geo.ts 对本地实例断言。 */
import {catalogBundle} from './catalog-bundle'
import {siteApplications} from './site-data'
import {siteMeta} from './locale'
import {publicOrigin} from './seo'
import {pageCopy} from './page-copy'
import {llmsText, type LlmsLocale, type LlmsModel} from './llms'

export async function llmsFeed(locale: LlmsLocale) {
  const [bundle, applications] = await Promise.all([catalogBundle(locale), siteApplications(locale)])
  const meta = siteMeta(locale)
  const modelsBySeries = new Map<number, LlmsModel[]>()
  for (const product of bundle.products) {
    if (product.isSample || product.noIndex) continue
    const id = typeof product.series === 'object' && product.series !== null ? product.series.id : typeof product.series === 'number' ? product.series : null
    if (id === null) continue
    const list = modelsBySeries.get(id) ?? []
    list.push({name: product.name, slug: product.slug, modelNumber: product.modelNumber, capacity: product.capacity, temperature: product.temperature, interface: product.interface})
    modelsBySeries.set(id, list)
  }
  /* 更新时间取内容最近一次修改，不随请求时间刷新。 */
  const stamps = [...bundle.series, ...bundle.products].map(item => new Date(item.updatedAt).getTime()).filter(Number.isFinite)
  const generatedAt = new Date(stamps.length ? Math.max(...stamps) : Date.now()).toISOString()
  const body = llmsText({
    locale,
    origin: publicOrigin(),
    generatedAt,
    brand: {name: meta.name, summary: meta.description},
    series: bundle.series
      .map(line => ({name: line.name, slug: line.slug, summary: line.summary || line.description, models: modelsBySeries.get(line.id) ?? []}))
      /* 只有示例数据的系列不对外宣告，避免 AI 把示例型号当成在售产品。 */
      .filter(line => line.models.length > 0),
    applications: applications.map(item => ({title: item.title, slug: item.slug})),
    documents: bundle.documents.map(doc => ({title: doc.title, version: doc.version, distribution: doc.distribution, url: doc.url})),
    pages: [
      {title: pageCopy('products', locale).title, path: '/products'},
      {title: pageCopy('catalog', locale).title, path: '/products/catalog'},
      {title: pageCopy('selection', locale).title, path: '/products/selection'},
      {title: pageCopy('applications', locale).title, path: '/applications'},
      {title: pageCopy('documents', locale).title, path: '/documents'},
      {title: pageCopy('blog', locale).title, path: '/blog'},
      {title: pageCopy('about', locale).title, path: '/about'},
      {title: pageCopy('inquiry', locale).title, path: '/inquiry'},
    ],
  })
  return new Response(body, {headers: {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=600'}})
}