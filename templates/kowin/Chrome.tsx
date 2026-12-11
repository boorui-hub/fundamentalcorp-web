'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import type { SiteBuilder } from '@/payload-types'
import { LOCALES, useI18n, type CopyKey } from './i18n'

type NavItem = { label: string; url: string; children?: { label: string; url: string }[] | null }

const DEFAULT_NAV: { key: CopyKey; url: string }[] = [
  { key: 'nav.products', url: '/products' },
  { key: 'nav.selection', url: '/products/selection' },
  { key: 'nav.applications', url: '/applications' },
  { key: 'nav.documents', url: '/documents' },
  { key: 'nav.blog', url: '/blog' },
  { key: 'nav.about', url: '/about' }
]

export function Header({ brand = 'Fundamental', navigation }: { brand?: string; navigation?: SiteBuilder['navigation'] }) {
  const { t, locale, setLocale } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const pathname = usePathname()

  const items: NavItem[] = navigation?.length
    ? navigation.map((item) => ({ label: item.label, url: item.url, children: item.children ?? null }))
    : DEFAULT_NAV.map((item) => ({ label: t(item.key), url: item.url }))

  const isActive = (url: string) => url !== '/' && pathname.startsWith(url)

  return (
    <header className="kw-header">
      <div className="kw-container kw-header-inner">
        <Link className="kw-brand" href="/">
          <span className="kw-brand-mark" aria-hidden="true">F</span>
          <span className="kw-brand-text">
            {brand}
            <small>EMBEDDED STORAGE</small>
          </span>
        </Link>

        <nav className={`kw-nav${menuOpen ? ' is-open' : ''}`}>
          {items.map((item) =>
            item.children?.length ? (
              <details className="kw-nav-group" key={item.label}>
                <summary className={isActive(item.url) ? 'is-active' : undefined}>{item.label}</summary>
                <div className="kw-nav-children">
                  {item.children.map((child) => (
                    <Link key={child.label} href={child.url} onClick={() => setMenuOpen(false)}>
                      {child.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={item.url}
                className={isActive(item.url) ? 'is-active' : undefined}
                href={item.url}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            )
          )}
          <div className="kw-nav-lang" role="group" aria-label={t('nav.lang')}>
            {LOCALES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={item.key === locale ? 'is-active' : undefined}
                aria-pressed={item.key === locale}
                onClick={() => setLocale(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="kw-header-tools">
          <button
            type="button"
            className="kw-icon-btn"
            aria-expanded={searchOpen}
            aria-label={t('nav.search')}
            onClick={() => setSearchOpen((value) => !value)}
          >
            <Search size={18} />
          </button>
          <div className="kw-lang" role="group" aria-label={t('nav.lang')}>
            {LOCALES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={item.key === locale ? 'is-active' : undefined}
                aria-pressed={item.key === locale}
                onClick={() => setLocale(item.key)}
              >
                {item.code}
              </button>
            ))}
          </div>
          <Link className="kw-btn kw-btn-primary kw-header-cta" href="/inquiry">
            {t('nav.inquiry')}
          </Link>
          <button
            type="button"
            className="kw-menu-toggle"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t('nav.menu.close') : t('nav.menu.open')}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form className="kw-header-search" action="/products" method="get" role="search">
          <div className="kw-container">
            <label htmlFor="kw-header-q">{t('nav.search')}</label>
            <input id="kw-header-q" name="q" placeholder={t('hero.searchPlaceholder')} autoFocus />
            <button type="submit" className="kw-btn kw-btn-primary">
              {t('hero.searchBtn')}
            </button>
          </div>
        </form>
      )}
    </header>
  )
}

export function Footer({
  brand = 'Fundamental',
  tagline,
  email,
  phone,
  address
}: {
  brand?: string
  tagline?: string
  email?: string | null
  phone?: string | null
  address?: string | null
}) {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="kw-footer">
      <div className="kw-container kw-footer-top">
        <div className="kw-footer-brand">
          <Link className="kw-brand" href="/">
            <span className="kw-brand-mark" aria-hidden="true">F</span>
            <span className="kw-brand-text">
              {brand}
              <small>EMBEDDED STORAGE</small>
            </span>
          </Link>
          {tagline && <p>{tagline}</p>}
        </div>

        <div>
          <h3>{t('footer.products')}</h3>
          <Link href="/products">{t('nav.products')}</Link>
          <Link href="/products/selection">{t('nav.selection')}</Link>
          <Link href="/products/catalog">{t('matrix.open')}</Link>
          <Link href="/documents">{t('nav.documents')}</Link>
        </div>

        <div>
          <h3>{t('footer.company')}</h3>
          <Link href="/applications">{t('nav.applications')}</Link>
          <Link href="/blog">{t('nav.blog')}</Link>
          <Link href="/about">{t('nav.about')}</Link>
        </div>

        <div>
          <h3>{t('footer.contact')}</h3>
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {phone && <a href={`tel:${phone}`}>{phone}</a>}
          {address && <p className="kw-footer-address">{address}</p>}
          <Link href="/inquiry">{t('nav.inquiry')}</Link>
          <Link href="/privacy">{t('footer.privacy')}</Link>
          <Link href="/admin">{t('footer.admin')}</Link>
        </div>
      </div>

      <div className="kw-container kw-footer-bottom">
        <span>
          © {year} {brand}. {t('footer.rights')}
        </span>
      </div>
    </footer>
  )
}
