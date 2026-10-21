import {getSiteTemplate} from '@/lib/site-template'
import {siteProduct,siteApplications} from '@/lib/site-data'
import {catalogBundle,documentsFor,siblingsOf,scenariosOf} from '@/lib/catalog-bundle'
import {notFound} from 'next/navigation'
import {productMetadata,productSchema,jsonLD} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {notFoundTitle} from '@/lib/page-copy'
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const locale=await getServerLocale();const d=await siteProduct((await params).slug,locale);return d?productMetadata(d,locale):{title:notFoundTitle('product',locale),robots:{index:false}}}
/* 详情页参数表显示同系列全部型号，资料下载显示型号 + 系列上的全部已发布资料。 */
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const locale=await getServerLocale();const [{template},d,bundle,allApplications]=await Promise.all([getSiteTemplate(locale),siteProduct(slug,locale),catalogBundle(locale),siteApplications(locale)]);if(!d)notFound();const View=template.pages.Product;return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(productSchema(d))}}/><View d={d} applications={scenariosOf(d,allApplications)} documents={await documentsFor(d,bundle)} models={await siblingsOf(d,bundle)}/></>}
