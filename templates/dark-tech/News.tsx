'use client'

import ContentImage from '@/components/ContentImage'
import Link from 'next/link'
import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {useI18n, NEWS_CATEGORY_KEYS} from './i18n'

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
      <section className="page-content news-grid">
        {docs.map(d=>{
          const category = d.category ? t(NEWS_CATEGORY_KEYS[d.category] || '', d.category) : ''

          return (
            <article className="news-story editorial-story" key={d.id}>
              <ContentImage image={d.image}/>
              <span className="eyebrow">{category}</span>
              <h2><Link href={`/blog/${d.slug}`}>{d.title}</Link></h2>
              <p>{d.summary}</p>
              <Link className="text-link" href={`/blog/${d.slug}`}>
                {t('news.read_more', '阅读全文')} →
              </Link>
              {d.isSample && (
                <small>{locale === 'zh' ? '技术内容示例' : (locale === 'vi' ? 'Nội dung kỹ thuật mẫu' : 'Sample Article')}</small>
              )}
            </article>
          )
        })}
        {!docs.length && (
          <p className="empty-state">{t('news.empty', '技术内容整理中。')}</p>
        )}
      </section>
    </>
  )
}
