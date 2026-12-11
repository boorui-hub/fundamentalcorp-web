'use client'

import Link from 'next/link'
import ContentImage from '@/components/ContentImage'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Application({ d, slug, products = [] }: ComponentProps<TemplatePages['Application']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero
        eyebrow={d.industry || 'APPLICATION'}
        title={d.title}
        description={d.description || ''}
        crumbs={[{ label: t('page.applications.title'), href: '/applications' }]}
      />

      <section className="kw-page-content">
        <div className="kw-container kw-detail">
          <div className="kw-detail-media">
            <ContentImage image={d.image} />
          </div>
          <div className="kw-detail-body">
            {d.headline && <h2>{d.headline}</h2>}
            {d.description && <p>{d.description}</p>}

            {d.needs?.length ? (
              <>
                <h3>{t('page.application.needs')}</h3>
                <ul className="kw-need-list">
                  {d.needs.map((need) => (
                    <li key={need.id || need.title}>
                      <b>{need.title}</b>
                      <span>{need.description}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <Link className="kw-btn kw-btn-primary" href={`/inquiry?application=${slug}`}>
              {t('page.application.inquiry')}
            </Link>
          </div>
        </div>

        {products.length > 0 && (
          <div className="kw-container kw-detail-block">
            <h2>{t('page.application.products')}</h2>
            <ul className="kw-model-list">
              {products.map((product) => (
                <li key={product.id}>
                  <Link className="kw-mono" href={`/products/${product.slug}`}>
                    {product.modelNumber || product.name}
                  </Link>
                  <span>{product.capacity || t('page.product.pending')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}
