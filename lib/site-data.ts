import {cache} from 'react'
import type {Where} from 'payload'
import {cms} from './payload'
import {getServerLocale,type SiteLocale} from './locale'
import {catalogBundle} from './catalog-bundle'
import type {ProductQuery, CatalogMenuData} from '@/templates/contracts'
import {normalizePage,isStorageCategory} from './product-catalog'
import {documentGroup,type LibraryDoc} from './document-library'
/* 所有面向访客的读取都按当前语言取内容：未显式传 locale 时从请求 cookie 解析，
   与 SSR 的 <html lang>、客户端 I18nProvider 保持一致。 */
export const siteContext=cache(async(locale?:SiteLocale)=>{
  const L=locale??await getServerLocale()
  const p=await cms();
  const [settings,theme,seriesRes,productsRes,appsRes]=await Promise.all([
    p.findGlobal({slug:'site-settings',overrideAccess:false,locale:L}),
    p.findGlobal({slug:'theme-config',overrideAccess:false,locale:L}),
    p.find({collection:'series',overrideAccess:false,limit:50,sort:'id',locale:L}),
    p.find({collection:'products',overrideAccess:false,where:{publicationStatus:{equals:'published'}},limit:200,sort:'-recordType',locale:L}),
    p.find({collection:'applications',overrideAccess:false,where:{publicationStatus:{equals:'published'}},limit:50,sort:'sortOrder',locale:L})
  ]);
  const catalogMenu: CatalogMenuData = {
    series: seriesRes.docs.map(s => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      category: s.category,
      description: s.description || null
    })),
    featuredProducts: productsRes.docs
      .filter(pr => pr.recordType === 'model')
      .slice(0, 8)
      .map(pr => ({
        id: pr.id,
        name: pr.name,
        modelNumber: pr.modelNumber || null,
        category: pr.category,
        capacity: pr.capacity || null,
        interface: pr.interface || null,
        temperature: pr.temperature || null,
        slug: pr.slug
      })),
    applications: appsRes.docs.map(a => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      industry: a.industry || null,
      eyebrow: a.eyebrow || null,
      headline: a.headline || null,
      featured: a.featured ?? false
    }))
  };
  return {settings,theme,catalogMenu}
})
const ENUM_CATEGORIES: Record<string, string> = {
  'emmc': 'eMMC',
  'e-mmc': 'eMMC',
  'ufs': 'UFS',
  'spi-nand': 'SPI NAND',
  'spinand': 'SPI NAND',
  'spi nand': 'SPI NAND',
  'parallel-nand': 'Parallel NAND',
  'parallel nand': 'Parallel NAND',
  'nand': 'Parallel NAND',
  'lpddr': 'LPDDR',
  'lpddr4x': 'LPDDR',
  'lpddr5': 'LPDDR',
  'dram': 'LPDDR',
  'epop': 'ePOP',
  'e-pop': 'ePOP',
  'sip': 'ePOP',
}

export function normalizeCategory(cat?: string | null): string | undefined {
  if (!cat) return undefined
  const trimmed = cat.trim()
  if (isStorageCategory(trimmed)) return trimmed
  return ENUM_CATEGORIES[trimmed.toLowerCase()] || trimmed
}

export async function productWhere(query:ProductQuery,locale?:SiteLocale):Promise<Where>{
 const and:Where[]=[]
 if (query.category) {
   const norm = normalizeCategory(query.category)
   if (norm && isStorageCategory(norm)) {
     and.push({category: {equals: norm}})
   } else {
     // 非分类枚举的检索词（如 slc、mlc、grade2 等介质/等级词）：安全检索文本字段，杜绝 PostgreSQL 22P02 枚举类型崩溃
     and.push({or: ['name', 'modelNumber', 'description', 'interface', 'capacity'].map(f => ({[f]: {like: query.category}}))})
   }
 }
 for(const field of ['capacity','temperature'] as const)if(query[field])and.push({[field]:{equals:query[field]}})
 if(query.q)and.push({or:['name','modelNumber','description','interface','capacity'].map(f=>({[f]:{like:query.q}}))})
 if(query.application){const scene=await siteApplication(query.application,locale);and.push(scene?{or:[{scenarios:{contains:scene.id}},...(scene.industry?[{applications:{contains:scene.industry}}]:[])]}:{applications:{contains:query.application}})}
 return and.length?{and}:{}
}
export async function siteProductPage(query:ProductQuery={},locale?:SiteLocale){const L=locale??await getServerLocale();return (await cms()).find({collection:'products',overrideAccess:false,where:await productWhere(query,L),limit:24,page:normalizePage(query.page),sort:'name',locale:L})}
export async function siteProducts(query:ProductQuery={},locale?:SiteLocale){return (await siteProductPage(query,locale)).docs}
export async function catalogFacets(locale?:SiteLocale){const L=locale??await getServerLocale();const p=await cms();const capacities=new Set<string>(),temperatures=new Set<string>();let page=1,more=true;while(more){const result=await p.find({collection:'products',overrideAccess:false,depth:0,limit:500,page,locale:L,select:{capacity:true,temperature:true}});for(const d of result.docs){if(d.capacity)capacities.add(d.capacity);if(d.temperature)temperatures.add(d.temperature)}more=result.hasNextPage;page++}return {capacities:[...capacities].sort(),temperatures:[...temperatures].sort()}}
/* 文章顺序由后台列表拖拽决定（_order 分数索引），发布时间只作同序兜底。 */
export async function siteArticles(limit=100,locale?:SiteLocale){const L=locale??await getServerLocale();return (await (await cms()).find({collection:'posts',overrideAccess:false,limit,sort:['_order', '-publishedAt'],locale:L})).docs}
export async function siteApplications(locale?:SiteLocale){const L=locale??await getServerLocale();return (await (await cms()).find({collection:'applications',overrideAccess:false,limit:200,sort:'sortOrder',locale:L})).docs}
export async function siteProduct(slug:string,locale?:SiteLocale){const L=locale??await getServerLocale();return (await (await cms()).find({collection:'products',overrideAccess:false,where:{slug:{equals:slug}},limit:1,locale:L})).docs[0]}
export async function siteApplication(slug:string,locale?:SiteLocale){const L=locale??await getServerLocale();return (await (await cms()).find({collection:'applications',overrideAccess:false,where:{slug:{equals:slug}},limit:1,locale:L})).docs[0]}
export async function siteArticle(slug:string,locale?:SiteLocale){const L=locale??await getServerLocale();return (await (await cms()).find({collection:'posts',overrideAccess:false,where:{slug:{equals:slug}},limit:1,locale:L})).docs[0]}
// Do not expose protected filenames or URLs in this public metadata projection.
// 资料既可以直接挂型号，也可以挂系列：挂系列时该系列下所有型号共享同一份规格书。
export async function productDocuments(product:number,series?:number,locale?:SiteLocale){const L=locale??await getServerLocale();const or:Where[]=[{products:{contains:product}}];if(series)or.push({series:{contains:series}});const {docs}=await (await cms()).find({collection:'documents',overrideAccess:true,depth:0,locale:L,where:{and:[{publicationStatus:{equals:'published'}},{or}]},limit:100,sort:'-releasedAt'});return docs.map(d=>({id:d.id,title:d.title,version:d.version,releasedAt:d.releasedAt,distribution:d.distribution,summary:d.summary,url:d.distribution==='public'?d.url:null}))}

export async function siteCatalogData(locale?:SiteLocale){
 const {series,products,documents}=await catalogBundle(locale)
 return {series,products,documents}
}

// 首页选型中心要按真实料号检索，因此取完整已发布产品集；展示文案仍由组件按分类组织。
export async function siteHomeProducts(locale?:SiteLocale){const L=locale??await getServerLocale();const p=await cms();const result=await p.find({collection:'products',overrideAccess:false,where:{publicationStatus:{equals:'published'}},sort:'sortOrder',limit:300,depth:2,locale:L});return result.docs}

// 选型中心：自有产品 + 仅「已核验 + 已发布」的跨品牌资料，避免未核验参数公开。
export async function siteSelectionData(locale?:SiteLocale){
 const L=locale??await getServerLocale()
 const [catalog,facets,scenarios,brandParts]=await Promise.all([
  siteCatalogData(L),
  catalogFacets(L),
  siteApplications(L),
  (await cms()).find({collection:'cross-brand-parts',overrideAccess:false,where:{and:[{publicationStatus:{equals:'published'}},{verified:{equals:true}}]},sort:['brand','modelNumber'],limit:500,depth:0,locale:L})
 ])
 return {...catalog,facets,scenarios,crossBrandParts:brandParts.docs}
}

// 技术资料下载页：request 资料只下发标题与申请入口，URL 仅给 public 资料。
export async function siteDocumentLibrary(locale?:SiteLocale):Promise<LibraryDoc[]>{
 const L=locale??await getServerLocale()
 const {docs}=await (await cms()).find({collection:'documents',overrideAccess:true,depth:1,locale:L,where:{publicationStatus:{equals:'published'}},limit:200,sort:'-releasedAt'})
 return docs.map(d=>({
  id:d.id,title:d.title,version:d.version,releasedAt:d.releasedAt,distribution:d.distribution,summary:d.summary,
  url:d.distribution==='public'?d.url:null,
  group:documentGroup(d.title,[...(d.series??[]),...(d.products??[])].map(v=>typeof v==='object'?v.category:undefined)),
  linkedModels:[...new Set((d.products??[]).map(p=>typeof p==='object'&&p.modelNumber?p.modelNumber:null).filter((v):v is string=>!!v))]
 }))
}
