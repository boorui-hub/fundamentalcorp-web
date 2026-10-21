import PageIntro from '@/components/PageIntro'
import InquiryForm from '@/components/forms/InquiryForm'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Inquiry({q}:ComponentProps<TemplatePages['Inquiry']>){return <><PageIntro title="让下一步，从沟通开始。" eyebrow="CONTACT IC" description="告诉我们您的应用、规格与项目计划，一起寻找合适的嵌入式存储方案。"/><section className="page-content form-layout"><div className="form-intro"><h2>讨论您的存储需求</h2><p>产品选型、技术咨询或样品需求，均可通过此表单提交。</p><p>请尽可能提供接口、容量、工作温度和预期量产时间。具体规格及供货信息以双方确认为准。</p></div><InquiryForm {...q}/></section></>}
