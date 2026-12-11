'use client'

import InquiryForm from '@/components/forms/InquiryForm'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageHero from './PageHero'
import { useI18n } from './i18n'

export default function Inquiry({ q }: ComponentProps<TemplatePages['Inquiry']>) {
  const { t } = useI18n()

  return (
    <>
      <PageHero eyebrow="RFQ" title={t('page.inquiry.title')} description={t('page.inquiry.desc')} />

      <section className="kw-page-content">
        <div className="kw-container kw-inquiry">
          <aside className="kw-inquiry-note">
            <p>{t('page.inquiry.note')}</p>
          </aside>
          <InquiryForm {...q} />
        </div>
      </section>
    </>
  )
}
