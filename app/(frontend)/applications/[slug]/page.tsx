import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getSiteTemplate} from '@/lib/site-template'
import {siteProducts,siteApplication} from '@/lib/site-data'
import {pageMetadata} from '@/lib/seo'
import {applicationImage} from '@/lib/application-content'
import {getServerLocale} from '@/lib/locale'
import {notFoundTitle} from '@/lib/page-copy'

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params
 const locale=await getServerLocale()
 const d=await siteApplication(slug,locale)
 if(!d)return {title:notFoundTitle('application',locale),robots:{index:false,follow:false}}
 const media=applicationImage(d,true)
 return pageMetadata({title:d.title,description:d.description||d.headline||'',path:`/applications/${encodeURIComponent(slug)}`,image:media?.src||null,locale})
}

export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const locale=await getServerLocale();const [{template},d,products]=await Promise.all([getSiteTemplate(locale),siteApplication(slug,locale),siteProducts({application:slug},locale)]);if(!d)notFound();const View=template.pages.Application;return <View d={d} slug={slug} products={products}/>}
