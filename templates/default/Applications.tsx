import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Applications({docs}:ComponentProps<TemplatePages['Applications']>){return <><PageIntro title="走进每一种应用现场。" eyebrow="APPLICATIONS" description="从设备启动到持续运行，将存储选型放回真实的工作环境。"/><section className="page-content application-grid">{docs.map((d,i)=><article className="application-tile application-editorial" key={d.id}><ContentImage image={d.image}/><span className="eyebrow">0{i+1} / APPLICATION</span><h2>{d.title}</h2><p>{d.description}</p><Link className="text-link" href={`/applications/${d.slug}`}>探索应用需求 →</Link></article>)}</section></>}
