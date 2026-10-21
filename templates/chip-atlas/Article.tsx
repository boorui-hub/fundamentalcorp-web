import {RichText} from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import VisualIntro from './VisualIntro'
export default function Article({d}:ComponentProps<TemplatePages['Article']>){const media=typeof d.image==='object'?d.image:null;return <><VisualIntro title={d.title} eyebrow={d.category||'INSIGHTS'} description={d.summary||''} image={media?.url||undefined} alt={media?.alt||undefined} back={{href:'/blog',label:'博客与技术文章'}}/><div className="atlas-reading"><aside><span className="eyebrow">IC JOURNAL</span><p>博客与技术文章</p><Link href="/inquiry">讨论技术需求 ↗</Link></aside><article className="article">{d.isSample&&<p className="sample-note">技术内容示例，仅用于说明选型思路；产品参数以正式资料为准。</p>}{d.content&&<RichText data={d.content}/>}<Link className="text-link" href="/blog">← 返回博客与技术文章</Link></article></div></>}