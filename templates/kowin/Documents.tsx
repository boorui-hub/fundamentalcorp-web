'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Documents({ docs }: ComponentProps<NonNullable<TemplatePages['Documents']>>) {
  const { t } = useI18n()
  const groups = [...new Set(docs.map((doc) => doc.group))]

  return (
    <>
      <PageHero eyebrow="DOCUMENTS" title={t('nav.documents')} description={t('support.documents.desc')} />

      <section className="kw-page-content">
        <div className="kw-container">
          {docs.length ? (
            groups.map((group) => (
              <div className="kw-detail-block" key={group}>
                <h2>{group}</h2>
                <ul className="kw-doc-list">
                  {docs
                    .filter((doc) => doc.group === group)
                    .map((doc) => (
                      <li key={doc.id}>
                        <span>{doc.title}</span>
                        {doc.version && <small className="kw-mono">{doc.version}</small>}
                        {doc.distribution === 'public' && doc.url ? (
                          <a className="kw-link" href={doc.url} target="_blank" rel="noreferrer">
                            {t('page.product.public')}
                          </a>
                        ) : (
                          <Link className="kw-link" href={`/inquiry?document=${doc.id}&documentTitle=${encodeURIComponent(doc.title)}`}>
                            {t('page.product.request')}
                          </Link>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="kw-empty">{t('page.documents.empty')}</p>
          )}
        </div>
      </section>
    </>
  )
}
