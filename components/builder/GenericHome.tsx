import type {ComponentProps} from 'react'
import type {TemplatePages} from '@/templates/contracts'
import {PageBlocks} from './PageBlocks'
import BuilderLeadForm from './BuilderLeadForm'
import {blockSettings} from '@/lib/builder'
import Link from 'next/link'
import Image from 'next/image'
export default function GenericHome(props:ComponentProps<TemplatePages['Home']>){
 const {builder,products,applications=[],news,theme}=props
 if(!builder)return null
 return <PageBlocks builder={builder} renderPreset={b=>{
  const s=blockSettings(props.settings,b)
  if(b.blockType==='hero')return <section className="builder-content builder-generic-hero"><div><p className="eyebrow">IC / EMBEDDED STORAGE</p><h1>{s.heroTitleLine1}<br/>{s.heroTitleLine2}</h1><p>{s.heroDescription}</p><Link className="builder-button" href="/products">探索存储产品 →</Link></div><Image src={typeof s.heroPoster==='object'&&s.heroPoster?.url?s.heroPoster.url:'/images/chip.png'} alt={typeof s.heroPoster==='object'?s.heroPoster?.alt||'嵌入式存储':'嵌入式存储'} width={1200} height={900} priority/></section>
  if(b.blockType==='technology')return <section className="builder-content"><h2>{s.technologyHeading}</h2><p>{s.technologyDescription}</p><div className="relative w-full h-[320px] flex items-center justify-center"><Image src={typeof s.technologyPoster==='object'&&s.technologyPoster?.url?s.technologyPoster.url:'/images/chip.png'} alt="芯片技术结构" width={600} height={400} className="object-contain max-h-[280px]"/></div></section>
  if(b.blockType==='process')return <section className="builder-content"><h2>{s.processHeading}</h2><ol className="builder-grid">{[[s.processTitle1,s.processBody1],[s.processTitle2,s.processBody2],[s.processTitle3,s.processBody3]].map(([title,text],i)=><li key={i}><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
  if(b.blockType==='leadForm')return <BuilderLeadForm block={b}/>
  if(b.blockType==='cta')return <section className="builder-content"><h2>{s.ctaHeading}</h2><Link href="/inquiry" className="builder-button">讨论存储需求 →</Link></section>
  const rows=b.blockType==='products'?products.map(p=>({id:p.id,title:p.name,text:p.description,url:'/products/'+p.slug})):b.blockType==='applications'?applications.map(a=>({id:a.id,title:a.title,text:a.description,url:'/applications/'+a.slug})):news.map(n=>({id:n.id,title:n.title,text:n.summary,url:'/blog/'+n.slug}))
  return <section className="builder-content"><h2>{b.blockType==='products'?s.productsHeading:b.blockType==='applications'?s.applicationsHeading:s.insightsHeading}</h2>{b.text&&<p>{b.text}</p>}<div className="builder-grid">{rows.map(r=><article key={r.id}><h3><Link href={r.url}>{r.title} →</Link></h3><p>{r.text}</p></article>)}</div>{!rows.length&&<p>当前没有公开条目。<Link href="/inquiry">提交项目需求</Link>，获取选型支持。</p>}</section>
 }}/>
}
