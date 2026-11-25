import {catalogBundle} from '@/lib/catalog-bundle'
import {siteApplications} from '@/lib/site-data'
import {siteMeta} from '@/lib/locale'
import {publicOrigin} from '@/lib/seo'
import {pageCopy} from '@/lib/page-copy'
import {llmsText, type LlmsModel} from '@/lib/llms'
export const dynamic='force-dynamic'

/* 给 AI 抓取器的站点摘要。数据全部来自后台已发布内容；
   更新时间取内容最近一次修改，不随请求时间刷新。 */
export async function GET(){
 const [bundle,applications]=await Promise.all([catalogBundle('zh'),siteApplications('zh')])
 const meta=siteMeta('zh')
 const modelsBySeries=new Map<number,LlmsModel[]>()
 for(const product of bundle.products){
  if(product.isSample||product.noIndex) continue
  const id=typeof product.series==='object'&&product.series!==null?product.series.id:typeof product.series==='number'?product.series:null
  if(id===null) continue
  const list=modelsBySeries.get(id)??[]
  list.push({name:product.name,slug:product.slug,modelNumber:product.modelNumber,capacity:product.capacity,temperature:product.temperature,interface:product.interface})
  modelsBySeries.set(id,list)
 }
 const stamps=[...bundle.series,...bundle.products].map(item=>new Date(item.updatedAt).getTime()).filter(Number.isFinite)
 const generatedAt=new Date(stamps.length?Math.max(...stamps):Date.now()).toISOString()
 const body=llmsText({
  origin:publicOrigin(),
  generatedAt,
  brand:{name:meta.name,summary:meta.description},
  series:bundle.series
   .map(line=>({name:line.name,slug:line.slug,summary:line.summary||line.description,models:modelsBySeries.get(line.id)??[]}))
   /* 只有示例数据的系列不对外宣告，避免 AI 把示例型号当成在售产品。 */
   .filter(line=>line.models.length>0),
  applications:applications.map(item=>({title:item.title,slug:item.slug})),
  documents:bundle.documents.map(doc=>({title:doc.title,version:doc.version,distribution:doc.distribution,url:doc.url})),
  pages:[
   {title:pageCopy('products','zh').title,path:'/products'},
   {title:pageCopy('catalog','zh').title,path:'/products/catalog'},
   {title:pageCopy('selection','zh').title,path:'/products/selection'},
   {title:pageCopy('applications','zh').title,path:'/applications'},
   {title:pageCopy('documents','zh').title,path:'/documents'},
   {title:pageCopy('blog','zh').title,path:'/blog'},
   {title:pageCopy('about','zh').title,path:'/about'},
   {title:pageCopy('inquiry','zh').title,path:'/inquiry'},
  ],
 })
 return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=600'}})
}
