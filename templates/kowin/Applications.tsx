'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Applications({ docs }: ComponentProps<TemplatePages['Applications']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero eyebrow="APPLICATIONS" title={t('page.applications.title')} description={t('page.applications.desc')} />

      <section className="kw-page-content">
        <div className="kw-container">
          {docs.length ? (
            <div className="kw-card-grid">
              {docs.map((doc) => (
                <article className="kw-card" key={doc.id}>
                  <span className="kw-chip">{doc.industry || doc.eyebrow || 'APPLICATION'}</span>
                  <h2>
                    <Link href={`/applications/${doc.slug}`}>{doc.title}</Link>
                  </h2>
                  <p>{doc.headline || doc.description}</p>
                  <Link className="kw-link" href={`/applications/${doc.slug}`}>
                    {t('apps.view')} →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('page.applications.empty')}</p>
          )}
        </div>
      </section>
    </>
  )
}
