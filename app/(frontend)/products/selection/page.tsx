import {getSiteTemplate} from '@/lib/site-template'
import {siteSelectionData} from '@/lib/site-data'
import {normalizeProductQuery} from '@/lib/product-catalog'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('selection',locale),path:'/products/selection',locale})}
/* 多品牌选型中心：自有产品与跨品牌已核验资料共享一套检索状态，不再按产品线分页。 */
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const query=normalizeProductQuery(await searchParams)
 const locale=await getServerLocale()
 const [{template},data]=await Promise.all([getSiteTemplate(locale),siteSelectionData(locale)])
 const View=template.pages.SelectionCenter
 if(View)return <View products={data.products} crossBrandParts={data.crossBrandParts} documents={data.documents} series={data.series} query={query} facets={data.facets} total={data.products.length} scenarios={data.scenarios}/>
 const Fallback=template.pages.Selection??template.pages.Products
 return <Fallback products={data.products} documents={data.documents} series={data.series} query={query} facets={data.facets} total={data.products.length} scenarios={data.scenarios}/>
}
