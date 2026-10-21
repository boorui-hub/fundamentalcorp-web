'use client'

import InquiryForm from '@/components/forms/InquiryForm'
import {ArrowUpRight,Check} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {useI18n} from './i18n'

export default function Inquiry({q}:ComponentProps<TemplatePages['Inquiry']>){
  const {t, locale} = useI18n()

  const guideItems = [
    t('inquiry.g1', '主控平台、接口与目标容量'),
    t('inquiry.g2', '运行环境与工作温度'),
    t('inquiry.g3', '预计采购量与项目时间')
  ]

  return (
    <section className="inquiry-page">
      <div className="inquiry-aside">
        <span className="eyebrow">LET’S BUILD WHAT’S NEXT</span>
        <h1>
          {t('inquiry.aside_title_p1', '您的下一步，')}<br/>
          {t('inquiry.aside_title_p2', '从沟通开始。')}
        </h1>
        <p>{t('inquiry.aside_desc', '告诉我们设备与项目的需求，一起找到合适的存储方案。')}</p>
        <div className="inquiry-guide">
          <span className="eyebrow">{t('inquiry.guide_eyebrow', '准备这些信息，让沟通更高效')}</span>
          {guideItems.map(item=>(
            <p key={item}><Check size={17} aria-hidden="true"/>{item}</p>
          ))}
        </div>
        <div className="inquiry-signature">
          {t('inquiry.signature', '从需求出发，走向系统。')}
          <ArrowUpRight size={25} aria-hidden="true"/>
        </div>
      </div>
      <div className="inquiry-workspace">
        <div className="form-heading">
          <span className="eyebrow">PROJECT INQUIRY</span>
          <h2>{t('inquiry.form_title', '讨论您的存储需求')}</h2>
          <p>{t('inquiry.form_desc', '除联系电话外，以下信息均为必填。')}</p>
        </div>
        {q.product && (
          <p className="inquiry-product">
            {locale === 'zh' ? '咨询产品 ' : (locale === 'vi' ? 'Sản phẩm tư vấn ' : 'Inquiry Product: ')}
            <strong>{q.product}</strong>
          </p>
        )}
        <InquiryForm {...q}/>
        <p className="inquiry-footnote">{t('inquiry.footnote', '具体参数、适配与供货信息，以双方确认的资料为准。')}</p>
      </div>
    </section>
  )
}
