'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function About({ settings }: ComponentProps<TemplatePages['About']>) {
  const { t } = useI18n()
  const brand = settings?.brandName || 'Fundamental'
  const verified = settings?.aboutVerified === true && !!settings?.aboutDescription

  return (
    <>
      <PageHero eyebrow="ABOUT" title={t('page.about.title')} description={t('page.about.desc')} />

      <section className="kw-page-content">
        <div className="kw-container kw-about">
          <div>
            <h2>{brand}</h2>
            {settings?.tagline && <p className="kw-about-tagline">{settings.tagline}</p>}
            {verified ? <p>{settings?.aboutDescription}</p> : <p className="kw-note">{t('page.about.unverified')}</p>}
          </div>

          <div>
            <h3>{t('page.about.focus')}</h3>
            <ul className="kw-need-list">
              <li>
                <b>{t('support.selection.title')}</b>
                <span>{t('support.selection.desc')}</span>
              </li>
              <li>
                <b>{t('support.documents.title')}</b>
                <span>{t('support.documents.desc')}</span>
              </li>
              <li>
                <b>{t('support.sample.title')}</b>
                <span>{t('support.sample.desc')}</span>
              </li>
            </ul>

            <h3>{t('page.about.contact')}</h3>
            <ul className="kw-contact-list">
              {settings?.contactEmail && (
                <li>
                  <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
                </li>
              )}
              {settings?.phone && (
                <li>
                  <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                </li>
              )}
              {settings?.address && <li>{settings.address}</li>}
              <li>
                <Link className="kw-link" href="/inquiry">
                  {t('nav.inquiry')} →
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
