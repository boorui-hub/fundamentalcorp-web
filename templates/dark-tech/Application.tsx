'use client'

import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import {notFound} from 'next/navigation'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {applicationImage} from '@/lib/application-content'
import {useI18n} from './i18n'

/* 应用场景详情页：首屏 → 文章导语 → 选型关注点 → 常见问题 → 选型清单 CTA。
   文案全部来自后台「应用场景」集合（en / zh），不再按 slug 在模板里写死，
   也按运营要求不再展示「相关产品与系列」区块。 */
export default function Application({d,slug}:ComponentProps<TemplatePages['Application']>){
  const {t, locale} = useI18n()
  if(!d)notFound()
  const media=applicationImage(d,true)
  const title = d.title
  const headline = d.headline || d.description
  const eyebrow = d.eyebrow || 'APPLICATION'
  const needs = d.needs?.length ? d.needs : [{title: locale === 'zh' ? '系统适配' : 'System Compatibility', description: locale === 'zh' ? '确认接口、容量、负载与运行条件。' : 'Confirm interface, capacity, workload and operating conditions.'}]
  const faq = d.faq?.filter(item => item.question && item.answer) ?? []

  return (
    <>
      <section className="application-detail-hero">
        <Image src={media.src} alt={media.alt} fill priority sizes="100vw"/>
        <div className="application-stage-shade"/>
        <div>
          <Link className="detail-back" href="/applications">
            {t('apps.back', '← 应用领域')}
          </Link>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{headline}</p>
          <Link className="industry-button" href={'/inquiry?application='+slug}>
            {t('apps.discuss', '讨论应用需求')} <ArrowUpRight size={18}/>
          </Link>
        </div>
        {media.illustration && <small className="scene-caption">{t('apps.illustration', '应用场景示意')}</small>}
      </section>

      {!!d.intro && (
        <section className="industry-section application-intro">
          <span className="eyebrow">{t('apps.intro_label', '应用概述')}</span>
          <p>{d.intro}</p>
        </section>
      )}

      <section className="industry-section">
        <div className="industry-heading">
          <div>
            <span className="eyebrow">DESIGNED AROUND YOUR SYSTEM</span>
            <h2>{t('apps.conditions_title', '选型，从运行条件开始。')}</h2>
          </div>
          <p>{d.description}</p>
        </div>
        <div className="application-needs">
          {needs.map(({title:needTitle,description:needDesc},i)=>(
            <div key={needTitle}>
              <span>0{i+1}</span>
              <h3>{needTitle}</h3>
              <p>{needDesc}</p>
            </div>
          ))}
        </div>
      </section>

      {!!faq.length && (
        <section className="industry-section application-faq">
          <div className="industry-heading">
            <div>
              <span className="eyebrow">FAQ</span>
              <h2>{t('apps.faq_title', '常见问题')}</h2>
            </div>
          </div>
          <div className="application-faq-list">
            {faq.map(({question,answer})=>(
              <div key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="catalog-help detail-help">
        <div>
          <h2>{t('apps.checklist_title', '为您的项目准备一份选型清单。')}</h2>
          <p>{d.ctaBody || t('apps.checklist_desc', '主控平台、目标容量、工作温度、读写负载与样品需求。')}</p>
        </div>
        <Link className="industry-button" href={'/inquiry?application='+slug}>
          {t('apps.submit_proj', '提交项目需求')} <ArrowUpRight size={18}/>
        </Link>
      </section>
    </>
  )
}
