import Link from 'next/link'
import {getSiteTemplate} from '@/lib/site-template'
import {normalizeSearchQuery,siteSearch,type SearchResults} from '@/lib/site-search'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale,type SiteLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'

export async function generateMetadata({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const locale=await getServerLocale()
 const q=normalizeSearchQuery(await searchParams)
 const copy=pageCopy('search',locale)
 /* 结果页不进索引：同一关键词的分词与排序组合没有独立内容价值，只会稀释产品页权重。 */
 return {...pageMetadata({title:q?`${q} · ${copy.title}`:copy.title,description:copy.description,path:'/search',locale}),robots:{index:false,follow:true}}
}

/* 未实现 Search 视图的模板兜底：只保证结果可读可点，不做主题化排版。 */
const FALLBACK_COPY:Record<SiteLocale,{empty:string;total:string;groups:Record<SearchResults['items'][number]['group'],string>}>={
 zh:{empty:'没有匹配的内容',total:'条结果',groups:{products:'产品型号',series:'产品系列',applications:'应用场景',posts:'技术文章'}},
 en:{empty:'No matching content',total:'results',groups:{products:'Products',series:'Series',applications:'Applications',posts:'Articles'}},
 vi:{empty:'Không có nội dung phù hợp',total:'kết quả',groups:{products:'Sản phẩm',series:'Dòng sản phẩm',applications:'Ứng dụng',posts:'Bài viết'}},
}
function Fallback({results,locale}:{results:SearchResults;locale:SiteLocale}){
 const copy=FALLBACK_COPY[locale]
 return <div className="mx-auto max-w-4xl px-4 py-16">
  <h1 className="mb-6 text-2xl font-semibold">{results.q}</h1>
  {!results.items.length&&<p className="text-sm opacity-70">{copy.empty}</p>}
  {(['products','series','applications','posts'] as const).map(key=>{
   const items=results.items.filter(i=>i.group===key)
   if(!items.length)return null
   return <section key={key} className="mb-8">
    <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">{copy.groups[key]} · {results.counts[key]}</h2>
    <ul className="space-y-3">
     {items.map(item=><li key={item.id}><Link className="underline" href={item.href}>{item.title}</Link>{item.snippet?<p className="text-sm opacity-70">{item.snippet}</p>:null}</li>)}
    </ul>
   </section>
  })}
 </div>
}

export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const q=normalizeSearchQuery(await searchParams)
 const locale=await getServerLocale()
 const [{template},results]=await Promise.all([getSiteTemplate(locale),siteSearch(q,locale)])
 const View=template.pages.Search
 if(View)return <View results={results}/>
 return <Fallback results={results} locale={locale}/>
}
