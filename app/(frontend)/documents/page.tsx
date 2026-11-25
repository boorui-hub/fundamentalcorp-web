import {redirect} from 'next/navigation'
import {getSiteTemplate} from '@/lib/site-template'
import {siteDocumentLibrary} from '@/lib/site-data'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
export async function generateMetadata(){const locale=await getServerLocale();return pageMetadata({...pageCopy('documents',locale),path:'/documents',locale})}
/* 资料列表按资料自身标题与已关联的系列/型号分组；request 资料只给申请入口。 */
export default async function Page(){
 const locale=await getServerLocale()
 const [{template},docs]=await Promise.all([getSiteTemplate(locale),siteDocumentLibrary(locale)])
 const View=template.pages.Documents
 if(!View)redirect('/products/catalog')
 return <View docs={docs}/>
}
