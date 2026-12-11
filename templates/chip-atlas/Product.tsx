'use client'

import Image from 'next/image'
import Link from 'next/link'
import {ArrowLeft,ArrowRight,ArrowUpRight} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {useI18n} from './i18n'
import {atlasProductImage,atlasProductSpecifications} from '@/lib/product-truth'
import './product-detail-light.css'

export default function Product({d,applications=[]}:ComponentProps<TemplatePages['Product']>){
 const {t}=useI18n()
 const image=atlasProductImage(d)
 const specifications=atlasProductSpecifications(d)
 const summary=[['容量',d.capacity],['接口',d.interface],['工作温度',d.temperature],['封装',d.package]] as const
 const inquiryUrl=`/inquiry?productId=${d.id}&product=${encodeURIComponent(d.name)}`+(d.modelNumber?`&model=${encodeURIComponent(d.modelNumber)}`:'')
 return <div className="product-detail-page">
  <section className="pro-hero-section">
   <div className="pro-gallery"><div className="pro-main-card">{image?<Image src={image.url!} alt={image.alt||d.name} width={image.width||800} height={image.height||800} priority sizes="(max-width:760px) 90vw, 600px" style={{objectFit:'contain'}}/>:<Image src="/images/chip.png" alt="嵌入式存储通用封装示意，非具体型号实物图" width={800} height={800} priority sizes="(max-width:760px) 90vw, 600px" style={{objectFit:'contain'}}/>}</div>{!image&&<p className="pro-image-note">通用封装示意，非具体型号实物图</p>}</div>
   <div className="pro-info">
    <h1 className="pro-title">{d.name}</h1>
    {d.modelNumber&&<p className="pro-model-number">{d.modelNumber}</p>}
    <p className="pro-desc">{d.description||d.tagline||'嵌入式存储产品选型资料。'}</p>
    <div className="pro-accent-divider"/>
    <dl className="pro-summary-specs">{summary.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||t('pd.consult_confirm','请咨询确认')}</dd></div>)}</dl>
    <p className="pro-confirmation-note">具体规格、适配与供货状态，以双方确认的技术资料为准。</p>
    <Link className="pro-cta-btn" href={inquiryUrl}>{t('pd.inquire_now','立即咨询')} <ArrowRight size={16}/></Link>
   </div>
  </section>
  <div className="pro-nav-bar-wrap"><div className="pro-nav-bar"><Link className="pro-nav-back" href="/products"><ArrowLeft size={16}/>{t('pd.back_to_list','返回产品列表')}</Link><nav className="pro-nav-tabs"><a href="#section-specs">{t('pd.nav_specs','产品参数')}</a>{applications.length>0&&<a href="#section-applications">{t('pd.nav_apps','关联应用')}</a>}<a href="#section-support">{t('pd.support','选型支持')}</a></nav></div></div>
  <section id="section-specs" className="pro-section">
   <div className="pro-sec-header"><h2 className="pro-sec-title">{t('pd.sec_specs_title','产品参数')}</h2><p className="pro-sec-sub">Confirmed Product Specifications</p></div>
   {specifications.length>0?<><div className="pro-table-wrap"><table className="pro-specs-table"><thead><tr><th>参数</th><th>{d.modelNumber||d.name}</th></tr></thead><tbody>{specifications.map(row=><tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>)}</tbody></table></div><p className="pro-table-footnote">以上为当前型号已登记参数；其他规格请以双方确认的技术资料为准。</p></>:<div className="pro-empty-specs"><p>该型号尚未公布可核验参数。</p><Link href={inquiryUrl}>提交需求，获取选型支持 <ArrowUpRight size={16}/></Link></div>}
  </section>
  {applications.length>0&&<section id="section-applications" className="pro-section">
   <div className="pro-sec-header"><h2 className="pro-sec-title">{t('pd.sec_apps_title','关联应用')}</h2><p className="pro-sec-sub">Related Applications</p></div>
   <div className="pro-related-apps">{applications.map(application=><Link key={application.id} href={`/applications/${application.slug}`}><span>{application.industry||'APPLICATION'}</span><strong>{application.title}</strong><p>{application.description}</p><ArrowUpRight size={20}/></Link>)}</div>
   <p className="pro-table-footnote">关联场景用于说明选型方向，实际适配需结合主控平台与运行环境验证。</p>
  </section>}
  <section id="section-support" className="pro-section">
   <div className="pro-sec-header"><h2 className="pro-sec-title">{t('pd.support','选型支持')}</h2><p className="pro-sec-sub">Engineering Support</p></div>
   <div className="pro-support-card"><div><h3>{t('pd.help_title','让产品参数进入真实系统')}</h3><p>{t('pd.help_desc','提供主控平台、容量、接口、工作温度与项目时间，确认下一步验证计划。')}</p></div><Link className="pro-cta-btn" href={inquiryUrl}>{t('pd.help_btn','咨询此产品')}<ArrowRight size={16}/></Link></div>
  </section>
 </div>
}
