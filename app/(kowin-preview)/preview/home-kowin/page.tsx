import type { Metadata } from 'next'
import { getServerLocale } from '@/lib/locale'
import { siteApplications, siteArticles, siteContext, siteHomeProducts } from '@/lib/site-data'
import { siteBuilder } from '@/lib/site-builder'
import { template as kowin } from '@/templates/kowin'

/* 预览用：数据与正式首页完全一致（已发布内容），只是把视图换成 kowin 模板。
   数据库枚举加入 kowin 后，可在后台「主题配置 → 页面模板」正式启用。 */
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'kowin 首页预览',
  robots: { index: false, follow: false }
}

export default async function KowinHomePreview() {
  const locale = await getServerLocale()
  const [site, design, news, products, applications] = await Promise.all([
    siteContext(locale),
    siteBuilder(locale),
    siteArticles(6, locale),
    siteHomeProducts(locale),
    siteApplications(locale)
  ])
  const View = kowin.pages.Home

  return (
    <>
      <div
        style={{
          padding: '10px 24px',
          background: '#fcf8ee',
          borderBottom: '1px solid #e3d3a8',
          color: '#6b5a22',
          fontSize: '12.5px'
        }}
      >
        内部预览 · kowin 模板首页（尚未激活，数据与正式首页一致）
      </div>
      <View {...site} {...design} news={news} products={products} applications={applications} />
    </>
  )
}
