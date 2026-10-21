import {getSiteTemplate} from '@/lib/site-template'
import {siteApplications} from '@/lib/site-data'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('applications',locale),path:'/applications',locale})}
export default async function Page(){const locale=await getServerLocale();const [{template},docs]=await Promise.all([getSiteTemplate(locale),siteApplications(locale)]);const View=template.pages.Applications;return <View docs={docs}/>}
