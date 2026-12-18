import {getSiteTemplate} from '@/lib/site-template'
import {siteApplication} from '@/lib/site-data'
import {cms} from '@/lib/payload'
import type {InquiryQuery} from '@/templates/contracts'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
/* canonical 指向不带 product/scenario/document 参数的干净路径。 */
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('inquiry',locale),path:'/inquiry',locale})}
export default async function Page({searchParams}:{searchParams:Promise<InquiryQuery & {topic?: string | string[]}>}){
 const locale=await getServerLocale()
 const raw=await searchParams,q:InquiryQuery={}
 for(const key of ['product','application','scenario','document','productId','model','intent'] as const)if(typeof raw[key]==='string')q[key]=raw[key].slice(0,160)
 const topicRaw=Array.isArray(raw.topic)?raw.topic[0]:raw.topic
 const topic=typeof topicRaw==='string'?topicRaw.trim().toLowerCase():''
 if(!q.intent&&topic){
  const topicIntent:Record<string,string>={sample:'sample',consult:'consult',troubleshooting:'consult',rma:'consult',aftersales:'consult',product:'product',bom:'bom',quote:'bom',datasheet:'datasheet'}
  if(topicIntent[topic])q.intent=topicIntent[topic]
 }
 const scene=await siteApplication(q.scenario||q.application||'',locale)
 if(scene){q.scenario=scene.slug;q.scenarioTitle=scene.title;q.application=scene.industry||undefined}
 if(q.document&&/^\d+$/.test(q.document)){const doc=await (await cms()).find({collection:'documents',overrideAccess:true,where:{and:[{id:{equals:Number(q.document)}},{publicationStatus:{equals:'published'}}]},limit:1,depth:0,locale});if(doc.docs[0])q.documentTitle=doc.docs[0].title;else delete q.document}
 const {template}=await getSiteTemplate(locale);const View=template.pages.Inquiry;return <View q={q}/>
}
