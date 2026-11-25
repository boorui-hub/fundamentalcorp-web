import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getSiteTemplate} from '@/lib/site-template'
import {siteProducts,siteApplication} from '@/lib/site-data'
import {pageMetadata,publicOrigin,breadcrumbSchema,jsonLD} from '@/lib/seo'
import {applicationImage} from '@/lib/application-content'
import {getServerLocale} from '@/lib/locale'
import {breadcrumbLabels,notFoundTitle} from '@/lib/page-copy'

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params
 const locale=await getServerLocale()
 const d=await siteApplication(slug,locale)
 if(!d)return {title:notFoundTitle('application',locale),robots:{index:false,follow:false}}
 const media=applicationImage(d,true)
 return pageMetadata({title:d.title,description:d.description||d.headline||'',path:`/applications/${encodeURIComponent(slug)}`,image:media?.src||null,locale})
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const locale=await getServerLocale()
 const [{template},d,products]=await Promise.all([getSiteTemplate(locale),siteApplication(slug,locale),siteProducts({application:slug},locale)])
 if(!d)notFound()
 const View=template.pages.Application
 const base=publicOrigin()
 const labels=breadcrumbLabels(locale)
 const crumbs=base?breadcrumbSchema(base,[
  {name:labels.home,path:'/'},
  {name:labels.applications,path:'/applications'},
  {name:d.title,path:`/applications/${slug}`},
 ]):null
 return <>
  {crumbs&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(crumbs)}}/>}
  <View d={d} slug={slug} products={products}/>
 </>
}
