import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import {notFound} from 'next/navigation'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {applicationImage} from '@/lib/application-content'
export default function Application({d,slug,products=[]}:ComponentProps<TemplatePages['Application']>){
 if(!d)notFound()
 const media=applicationImage(d,true)
 return <><section className="application-detail-hero"><Image src={media.src} alt={media.alt} fill priority sizes="100vw"/><div className="application-stage-shade"/><div><Link className="detail-back" href="/applications">← 应用领域</Link><span className="eyebrow">{d.eyebrow||'APPLICATION'}</span><h1>{d.title}</h1><p>{d.headline||d.description}</p><Link className="industry-button" href={'/inquiry?application='+slug}>讨论应用需求 <ArrowUpRight size={18}/></Link></div>{media.illustration&&<small className="scene-caption">应用场景示意</small>}</section>
 <section className="industry-section"><div className="industry-heading"><div><span className="eyebrow">DESIGNED AROUND YOUR SYSTEM</span><h2>选型，从运行条件开始。</h2></div><p>{d.description}</p></div><div className="application-needs">{(d.needs?.length?d.needs:[{title:'系统适配',description:'确认接口、容量、负载与运行条件。'}]).map(({title:t,description:desc},i)=><div key={t}><span>0{i+1}</span><h3>{t}</h3><p>{desc}</p></div>)}</div></section>
 <section className="industry-section application-related"><div className="industry-heading"><div><span className="eyebrow">RELATED PRODUCTS</span><h2>相关产品与系列</h2></div><Link className="text-link" href={'/products?application='+slug}>筛选与对比 <ArrowUpRight size={18}/></Link></div><div className="related-product-list">{products.map(p=><Link key={p.id} href={'/products/'+p.slug}><span>{p.category}</span><div><h3>{p.name}</h3><p>{[p.interface,p.capacity].filter(Boolean).join(' · ')}</p><small>{p.isSample?'参考配置 · 具体参数以规格书为准':'具体适配需结合系统验证'}</small></div><ArrowUpRight/></Link>)}{!products.length&&<div className="empty-state">暂无已关联产品，<Link href={'/inquiry?application='+slug}>联系工程师确认适配</Link>。</div>}</div></section>
 <section className="catalog-help detail-help"><div><h2>为您的项目准备一份选型清单。</h2><p>主控平台、目标容量、工作温度、读写负载与样品需求。</p></div><Link className="industry-button" href={'/inquiry?application='+slug}>提交项目需求 <ArrowUpRight size={18}/></Link></section></>
}
