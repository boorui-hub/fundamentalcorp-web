import ContentImage from '@/components/ContentImage'
import {RichText} from '@payloadcms/richtext-lexical/react'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Article({d}:ComponentProps<TemplatePages['Article']>){return <><PageIntro title={d.title} eyebrow={d.category||'INSIGHTS'} description={d.summary||''}/><article className="page-content article"><ContentImage image={d.image}/>{d.isSample&&<p className="sample-note">技术内容示例，仅用于说明选型思路；产品参数以正式资料为准。</p>}{d.content&&<RichText data={d.content}/>}</article></>}
