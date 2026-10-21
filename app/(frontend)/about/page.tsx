import {getSiteTemplate} from '@/lib/site-template'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('about',locale),path:'/about',locale})}
export default async function Page(){const locale=await getServerLocale();const {template,settings}=await getSiteTemplate(locale);const View=template.pages.About;return <View settings={settings}/>}
