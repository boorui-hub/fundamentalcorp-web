import type {Metadata} from 'next'
import {getSiteTemplate} from '@/lib/site-template'
import {siteHomeProducts,siteArticles,siteApplications} from '@/lib/site-data'
import {pageMetadata} from '@/lib/seo'
import {getServerLocale,siteMeta} from '@/lib/locale'

import {siteBuilder} from '@/lib/site-builder'

const DEFAULT_KEYWORDS:Record<'zh'|'en',string>={
  zh:'嵌入式存储, eMMC 5.1, UFS 3.1, LPDDR4X, LPDDR5, 车规芯片, 工业级闪存, Fundamental',
  en:'embedded storage, eMMC 5.1, UFS 3.1, LPDDR4X, LPDDR5, automotive-grade chips, industrial flash, Fundamental',
}

/* 首页 SEO：支持后台 SiteBuilder TDK 动态同步注入；canonical 指向根路径；标题带产品关键词并用 absolute 绕开父级模板。 */
export async function generateMetadata(): Promise<Metadata> {
  const locale=await getServerLocale()
  const { builder } = await siteBuilder(locale)
  const meta=siteMeta(locale)
  const title = (builder as any)?.seoTitle || meta.title
  const description = (builder as any)?.seoDescription || meta.description
  const keywords = ((builder as any)?.seoKeywords || DEFAULT_KEYWORDS[locale==='zh'?'zh':'en']).split(',').map((k: string) => k.trim())

  return {
    ...pageMetadata({ title, description, path: '/', locale }),
    title: { absolute: title },
    keywords,
  }
}

export default async function Page(){
  const locale=await getServerLocale()
  const {template,...site}=await getSiteTemplate(locale)
  const [news,products,applications]=await Promise.all([siteArticles(6,locale),siteHomeProducts(locale),siteApplications(locale)])
  const View=template.pages.Home
  return <View {...site} news={news} products={products} applications={applications}/>
}
