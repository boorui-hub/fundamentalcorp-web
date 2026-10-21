import {getSiteTemplate} from '@/lib/site-template'
import {siteCatalogData,catalogFacets,siteApplications} from '@/lib/site-data'
import {normalizeProductQuery} from '@/lib/product-catalog'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
/* canonical 指向不带筛选参数的干净路径，避免 ?category=/&series= 组合产生重复内容。 */
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('products',locale),path:'/products',locale})}
/* 选型目录一次取全量型号：系列 Tab、筛选与对比都在客户端完成，所以不再分页。 */
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const query=normalizeProductQuery(await searchParams)
 const locale=await getServerLocale()
 const [{template},catalog,facets,scenarios]=await Promise.all([getSiteTemplate(locale),siteCatalogData(locale),catalogFacets(locale),siteApplications(locale)])
 const View=template.pages.Products
 return <View products={catalog.products} series={catalog.series} documents={catalog.documents} query={query} facets={facets} total={catalog.products.length} scenarios={scenarios}/>
}
