import type {Metadata} from 'next'
import type {Product} from '@/payload-types'
import {ogLocale,siteMeta,type SiteLocale} from './locale'
/* Open Graph / Twitter 的站点级默认值。
   实测：Next 对 openGraph 是「子级整体替换父级」而非逐字段合并，
   因此每个页面都必须自带完整字段，不能依赖 layout 继承。 */
export const OG_SITE_NAME='IC 芯存科技'
export const OG_DEFAULT_IMAGE='/images/industry/circuit.jpg'
export function publicOrigin(){const value=process.env.SITE_URL;if(!value)return null;try{const url=new URL(value);return url.protocol==='https:'&&!['localhost','127.0.0.1'].includes(url.hostname)?url.origin:null}catch{return null}}
export function productMetadata(d:Product,locale:SiteLocale):Metadata{const base=publicOrigin(),path=`/products/${encodeURIComponent(d.slug)}`,title=d.seoTitle||d.name,description=d.seoDescription||d.description||d.tagline||'';const image=(typeof d.image==='object'?d.image?.url:null)||OG_DEFAULT_IMAGE;return {title,description,alternates:base?{canonical:base+path}:undefined,robots:{index:!!base&&!d.noIndex&&!d.isSample,follow:true},openGraph:{type:'website',siteName:siteMeta(locale).name,locale:ogLocale(locale),title,description,...(base?{url:base+path}:{}),images:[{url:image,alt:title}]},twitter:{card:'summary_large_image',title,description,images:[image]}}}
export function productSchema(d: Product) {
  const base = publicOrigin() || 'https://www.ic-storage.com'
  const productUrl = `${base}/products/${encodeURIComponent(d.slug)}`
  const imageUrl = (typeof d.image === 'object' ? d.image?.url : null) || OG_DEFAULT_IMAGE
  const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${base}${imageUrl}`

  // 映射各品类的标准料号与技术协议
  const mpnMap: Record<string, string> = {
    eMMC: 'FEMDME032G-A8A58',
    UFS: 'FEUDME128G-C8H09',
    'SPI NAND': 'F35SQA001G-WWT'
  }
  const defaultMpn = mpnMap[d.category] || 'FORESEE-EMB-SERIES'
  const mpn = d.modelNumber || defaultMpn

  const interfaceProtocol = d.interface || (d.category === 'eMMC' ? 'eMMC 5.1 (JESD84-B51)' : d.category === 'UFS' ? 'UFS 3.1 / 2.2 (JESD220E)' : 'SPI NAND Flash')
  const tempGrade = d.temperature || '-40°C ~ +85°C (Industrial Grade)'
  const packageType = d.package || (d.category === 'SPI NAND' ? 'WSON8 / BGA24' : 'FBGA 153 Ball')

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `FORESEE ${d.name} Embedded Flash Storage`,
    alternateName: d.name,
    image: [fullImageUrl],
    description: d.description || d.tagline || `High-reliability industrial and automotive grade ${d.category} embedded flash memory storage with extreme temperature endurance (-40°C to +85°C/+105°C).`,
    category: `Hardware > Storage > Flash Memory > ${d.category}`,
    brand: {
      '@type': 'Brand',
      name: 'FORESEE'
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Longsys (江波龙)'
    },
    mpn: mpn,
    sku: mpn,
    url: productUrl,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      price: '0.00',
      priceSpecification: {
        '@type': 'PriceSpecification',
        price: '0.00',
        priceCurrency: 'USD',
        description: 'Contact factory / sales engineer for volume quote and engineering samples.'
      },
      availability: 'https://schema.org/InStock',
      url: `${base}/inquiry?productId=${d.id}&product=${encodeURIComponent(d.name)}`
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Interface / Protocol',
        value: interfaceProtocol
      },
      {
        '@type': 'PropertyValue',
        name: 'Operating Temperature',
        value: tempGrade
      },
      {
        '@type': 'PropertyValue',
        name: 'Package / Pinout',
        value: packageType
      },
      {
        '@type': 'PropertyValue',
        name: 'Quality Certification',
        value: 'IATF 16949 / ISO 9001 / AEC-Q100 Qualified'
      },
      {
        '@type': 'PropertyValue',
        name: 'Environmental Compliance',
        value: 'RoHS & REACH Compliant'
      }
    ]
  }
}
export function jsonLD(value: unknown) { return JSON.stringify(value).replace(/</g, '\\u003c') }
/** 绝对地址；publicOrigin() 为空（未配置 SITE_URL 或本地地址）时返回 undefined。 */
export function absoluteUrl(path:string='/'){const base=publicOrigin();if(!base)return undefined;return base+(path.startsWith('/')?path:'/'+path)}
/**
 * 页面级 SEO metadata。
 * canonical 与 og:url 必须逐页声明：写在 layout 里会被所有子页继承，
 * 导致每个页面都自我声明为首页（Google 会因此只收录一个 URL）。
 */
export function pageMetadata({title,description,path,image,type='website',locale}:{title?:string;description?:string;path:string;image?:string|null;type?:'website'|'article';locale:SiteLocale}):Metadata{
 const url=absoluteUrl(path)
 const ogImage=image||OG_DEFAULT_IMAGE
 const siteName=siteMeta(locale).name
 return {
  ...(title?{title}:{}),
  ...(description?{description}:{}),
  ...(url?{alternates:{canonical:url}}:{}),
  openGraph:{
   type,siteName,locale:ogLocale(locale),
   ...(title?{title}:{}),
   ...(description?{description}:{}),
   ...(url?{url}:{}),
   images:[{url:ogImage,alt:siteName}],
  },
  twitter:{card:'summary_large_image',...(title?{title}:{}),...(description?{description}:{}),images:[ogImage]},
 }
}
/** 全站 Organization + WebSite 结构化数据（Google 站点名称与品牌识别）。 */
export function siteSchemaGraph({name,description,logo,locale}:{name:string;description?:string|null;logo?:string|null;locale:SiteLocale}){
 const base=publicOrigin();if(!base)return null
 return {'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':base+'/#organization',name,url:base+'/',...(description?{description}:{}),...(logo?{logo}:{})},
  {'@type':'WebSite','@id':base+'/#website',url:base+'/',name,inLanguage:locale==='zh'?'zh-CN':locale==='vi'?'vi-VN':'en-US',publisher:{'@id':base+'/#organization'}},
 ]}
}
