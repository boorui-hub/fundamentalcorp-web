'use client'

import Link from 'next/link'
import ContentImage from '@/components/ContentImage'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Article({ d }: ComponentProps<TemplatePages['Article']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero
        eyebrow={d.category || 'INSIGHTS'}
        title={d.title}
        description={d.summary || ''}
        crumbs={[{ label: t('page.news.title'), href: '/blog' }]}
      />

      <article className="kw-page-content kw-article">
        <div className="kw-container">
          <ContentImage image={d.image} />
          {d.content && <RichText data={d.content} />}
          <p className="kw-article-foot">
            <Link className="kw-link" href="/blog">
              ← {t('page.article.back')}
            </Link>
          </p>
        </div>
      </article>
    </>
  )
}
