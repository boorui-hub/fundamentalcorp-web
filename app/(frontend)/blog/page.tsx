import {getSiteTemplate} from '@/lib/site-template'
import {siteArticles} from '@/lib/site-data'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('blog',locale),path:'/blog',locale})}
export default async function Page(){const locale=await getServerLocale();const [{template},docs]=await Promise.all([getSiteTemplate(locale),siteArticles(100,locale)]);const View=template.pages.News;return <View docs={docs}/>}
