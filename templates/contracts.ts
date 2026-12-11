import type {ComponentType,ReactNode} from 'react'
import type {Product,Series,Application,Post,SiteSetting,ThemeConfig,SiteBuilder,CrossBrandPart} from '@/payload-types'
import type {SiteLocale} from '@/lib/locale'
import type {Crumb} from '@/lib/category-chain'
import type {SearchResults} from '@/lib/site-search'
import type {LibraryDoc} from '@/lib/document-library'

export type ProductQuery={category?:string;series?:string;q?:string;application?:string;capacity?:string;temperature?:string;page?:string}
// 目录页只公开 public 资料的链接；request 资料给出标题与申请入口，文件名与 URL 一律不下发。
export type CatalogDoc={id:number;title:string;version?:string|null;releasedAt?:string;distribution:'public'|'request';url?:string|null;summary?:string|null;products?:(number|string)[];series?:(number|string)[];modelNumbers?:string[]}
export type InquiryQuery={product?:string;application?:string;scenario?:string;scenarioTitle?:string;document?:string;documentTitle?:string;productId?:string;model?:string;intent?:string}
export type CatalogMenuData = {
  series: Array<{
    id: number
    name: string
    slug: string
    category: string
    description?: string | null
  }>
  featuredProducts?: Array<{
    id: number
    name: string
    modelNumber?: string | null
    category: string
    capacity?: string | null
    interface?: string | null
    temperature?: string | null
    slug: string
  }>
  applications: Array<{
    id: number
    title: string
    slug: string
    industry?: string | null
    eyebrow?: string | null
    headline?: string | null
    featured?: boolean
  }>
}

export type SiteProps={settings:SiteSetting;theme:ThemeConfig;builder?:SiteBuilder;preview?:boolean;catalogMenu?:CatalogMenuData}
export type ProductsProps={products:Product[];query:ProductQuery;total?:number;scenarios?:Application[];facets?:{capacities:string[];temperatures:string[]};series?:Series[];documents?:CatalogDoc[]}
export type SelectionCenterProps=ProductsProps&{crossBrandParts:CrossBrandPart[]}
export type SeriesPageProps={line:Series;models:Product[];documents?:CatalogDoc[]}
export type SearchProps={results:SearchResults}
export interface TemplatePages {
 Home:ComponentType<SiteProps&{news:Post[];products:Product[];applications?:Application[]}>
 Products:ComponentType<ProductsProps>
 // 可选：把参数选型表单独成页的模板（dark-tech 首页改成产品系列卡片后，表格挂在 /products/catalog）。
 Selection?:ComponentType<ProductsProps>
 // 可选：多品牌工程师选型中心（/products/selection）；未实现时回退到 Selection 或 Products。
 SelectionCenter?:ComponentType<SelectionCenterProps>
 // 可选：站内搜索结果页；未实现的模板由 /search 用内置的通用列表兜底。
 Search?:ComponentType<SearchProps>
 // 可选：系列页（/products/series/[slug]），原型里每条产品线一个页面，卡片直接链到这里。
 Series?:ComponentType<SeriesPageProps>
 Product:ComponentType<{d:Product;applications?:Application[];documents?:CatalogDoc[];models?:Product[]}>
 Applications:ComponentType<{docs:Application[]}>
 Application:ComponentType<{d:Application;slug:string;products?:Product[]}>
 News:ComponentType<{docs:Post[]}>
 Article:ComponentType<{d:Post;crumbs?:Crumb[]}>
 Inquiry:ComponentType<{q:InquiryQuery}>
 // 可选：技术资料下载页（/documents）；未实现的模板由该路由重定向到参数选型表。
 Documents?:ComponentType<{docs:LibraryDoc[]}>
 About:ComponentType<{settings?:SiteSetting}>
 // 可选：合作模式页（/partnership）。未实现的模板由该路由回退到站内通用内容页。
 Partnership?:ComponentType<{settings?:SiteSetting}>
 Privacy:ComponentType
 // 可选：Cookie 政策页（/cookie-policy）。canConfigure 表示本站确实配了投放 ID，页面才该给「Cookie 设置」入口。
 CookiePolicy?:ComponentType<{canConfigure:boolean}>
}
export interface SiteTemplate {
 id:string
 name:string
 version:string
 contractVersion:1
 stylesheet:string
 Shell:ComponentType<SiteProps&{children:ReactNode;locale?:SiteLocale}>
 pages:TemplatePages
}
