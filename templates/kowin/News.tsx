'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function News({ docs }: ComponentProps<TemplatePages['News']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero eyebrow="INSIGHTS" title={t('page.news.title')} description={t('page.news.desc')} />

      <section className="kw-page-content">
        <div className="kw-container">
          {docs.length ? (
            <div className="kw-card-grid">
              {docs.map((doc) => (
                <article className="kw-card" key={doc.id}>
                  <span className="kw-chip">{doc.category || 'INSIGHTS'}</span>
                  <h2>
                    <Link href={`/blog/${doc.slug}`}>{doc.title}</Link>
                  </h2>
                  <p>{doc.summary}</p>
                  <Link className="kw-link" href={`/blog/${doc.slug}`}>
                    {t('news.read')} →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('page.news.empty')}</p>
          )}
        </div>
      </section>
    </>
  )
}
