import type {MetadataRoute} from 'next'
import {cms} from '@/lib/payload'
import {publicOrigin} from '@/lib/seo'
import {indexableSeries, sitemapEntries, type SitemapSource} from '@/lib/sitemap-entries'
export const dynamic='force-dynamic'
/* 取数只负责翻页，收录与排除规则在 lib/sitemap-entries.ts 里，可被单测锁住。 */
async function eachPage<T>(fetchPage:(page:number)=>Promise<{docs:T[];hasNextPage:boolean}>):Promise<T[]>{
 const docs:T[]=[]
 let page=1,more=true
 while(more){
  const result=await fetchPage(page)
  docs.push(...result.docs)
  more=result.hasNextPage
  page++
 }
 return docs
}
const source=(row:{slug:string;updatedAt:string;isSample?:boolean|null;noIndex?:boolean|null}):SitemapSource=>({
 slug:row.slug,updatedAt:row.updatedAt,isSample:row.isSample,noIndex:row.noIndex,
})
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=publicOrigin()
 if(!base)return []
 const p=await cms()
 const [series,products,applications,posts]=await Promise.all([
  eachPage(page=>p.find({collection:'series',overrideAccess:false,limit:100,page,depth:0})),
  eachPage(page=>p.find({collection:'products',overrideAccess:false,limit:100,page,depth:0})),
  eachPage(page=>p.find({collection:'applications',overrideAccess:false,limit:100,page,depth:0})),
  eachPage(page=>p.find({collection:'posts',overrideAccess:false,limit:100,page,depth:0})),
 ])
 return sitemapEntries({
  base,
  series:indexableSeries(series,products).map(source),
  products:products.map(source),
  applications:applications.map(source),
  posts:posts.map(source),
 })
}
