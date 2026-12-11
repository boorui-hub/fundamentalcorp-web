import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import Technology from './Technology'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import Hero from './Hero'
import ProductShowcase from './ProductShowcase'
import ApplicationShowcase from './ApplicationShowcase'
import {PageBlocks} from '@/components/builder/PageBlocks'
import BuilderLeadForm from '@/components/builder/BuilderLeadForm'
import {blockSettings,type PageBlock} from '@/lib/builder'
export default function Home(props:ComponentProps<TemplatePages['Home']>){
 const {news,theme,products,applications=[],builder}=props
 const render=(b?:PageBlock)=>{if(b?.blockType==='leadForm')return <BuilderLeadForm block={b}/>;const settings=b?blockSettings(props.settings,b):props.settings;const sections={
hero:<Hero settings={settings} brand={settings.brandName||'Fundamental'} videoURL={settings.heroVideoURL} poster={settings.heroPoster}/>,
products:<section className="industry-section" id="products"><div className="industry-heading atlas-reveal"><div><span className="eyebrow">01 / PRODUCT PORTFOLIO</span><h2>{settings.productsHeading||'为不同的设备，找到合适的存储。'}</h2></div><Link className="text-link" href="/products">全部产品与参数 <ArrowUpRight size={18}/></Link></div><ProductShowcase products={products}/></section>,
applications:<section className="industry-applications" id="applications"><div className="industry-heading atlas-reveal"><div><span className="eyebrow">02 / IN THE REAL WORLD</span><h2>{settings.applicationsHeading||'面向真实世界的每一种需求。'}</h2></div><p>{settings.applicationsDescription||'把接口、负载与环境，放回真实设备中思考。'}</p></div><ApplicationShowcase applications={applications.filter(a=>a.featured)} products={products}/></section>,
technology:<Technology settings={settings} enabled={theme.enable3D!==false}/>,
process:<section className="industry-section industry-process"><div><span className="eyebrow">04 / ENGINEERING TOGETHER</span><h2>{settings.processHeading||'从一个需求，到下一步验证。'}</h2><Link className="text-link" href="/about">了解 Fundamental <ArrowUpRight size={18}/></Link></div><ol>{[[settings.processTitle1||'明确需求',settings.processBody1],[settings.processTitle2||'评估产品',settings.processBody2],[settings.processTitle3||'样品验证',settings.processBody3]].map(([t,d],i)=><li key={t}><span>0{i+1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol></section>,
news:<section className="industry-section industry-insights"><div className="industry-heading atlas-reveal"><div><span className="eyebrow">05 / INSIGHTS</span><h2>{settings.insightsHeading||'关于存储，值得深入。'}</h2></div><Link className="text-link" href="/blog">技术洞察 <ArrowUpRight size={18}/></Link></div><div className="industry-news">{news.map((n,i)=><Link href={'/blog/'+n.slug} key={n.id}><Image src={(typeof n.image==='object'?n.image?.url:null)||'/images/industry/circuit.jpg'} alt={(typeof n.image==='object'?n.image?.alt:null)||'芯片场景示意'} width={1000} height={650} sizes="(max-width:760px) 100vw, 33vw"/><span>0{i+1} / {n.category}{n.isSample?' · 内容示例':''}</span><h3>{n.title}</h3><p>{n.summary}</p><ArrowUpRight size={23}/></Link>)}{!news.length&&<p>技术内容整理中。</p>}</div></section>,
cta:<section className="industry-cta"><span className="eyebrow">START A CONVERSATION</span><h2>{settings.ctaHeading||'您的下一款设备，从这里开始。'}</h2><Link className="industry-button" href="/inquiry">讨论存储需求 <ArrowUpRight size={20}/></Link></section>
};return b?sections[b.blockType as keyof typeof sections]:<>{Object.values(sections)}</>}
 return builder?.enabled?<PageBlocks builder={builder} renderPreset={render}/>:render()
}
