import ChipSignal from './ChipSignal'
import InquiryForm from '@/components/forms/InquiryForm'
import {ArrowUpRight,Check} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Inquiry({q}:ComponentProps<TemplatePages['Inquiry']>){return <section className="inquiry-page"><div className="inquiry-aside"><ChipSignal/><span className="eyebrow">LET’S BUILD WHAT’S NEXT</span><h1>您的下一步，<br/>从沟通开始。</h1><p>告诉我们设备与项目的需求，<br/>一起找到合适的存储方案。</p><div className="inquiry-guide"><span className="eyebrow">准备这些信息，让沟通更高效</span>{['主控平台、接口与目标容量','运行环境与工作温度','预计采购量与项目时间'].map(t=><p key={t}><Check size={17} aria-hidden="true"/>{t}</p>)}</div><div className="inquiry-signature">从需求出发，走向系统。<ArrowUpRight size={25} aria-hidden="true"/></div></div><div className="inquiry-workspace"><div className="form-heading"><span className="eyebrow">PROJECT INQUIRY</span><h2>讨论您的存储需求</h2><p>除联系电话外，以下信息均为必填。</p></div>{q.product&&<p className="inquiry-product">咨询产品 <strong>{q.product}</strong></p>}<InquiryForm {...q}/><p className="inquiry-footnote">具体参数、适配与供货信息，以双方确认的资料为准。</p></div></section>}
