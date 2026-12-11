'use client'

import Link from 'next/link'
import ContentImage from '@/components/ContentImage'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Product({ d, documents = [], models = [] }: ComponentProps<TemplatePages['Product']>) {
  const { t } = useI18n()
  const series = d.series && typeof d.series === 'object' ? d.series : null

  const specs: [string, string | null | undefined][] = [
    [t('matrix.col.model'), d.modelNumber],
    [t('matrix.col.capacity'), d.capacity],
    [t('matrix.col.interface'), d.interface],
    [t('matrix.col.temperature'), d.temperature],
    [t('matrix.col.package'), d.package]
  ]

  const statusKey = d.isSample ? 'sample' : d.specificationsConfirmed ? 'confirmed' : 'pending'

  return (
    <>
      <PageHero
        eyebrow={d.category}
        title={d.name}
        description={d.tagline || ''}
        crumbs={[{ label: t('page.products.title'), href: '/products' }]}
      />

      <section className="kw-page-content">
        <div className="kw-container kw-detail">
          <div className="kw-detail-media">
            <ContentImage image={d.image} fallback />
          </div>

          <div className="kw-detail-body">
            <h2>{t('page.product.overview')}</h2>
            {d.description && <p>{d.description}</p>}

            <h3>{t('page.product.specs')}</h3>
            <dl className="kw-spec-list">
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="kw-mono">{value || t('page.product.pending')}</dd>
                </div>
              ))}
              <div>
                <dt>{t('matrix.col.status')}</dt>
                <dd>
                  <span className={`kw-status kw-status-${statusKey}`}>{t(`matrix.status.${statusKey}` as 'matrix.status.confirmed')}</span>
                </dd>
              </div>
              {series && (
                <div>
                  <dt>{t('page.product.series')}</dt>
                  <dd>
                    <Link className="kw-link" href={`/products/series/${series.slug}`}>
                      {series.name}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>

            <Link className="kw-btn kw-btn-primary" href={`/inquiry?product=${encodeURIComponent(d.name)}`}>
              {t('page.product.inquiry')}
            </Link>
          </div>
        </div>

        {documents.length > 0 && (
          <div className="kw-container kw-detail-block">
            <h2>{t('page.product.documents')}</h2>
            <ul className="kw-doc-list">
              {documents.map((doc) => (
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
        )}

        {models.length > 0 && (
          <div className="kw-container kw-detail-block">
            <h2>{t('page.product.models')}</h2>
            <ul className="kw-model-list">
              {models.map((model) => (
                <li key={model.id}>
                  <Link className="kw-mono" href={`/products/${model.slug}`}>
                    {model.modelNumber || model.name}
                  </Link>
                  <span>{model.capacity || t('page.product.pending')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}
