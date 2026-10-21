import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Application({d,slug}:ComponentProps<TemplatePages['Application']>){return <><PageIntro title={d.title} eyebrow="APPLICATION EXPERTISE" description={d.description||''}/><section className="page-content article"><ContentImage image={d.image}/><h2>从系统约束开始选型</h2><p>先明确主控接口、容量预算、读写负载和预期使用年限，再评估存储方案与软件平台的适配性。</p><h2>将可靠性落实到验证</h2><p>结合实际工作温度、电源条件及断电场景开展验证。涉及特定行业规范时，需单独确认产品等级、测试报告及认证范围。</p><h2>为项目准备这些信息</h2><p>主控平台与操作系统、目标接口与容量、工作温度、每日写入量、项目阶段和样品数量。</p><Link className="gold-button" href={`/inquiry?application=${slug}`}>讨论应用需求 →</Link></section></>}
