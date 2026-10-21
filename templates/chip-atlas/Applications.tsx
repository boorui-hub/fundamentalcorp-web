import VisualIntro from './VisualIntro'
import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {applicationImage} from '@/lib/application-content'
export default function Applications({docs}:ComponentProps<TemplatePages['Applications']>){return <><VisualIntro title="存储，走进每一种现场。" eyebrow="02 / BUILT INTO LIFE" description="从智能汽车到工业设备，探索存储与真实世界的连接。" image="/images/industry/automotive.jpg" alt="汽车应用场景示意"/><section className="industry-section applications-gallery">{docs.map(d=><Link href={'/applications/'+d.slug} key={d.slug}><div className="application-gallery-image"><Image src={applicationImage(d).src} alt={applicationImage(d).alt} fill sizes="(max-width:760px) 90vw, 45vw"/>{applicationImage(d).illustration&&<small>应用场景示意</small>}</div><div className="gallery-caption"><div><span className="eyebrow">{d.eyebrow}</span><h2>{d.title}</h2><p>{d.description}</p></div><ArrowUpRight size={25}/></div></Link>)}</section></>}
