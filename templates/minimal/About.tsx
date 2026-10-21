import Image from 'next/image'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function About(_props:{settings?:unknown}){return <><PageIntro title="专注方寸，连接可能。" eyebrow="ABOUT IC" description="围绕嵌入式存储，让产品选择与应用需求之间的沟通更直接。"/><section className="page-content detail-grid"><div className="detail-image"><Image width={1400} height={1200} sizes="(max-width: 760px) 90vw, 600px" src="/images/chip.png" alt="嵌入式存储封装示意"/></div><div><span className="eyebrow">OUR FOCUS</span><h2>从需求出发，走向系统。</h2><p>网站聚焦 eMMC、UFS 与 SPI NAND 三类存储方案，帮助设备开发者梳理接口、容量、环境与项目周期等关键约束。</p><dl className="spec-list"><div><dt>01 产品沟通</dt><dd>规格与应用匹配</dd></div><div><dt>02 工程协作</dt><dd>平台与验证需求</dd></div><div><dt>03 项目衔接</dt><dd>样品与量产计划</dd></div></dl><p className="sample-note">企业介绍尚待确认；本站不对未核实的资质、客户及供货能力作出声明。</p><Link href="/inquiry" className="text-link">与我们沟通 →</Link></div></section></>}

