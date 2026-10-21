'use client'
import type {SiteSetting} from '@/payload-types'
import Image from 'next/image'
const layers=[['封装基板','连接芯片与系统的精密互连'],['智能控制器','管理读写与数据完整性'],['NAND 存储阵列','在微小空间内承载数据'],['保护封装','守护内部结构与关键连接']]
export default function Technology({settings}:{enabled?:boolean;settings?:SiteSetting}){
 const posterUrl = (typeof settings?.technologyPoster === 'object' && settings.technologyPoster?.url) ? settings.technologyPoster.url : '/images/chip.png'
 return <section className="technology-section" id="technology"><div className="technology-inner"><div className="technology-copy"><span className="eyebrow">03 / INSIDE THE MEMORY</span><h2>{settings?.technologyHeading||'可靠，源于每一层。'}</h2><p>{settings?.technologyDescription||'从精密互连到数据管理，探索存储芯片内部的协同。'}</p><ol className="technology-layers">{layers.map(([t,d],i)=><li key={t}><span>0{i+1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol><small>结构示意 · 具体封装以产品规格书为准</small></div><div className="technology-view"><div className="relative w-full h-[320px] flex items-center justify-center"><Image src={posterUrl} alt="芯片架构示意" width={600} height={400} className="object-contain max-h-[280px]"/></div><div className="technology-caption"><span>IC / PACKAGE EXPLORER</span><span>芯片结构示意</span></div></div></div></section>
}

