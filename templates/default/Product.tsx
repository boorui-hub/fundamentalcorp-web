import Image from 'next/image'
import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {ParametricMatrixTable} from '@/components/products/ParametricMatrixTable'
import '@/components/products/parametric-matrix.css'
export default function Product({d}:ComponentProps<TemplatePages['Product']>){return <><PageIntro title={d.name} eyebrow={d.category} description={d.tagline||''}/><section className="page-content detail-grid"><div className="detail-image"><ContentImage image={d.image} fallback/></div><div><h2>产品概览</h2><p>{d.description}</p><dl className="spec-list">{[['容量',d.capacity],['接口',d.interface],['工作温度',d.temperature],['封装',d.package]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||'请咨询确认'}</dd></div>)}</dl>{d.isSample&&<p className="sample-note">当前为产品系列示例，非供货承诺。具体规格以确认后的技术资料为准。</p>}<Link className="gold-button" href={`/inquiry?product=${encodeURIComponent(d.name)}`}>咨询产品与样品 →</Link></div></section><ParametricMatrixTable product={d}/></>}
