'use client'
import {useState} from 'react'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import ChipImageExplorer from '@/components/products/ChipImageExplorer'
import type {Product} from '@/payload-types'
import {seriesContent} from './industry'
export default function ProductShowcase({products}:{products:Product[]}){
 const categories=['eMMC','UFS','SPI NAND'].filter(c=>products.some(p=>p.category===c))
 const [selected,setSelected]=useState(categories[0]||'eMMC')
 const category=categories.includes(selected)?selected:categories[0]
 const product=products.find(p=>p.category===category),copy=seriesContent[category]
 if(!product||!copy)return <div className="empty-state">产品资料整理中。<Link href="/inquiry">咨询选型</Link></div>
 return <div className="product-showcase"><div className="series-tabs" aria-label="选择产品系列">{categories.map((c,i)=><button key={c} type="button" aria-pressed={c===category} onClick={()=>setSelected(c)}><small>0{i+1}</small><span>{c}</span><ArrowUpRight size={20}/></button>)}</div><div className="series-panel" key={category}><ChipImageExplorer product={product} image={product.image||(typeof product.series==='object'?product.series?.image:undefined)}/><div className="series-copy"><span className="eyebrow">{copy.en}</span><h3>{product.tagline||copy.headline}</h3><p>{(typeof product.series==='object'?product.series?.description:null)||product.description||copy.description}</p><dl><div><dt>接口</dt><dd>{product.interface||'请咨询确认'}</dd></div><div><dt>容量</dt><dd>{product.capacity||'请咨询确认'}</dd></div></dl>{product.isSample&&<small className="series-note">系列示例，具体规格待确认</small>}<Link href={'/products?category='+encodeURIComponent(category)} className="industry-button">查看 {category} 产品 <ArrowUpRight size={18}/></Link></div></div></div>
}
