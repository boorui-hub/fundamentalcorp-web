'use client'

import type { SiteSetting } from '@/payload-types'
import Link from 'next/link'
import {
  ArrowRight,
  ClipboardList,
  Mail,
  MapPin,
  MessageSquare,
  PackageOpen,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react'
import { useI18n } from './i18n'
import { ABOUT_COPY } from './about-copy'

const PROCESS_ICONS = [MessageSquare, PackageOpen, ClipboardList, ShieldCheck]

const APP_IMAGES = [
  '/images/about/about-app-industrial.webp',
  '/images/about/about-app-automotive.webp',
  '/images/about/about-app-medical.webp',
  '/images/about/about-app-aiot.webp',
  '/images/about/about-app-mobile.webp',
]
const APP_LINKS = [
  '/applications/industrial-pc',
  '/applications/automotive',
  '/applications/medical',
  '/applications/ai-edge',
  '/applications/consumer',
]

export default function About({ settings }: { settings?: SiteSetting }) {
  const { locale } = useI18n()
  const copy = ABOUT_COPY[locale]
  const sitePhone = settings?.phone?.trim()
  const siteEmail = settings?.contactEmail?.trim()

  return (
    <div className="abv-page">
      <section className="abv-hero">
        <img
          src="/images/about/about-hero.webp"
          alt=""
          className="abv-hero-bg"
          fetchPriority="high"
          decoding="async"
        />
        <div className="abv-hero-shade" aria-hidden="true" />
        <div className="abv-container abv-hero-grid">
          <div className="abv-hero-copy">
            <p className="abv-hero-label">{copy.hero.label}</p>
            <h1>{copy.hero.title}</h1>
            <p className="abv-hero-body">{copy.hero.body}</p>
            <div className="abv-hero-actions">
              <Link href="/products" className="abv-btn abv-btn-primary">
                {copy.hero.primaryCta}
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/inquiry" className="abv-btn abv-btn-ghost">
                {copy.hero.secondaryCta}
              </Link>
            </div>
          </div>
          <ul className="abv-chips" aria-label={copy.hero.categoriesLabel}>
            {copy.hero.categories.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="about" className="abv-section">
        <div className="abv-container abv-about-grid">
          <div className="abv-about-copy">
            <span className="abv-eyebrow">{copy.about.eyebrow}</span>
            <h2>{copy.about.title}</h2>
            <p className="abv-lead">{copy.about.body}</p>
            <div className="abv-stats">
              {copy.about.stats.map((stat) => (
                <div key={stat.label} className="abv-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          <figure className="abv-city">
            <div className="abv-city-media">
              <img
                src="/images/about/about-city.webp"
                alt={copy.about.cityImageAlt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="abv-city-note">
              <span className="abv-pin" aria-hidden="true">
                <MapPin size={18} />
              </span>
              <span>
                <b>{copy.about.noteTitle}</b>
                <small>{copy.about.noteBody}</small>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="products" className="abv-section abv-products">
        <div className="abv-container">
          <span id="hardware" className="abv-anchor" aria-hidden="true" />
          <span id="firmware" className="abv-anchor" aria-hidden="true" />
          <div className="abv-head">
            <span className="abv-eyebrow">{copy.products.eyebrow}</span>
            <h2>{copy.products.title}</h2>
            <p className="abv-lead">{copy.products.lead}</p>
          </div>
          <div className="abv-product-grid">
            {copy.products.items.map((item, index) => (
              <div
                key={item}
                className={`abv-product${index === 2 || index === 7 ? ' is-green' : ''}`}
              >
                <span className="abv-chip-ico" aria-hidden="true" />
                <b>{item}</b>
              </div>
            ))}
          </div>
          <div className="abv-product-links">
            <Link href="/products" className="abv-link-arrow">
              {copy.products.allLink}
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/standard-storage/ssd" className="abv-link-arrow">
              {copy.products.storageLink}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section id="apps" className="abv-section abv-apps">
        <img
          src="/images/about/about-hero.webp"
          alt=""
          className="abv-apps-bg"
          loading="lazy"
          decoding="async"
        />
        <div className="abv-apps-shade" aria-hidden="true" />
        <div className="abv-container abv-apps-inner">
          <div className="abv-apps-head">
            <div>
              <span className="abv-eyebrow">{copy.applications.eyebrow}</span>
              <h2>{copy.applications.title}</h2>
              <p className="abv-lead">{copy.applications.lead}</p>
            </div>
            <Link href="/inquiry" className="abv-btn abv-btn-light">
              {copy.applications.cta}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="abv-app-grid">
            {copy.applications.items.map((item, index) => (
              <Link
                key={item.title}
                href={APP_LINKS[index] || '/applications'}
                className="abv-app-card"
              >
                <img
                  src={APP_IMAGES[index] || APP_IMAGES[0]}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="brands" className="abv-section">
        <div className="abv-container">
          <span id="warehouses" className="abv-anchor" aria-hidden="true" />
          <span id="supply-chain" className="abv-anchor" aria-hidden="true" />
          <span id="partners" className="abv-anchor" aria-hidden="true" />
          <div className="abv-brands-grid">
          <div className="abv-map" role="img" aria-label={copy.brands.mapAlt}>
            <svg viewBox="0 0 560 300" aria-hidden="true">
              <defs>
                <linearGradient id="abv-map-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#e3edfa" />
                  <stop offset="1" stopColor="#d3e2f5" />
                </linearGradient>
              </defs>
              <g fill="url(#abv-map-grad)">
                <path d="M52 96c14-18 38-27 62-24l18 12 8 20-12 12 6 16-16 24-22 6-10 22-18-8-6-30-16-20z" />
                <path d="M142 158c12-6 22 2 26 16l-4 34-14 40-12-12 2-34-10-24z" />
                <path d="M232 84c22-16 54-20 82-12 20 6 34 4 52-6 18-8 42-6 58 6l10 20-22 12-6 24-30 10-14 24-24 4-18-18-30 2-18-20-30-6-8-22z" />
                <path d="M268 146c20-10 42-8 56 6l10 30-16 44-20 26-14-14-4-40-16-28z" />
                <path d="M390 172c18-12 38-10 52 2l16 24-10 18-32 6-22-16z" />
                <path d="M452 214c14-8 28-4 34 8l-8 14-22 4-10-12z" />
              </g>
              <g fill="#0a68ff" opacity=".9">
                <circle cx="110" cy="118" r="5" />
                <circle cx="264" cy="104" r="5" />
                <circle cx="320" cy="150" r="5" />
                <circle cx="420" cy="188" r="5" />
              </g>
              <g fill="none" stroke="#9dc4f7" strokeWidth="1.4" strokeDasharray="5 6" opacity=".8">
                <path d="M110 118Q190 60 264 104" />
                <path d="M264 104Q300 130 320 150" />
                <path d="M320 150Q380 150 420 188" />
              </g>
            </svg>
          </div>
          <div>
            <span className="abv-eyebrow">{copy.brands.eyebrow}</span>
            <h2>{copy.brands.title}</h2>
            <p className="abv-lead">{copy.brands.lead}</p>
            <div className="abv-brand-list">
              {copy.brands.items.map((brand) => (
                <div key={brand.name} className={`abv-brand${brand.muted ? ' is-muted' : ''}`}>
                  {brand.name}
                </div>
              ))}
            </div>
            <div className="abv-brand-cta">
              <Link href="/products" className="abv-btn abv-btn-outline">
                {copy.brands.more}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          </div>
        </div>
      </section>

      <section id="process" className="abv-section abv-process">
        <div className="abv-container">
          <span id="quality" className="abv-anchor" aria-hidden="true" />
          <span id="testing" className="abv-anchor" aria-hidden="true" />
          <div className="abv-process-head">
            <span className="abv-eyebrow">{copy.process.eyebrow}</span>
            <h2>{copy.process.title}</h2>
            <p className="abv-lead">{copy.process.lead}</p>
          </div>
          <div className="abv-steps">
            {copy.process.steps.map((step, index) => {
              const Icon = PROCESS_ICONS[index] || MessageSquare
              return (
                <div key={step.title} className="abv-step">
                  <div className="abv-step-ico" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="team" className="abv-section">
        <div className="abv-container abv-team-grid">
          <figure className="abv-team-photo">
            <img
              src="/images/about/about-team.webp"
              alt={copy.team.imageAlt}
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div>
            <span className="abv-eyebrow">{copy.team.eyebrow}</span>
            <h2>{copy.team.title}</h2>
            <p className="abv-lead">{copy.team.body}</p>
            <Link href="/inquiry" className="abv-btn abv-btn-primary">
              {copy.team.cta}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="contact" className="abv-cta">
        <img
          src="/images/about/about-cta.webp"
          alt=""
          className="abv-cta-bg"
          loading="lazy"
          decoding="async"
        />
        <div className="abv-cta-shade" aria-hidden="true" />
        <div className="abv-container abv-cta-inner">
          <h2>{copy.cta.title}</h2>
          <div className="abv-cta-row">
            <Link href="/inquiry" className="abv-btn abv-btn-light">
              {copy.cta.button}
              <span aria-hidden="true">→</span>
            </Link>
            <div className="abv-contact-line">
              {siteEmail ? (
                <a href={`mailto:${siteEmail}`}>
                  <Mail size={16} aria-hidden="true" />
                  {siteEmail}
                </a>
              ) : null}
              {sitePhone ? (
                <a href={`tel:${sitePhone.replace(/[^\d+]/g, '')}`}>
                  <PhoneCall size={16} aria-hidden="true" />
                  {sitePhone}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
