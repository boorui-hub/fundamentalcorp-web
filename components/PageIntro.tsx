'use client'
import Link from 'next/link'
import { useI18n } from '../templates/dark-tech/i18n'
import type { Crumb } from '../lib/category-chain'

export default function PageIntro({title,eyebrow,description,crumbs}:{title:string;eyebrow:string;description?:string;crumbs?:Crumb[]}){
  const { t } = useI18n()
  const trail:Crumb[]=[{label:t('nav.home','首页'),href:'/'},...crumbs??[],{label:title}]
  return <section className="page-hero">
    <nav className="breadcrumb" aria-label={t('apps.crumb_aria','面包屑导航')}>
      {trail.map((c,i)=>{
        const last=i===trail.length-1
        return <span className={last?'crumb crumb-last':'crumb'} key={`${i}-${c.label}`}>
          {i>0&&<span className="crumb-sep" aria-hidden="true">›</span>}
          {last||!c.href?<span className="crumb-current" {...(last?{'aria-current':'page'}:{})}>{c.label}</span>:<Link href={c.href}>{c.label}</Link>}
        </span>
      })}
    </nav>
    <span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description&&<p>{description}</p>}
  </section>
}
