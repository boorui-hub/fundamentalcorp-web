'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

const CATEGORIES = ['eMMC', 'UFS', 'SPI NAND', 'Parallel NAND', 'LPDDR', 'ePOP']

export default function Products({ products, query }: ComponentProps<TemplatePages['Products']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero eyebrow="PRODUCTS" title={t('page.products.title')} description={t('page.products.desc')} />

      <section className="kw-page-content">
        <div className="kw-container">
          <form className="kw-filter" action="/products" method="get">
            <label htmlFor="kw-products-q">{t('page.products.search')}</label>
            <input id="kw-products-q" name="q" defaultValue={query.q || ''} placeholder={t('hero.searchPlaceholder')} />
            <label htmlFor="kw-products-category">{t('page.products.category')}</label>
            <select id="kw-products-category" name="category" defaultValue={query.category || ''}>
              <option value="">{t('page.products.all')}</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <button type="submit" className="kw-btn kw-btn-primary">
              {t('hero.searchBtn')}
            </button>
          </form>

          <p className="kw-result-count">
            {products.length} {t('page.products.count')}
          </p>

          {products.length ? (
            <div className="kw-card-grid">
              {products.map((product) => (
                <article className="kw-card" key={product.id}>
                  <span className="kw-chip">{product.category}</span>
                  <h2>
                    <Link href={`/products/${product.slug}`}>{product.name}</Link>
                  </h2>
                  {product.modelNumber && <p className="kw-mono kw-card-model">{product.modelNumber}</p>}
                  <ul className="kw-card-params">
                    <li>
                      <span>{t('matrix.col.capacity')}</span>
                      <b>{product.capacity || t('matrix.pending')}</b>
                    </li>
                    <li>
                      <span>{t('matrix.col.interface')}</span>
                      <b>{product.interface || t('matrix.pending')}</b>
                    </li>
                    <li>
                      <span>{t('matrix.col.temperature')}</span>
                      <b>{product.temperature || t('matrix.pending')}</b>
                    </li>
                  </ul>
                  <Link className="kw-link" href={`/products/${product.slug}`}>
                    {t('page.products.view')} →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="kw-empty">
              {t('page.products.empty')} <Link href="/products">{t('page.products.reset')}</Link>
            </p>
          )}
        </div>
      </section>
    </>
  )
}
