import {getSiteTemplate} from '@/lib/site-template'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('privacy',locale),path:'/privacy',locale})}
export default async function Page(){const locale=await getServerLocale();const {template}=await getSiteTemplate(locale);const View=template.pages.Privacy;return <View/>}
