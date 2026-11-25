import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function News({docs}:ComponentProps<TemplatePages['News']>){return <><PageIntro title="理解存储，看见下一步。" eyebrow="BLOG & TECHNICAL ARTICLES" description="技术洞察、应用笔记与公司动态，从这里读懂嵌入式存储。"/><section className="page-content news-grid">{docs.map(d=><article className="news-story editorial-story" key={d.id}><ContentImage image={d.image}/><span className="eyebrow">{d.category}</span><h2><Link href={`/blog/${d.slug}`}>{d.title}</Link></h2><p>{d.summary}</p><Link className="text-link" href={`/blog/${d.slug}`}>阅读全文 →</Link></article>)}{!docs.length&&<p className="empty-state">暂无公开文章。<Link href="/inquiry">就项目需求与我们沟通</Link>。</p>}</section></>}
