import type {Metadata} from 'next'
import {getSiteTemplate} from '@/lib/site-template'
import {siteArticle} from '@/lib/site-data'
import {notFound} from 'next/navigation'
import {pageMetadata,publicOrigin,breadcrumbSchema,articleSchema,jsonLD} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {breadcrumbLabels,notFoundTitle} from '@/lib/page-copy'
import {trailForUrl} from '@/lib/category-chain'

/* 详情页必须自带 title 与 canonical：不声明会继承 layout 的默认标题（首页标题），
   造成全站详情页标题重复，且没有 canonical。 */
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params
 const locale=await getServerLocale()
 const d=await siteArticle(slug,locale)
 if(!d)return {title:notFoundTitle('article',locale),robots:{index:false,follow:false}}
 const image=typeof d.image==='object'?d.image?.url:null
 const sample=!!d.isSample
 return {
  ...pageMetadata({title:d.title,description:d.summary||'',path:`/blog/${encodeURIComponent(slug)}`,image,type:'article',locale}),
  ...(sample?{robots:{index:false,follow:true}}:{}),
 }
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const locale=await getServerLocale()
 const [{template},d,crumbs]=await Promise.all([getSiteTemplate(locale),siteArticle(slug,locale),trailForUrl('/blog',locale)])
 if(!d)notFound()
 const View=template.pages.Article
 const base=publicOrigin()
 const labels=breadcrumbLabels(locale)
 const path=`/blog/${slug}`
 /* 导航里能查到层级就用真实层级；查不到退回「首页 → 资讯 → 本文」。 */
 const trail=crumbs.length?crumbs:[{label:labels.blog,href:'/blog'}]
 const schema=base?[
  breadcrumbSchema(base,[
   {name:labels.home,path:'/'},
   ...trail.filter(crumb=>crumb.href&&crumb.href!=='/').map(crumb=>({name:crumb.label,path:crumb.href!})),
   {name:d.title,path},
  ]),
  articleSchema({
   base,path,headline:d.title,
   description:d.summary,
   image:typeof d.image==='object'?d.image?.url:null,
   publishedAt:d.publishedAt,
   updatedAt:d.updatedAt,
  }),
 ]:null
 return <>
  {schema?.map((item,index)=><script key={index} type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(item)}}/>)}
  <View d={d} crumbs={crumbs}/>
 </>
}
