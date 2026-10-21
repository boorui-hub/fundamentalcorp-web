import '@/components/builder/styles.css'
import '@/components/products/chip-image-explorer.css'
import {builderStyle} from '@/lib/builder-style'
import '@/components/business.css'
import type {Metadata} from 'next'
import type {CSSProperties,ReactNode} from 'react'
import Analytics from '@/components/Analytics'
import {BuilderInspector} from '@/components/builder/BuilderInspector'
import {publicOrigin,jsonLD,siteSchemaGraph} from '@/lib/seo'
import {getSiteTemplate} from '@/lib/site-template'
import {getServerLocale,htmlLang,ogLocale,skipLinkLabel,siteMeta} from '@/lib/locale'
export const dynamic='force-dynamic'
const origin=publicOrigin()
/* canonical 不在此处声明：layout 的 alternates 会被所有子页继承，逐页声明见 lib/seo.ts 的 pageMetadata()。 */
export async function generateMetadata():Promise<Metadata>{
 const locale=await getServerLocale()
 const meta=siteMeta(locale)
 const {settings,preview}=await getSiteTemplate()
 const image=typeof settings.socialImage==='object'?settings.socialImage?.url:null
 /* 无社交图时回退到首屏大图，避免分享到微信/LinkedIn 时没有缩略图。 */
 const ogImage=image||'/images/industry/circuit.jpg'
 return {
  metadataBase:origin?new URL(origin):undefined,
  robots:preview?{index:false,follow:false}:{index:!!origin,follow:true},
  title:{default:meta.homeTitle,template:meta.template},
  description:meta.description,
  icons:{icon:'/favicon.svg'},
  applicationName:meta.name,
  openGraph:{type:'website',siteName:meta.name,locale:ogLocale(locale),title:meta.homeTitle,description:meta.description,...(origin?{url:origin+'/'}:{}),images:[{url:ogImage,alt:settings.brandName||meta.name}]},
  twitter:{card:'summary_large_image',title:meta.homeTitle,description:meta.description,images:[ogImage]},
 }
}
export default async function Layout({children}:{children:ReactNode}){
 const {template,...site}=await getSiteTemplate(),Shell=template.Shell
 const locale=await getServerLocale()
 const meta=siteMeta(locale)
 const hex=(value:string|null|undefined,fallback:string)=>/^#[0-9a-f]{6}$/i.test(value||'')?value!:fallback
 const socialImage=typeof site.settings.socialImage==='object'?site.settings.socialImage?.url:null
 const schema=siteSchemaGraph({name:site.settings.brandName||meta.name,description:site.settings.tagline||meta.description,logo:socialImage,locale})
 return <html lang={htmlLang(locale)}><head><link rel="stylesheet" href={template.stylesheet}/>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(schema)}}/>}</head><body data-builder-style={site.builder?.customStyles?true:undefined} data-template={template.id} data-template-version={template.version} style={{...builderStyle(site.builder),'--primary':hex(site.builder?.customStyles?site.builder.styles?.primary:site.theme.primaryColor,'#0065a8'),'--accent':hex(site.builder?.customStyles?site.builder.styles?.accent:site.theme.accentColor,'#eab44d'),fontFamily:site.theme.fontFamily==='system'?"'Microsoft YaHei','PingFang SC',sans-serif":"Lato,'Microsoft YaHei','PingFang SC',sans-serif"} as CSSProperties}><a href="#main" className="skip-link">{skipLinkLabel(locale)}</a><Shell {...site} locale={locale}>{children}</Shell>{site.preview?<aside className="builder-preview" aria-label="草稿预览"><span>草稿预览 · 访客仍看到已发布版本</span><a href="/admin/globals/site-builder">返回编辑</a><a href="/api/site-preview?exit=1">退出预览</a></aside>:<Analytics/>}<BuilderInspector/></body></html>
}
