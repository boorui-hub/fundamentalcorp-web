'use client'

import Link from 'next/link'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Privacy() {
  const { t } = useI18n()

  return (
    <>
      <PageHero eyebrow="PRIVACY" title={t('page.privacy.title')} description={t('page.privacy.desc')} />

      <article className="kw-page-content kw-article">
        <div className="kw-container">
          <h2>{t('page.privacy.inquiry')}</h2>
          <p>{t('page.privacy.inquiryBody')}</p>

          <h2>{t('page.privacy.analytics')}</h2>
          <p>{t('page.privacy.analyticsBody')}</p>

          <h2>{t('page.privacy.cookies')}</h2>
          <p>
            {t('page.privacy.cookiesBody')}{' '}
            <Link className="kw-link" href="/cookie-policy">
              {t('page.privacy.cookiePolicy')}
            </Link>
          </p>

          <h2>{t('page.privacy.rights')}</h2>
          <p>{t('page.privacy.rightsBody')}</p>
        </div>
      </article>
    </>
  )
}
