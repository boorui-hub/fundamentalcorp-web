import {getSiteTemplate} from '@/lib/site-template'
import {siteCatalogData,catalogFacets,siteApplications} from '@/lib/site-data'
import {normalizeProductQuery} from '@/lib/product-catalog'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('catalog',locale),path:'/products/catalog',locale})}
/* 与 /products 共用同一份目录快照：模板没有实现 Selection 时回退到各自的 Products 列表。 */
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const query=normalizeProductQuery(await searchParams)
 const locale=await getServerLocale()
 const [{template},catalog,facets,scenarios]=await Promise.all([getSiteTemplate(locale),siteCatalogData(locale),catalogFacets(locale),siteApplications(locale)])
 const View=template.pages.Selection??template.pages.Products
 return <View products={catalog.products} series={catalog.series} documents={catalog.documents} query={query} facets={facets} total={catalog.products.length} scenarios={scenarios}/>
}
