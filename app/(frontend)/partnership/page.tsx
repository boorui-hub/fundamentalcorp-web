import {notFound} from 'next/navigation'
import {getSiteTemplate} from '@/lib/site-template'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'

export async function generateMetadata(){
  const locale=await getServerLocale()
  return pageMetadata({...pageCopy('partnership',locale),path:'/partnership',locale})
}

export default async function Page(){
  const locale=await getServerLocale()
  const {template,settings}=await getSiteTemplate(locale)
  const View=template.pages.Partnership
  if(!View)notFound()
  return <View settings={settings}/>
}
