'use client'

import Link from 'next/link'
import {ArrowRight, Database} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import Catalog from './Catalog'
import {useI18n} from './i18n'

const HERO_IMAGE = '/images/products/catalog-hero.jpg'

/* lucide 里没有与设计稿一致的接口/应用图标，按稿子画成同线宽的内联 SVG。 */
function InterfaceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6.5" y="7.5" width="11" height="9" rx="2" />
      <rect x="1.5" y="10.5" width="5" height="3" rx="0.8" />
      <rect x="17.5" y="10.5" width="5" height="3" rx="0.8" />
    </svg>
  )
}

function ApplicationIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <path d="M17.5 3.2 20.8 6.5 17.5 9.8 14.2 6.5z" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <rect x="14" y="14" width="7" height="7" rx="1.2" />
    </svg>
  )
}

export default function Selection(props: ComponentProps<TemplatePages['Products']>) {
  const {t} = useI18n()

  return (
    <>
      <section className="catalog-intro">
        <div className="catalog-intro-copy">
          <span className="eyebrow">{t('catalog.intro_eyebrow', 'PRODUCTS / 详细选型目录')}</span>
          <h1>{t('catalog.intro_title', '让参数，匹配您的需求。')}</h1>
          <p>{t('catalog.intro_desc', '按接口、容量与应用筛选，查看产品资料并咨询选型。')}</p>
          <div className="catalog-intro-actions">
            <a className="catalog-chip" href="#catalog-filters">
              <InterfaceIcon />
              {t('catalog.chip_interface', '接口')}
            </a>
            <a className="catalog-chip" href="#catalog-filters">
              <Database size={14} strokeWidth={1.9} aria-hidden />
              {t('catalog.chip_capacity', '容量')}
            </a>
            <a className="catalog-chip" href="#catalog-filters">
              <ApplicationIcon />
              {t('catalog.chip_application', '应用')}
            </a>
            <Link className="catalog-cta" href="/inquiry">
              {t('catalog.cta_select', '立即选型')}
              <ArrowRight size={14} strokeWidth={2} aria-hidden />
            </Link>
          </div>
        </div>
        <img className="catalog-intro-media" src={HERO_IMAGE} alt="" aria-hidden="true" />
      </section>

      <Catalog key={JSON.stringify(props.query)} {...props} />
    </>
  )
}
