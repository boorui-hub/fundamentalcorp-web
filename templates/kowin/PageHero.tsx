'use client'

import Link from 'next/link'
import { useI18n } from './i18n'

const HOME_LABEL = { zh: '首页', en: 'Home', vi: 'Trang chủ' } as const

export default function PageHero({
  eyebrow,
  title,
  description,
  crumbs = []
}: {
  eyebrow: string
  title: string
  description?: string
  crumbs?: { label: string; href?: string }[]
}) {
  const { locale } = useI18n()

  return (
    <section className="kw-page-hero">
      <div className="kw-container">
        <nav className="kw-breadcrumb">
          <Link href="/">{HOME_LABEL[locale]}</Link>
          {crumbs.map((crumb) =>
            crumb.href ? (
              <Link key={crumb.label} href={crumb.href}>
                {crumb.label}
              </Link>
            ) : (
              <span key={crumb.label}>{crumb.label}</span>
            )
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <p className="kw-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="kw-page-desc">{description}</p>}
      </div>
    </section>
  )
}
