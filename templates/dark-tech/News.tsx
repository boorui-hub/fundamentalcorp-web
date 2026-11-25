'use client'

import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {useI18n, NEWS_CATEGORY_KEYS} from './i18n'

function cardDate(value?: string | null){
  if(!value)return ''
  return value.slice(0,10).replaceAll('-','/')
}

export default function News({docs}:ComponentProps<TemplatePages['News']>){
  const {t, locale} = useI18n()

  const introTitle = locale === 'zh'
    ? '理解存储，看见下一步。'
    : (locale === 'vi' ? 'Thấu hiểu bộ nhớ, nắm bắt tương lai.' : 'Understanding Storage, Powering What\'s Next.')
  const introEyebrow = locale === 'zh'
    ? '博客与技术文章'
    : (locale === 'vi' ? 'BLOG & BÀI VIẾT KỸ THUẬT' : 'BLOG & TECHNICAL ARTICLES')
  const introDesc = locale === 'zh'
    ? '技术洞察、应用笔记与公司动态，从这里读懂嵌入式存储。'
    : (locale === 'vi' ? 'Góc nhìn công nghệ, ghi chú ứng dụng và tin công ty — hiểu sâu hơn về bộ nhớ nhúng.' : 'Technical insights, application notes and company news — a closer look at embedded storage.')

  return (
    <>
      <PageIntro
        title={introTitle}
        eyebrow={introEyebrow}
        description={introDesc}
      />
      <section className="page-content insight-section">
        <div className="insight-grid">
          {docs.map(d=>{
            const category = d.category ? t(NEWS_CATEGORY_KEYS[d.category] || '', d.category) : ''
            const date = cardDate(d.publishedAt)

            return (
              <Link className="insight-card" href={`/blog/${d.slug}`} key={d.id}>
                <div className="insight-card-body">
                  <div className="insight-card-meta">
                    {category && <span className="insight-card-category">{category}</span>}
                    {date && <time dateTime={d.publishedAt || undefined}>{date}</time>}
                  </div>
                  <h2>{d.title}</h2>
                  {d.summary && <p>{d.summary}</p>}
                </div>
                <div className="insight-card-visual">
                  <ContentImage image={d.image} fallback/>
                  {d.isSample && (
                    <small>{locale === 'zh' ? '技术参考' : (locale === 'vi' ? 'Tham khảo kỹ thuật' : 'Technical Reference')}</small>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
        {!docs.length && (
          <p className="empty-state">{t('news.empty', '技术内容整理中。')}</p>
        )}
      </section>
    </>
  )
}
