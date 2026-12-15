'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { SiteSetting } from '@/payload-types'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CircleCheckBig,
  Cpu,
  Factory,
  FileText,
  Globe2,
  Handshake,
  Mail,
  MapPin,
  Microchip,
  PackageCheck,
  ScanLine,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react'
import { useI18n } from './i18n'
import { PARTNERSHIP_COPY } from './partnership-copy'
import { contactEmailFor } from '@/lib/contact-emails'

const SUPPORT_ICONS = [FileText, Truck, PackageCheck, Cpu, ShieldCheck, Globe2]
const TYPE_ICONS = [Building2, Microchip, Factory]

export default function Partnership({ settings }: { settings?: SiteSetting }) {
  const { locale } = useI18n()
  const copy = PARTNERSHIP_COPY[locale === 'zh' ? 'zh' : 'en']
  const root = useRef<HTMLDivElement>(null)
  // 合作咨询邮箱读后台「合作咨询」渠道；未填时退回默认联系邮箱，两者都为空则不渲染邮件入口。
  const email = contactEmailFor(settings, 'partners')

  useEffect(() => {
    const page = root.current
    if (!page) return
    const nodes = Array.from(page.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -6% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="pt-page" ref={root}>
      <section className="pt-hero">
        <div className="pt-hero-media" aria-hidden="true" />
        <div className="pt-wrap">
          <span className="pt-kicker">{copy.hero.kicker}</span>
          <h1>
            <span>{copy.hero.titleLine1}</span>
            <span className="pt-title-accent">{copy.hero.titleLine2}</span>
          </h1>
          <div className="pt-hero-lead">
            {copy.hero.lead.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="pt-hero-actions">
            <Link href="/inquiry" className="pt-btn pt-btn-primary">
              <Handshake size={18} aria-hidden="true" />
              {copy.hero.primary}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/products" className="pt-btn pt-btn-ghost">
              {copy.hero.secondary}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <ul className="pt-facts">
            {copy.hero.facts.map((fact) => (
              <li key={fact.label}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pt-section pt-intro">
        <div className="pt-wrap pt-intro-grid">
          <header data-reveal>
            <span className="pt-eyebrow">{copy.intro.eyebrow}</span>
            <h2>{copy.intro.title}</h2>
          </header>
          <div className="pt-intro-body" data-reveal>
            {copy.intro.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

      </section>

      <section className="pt-section pt-types">
        <div className="pt-wrap">
          <header className="pt-section-head" data-reveal>
            <span className="pt-eyebrow">{copy.types.eyebrow}</span>
            <h2>{copy.types.title}</h2>
            <p>{copy.types.desc}</p>
          </header>
          <div className="pt-type-grid">
            {copy.types.items.map((item, i) => {
              const Icon = TYPE_ICONS[i] || Handshake
              return (
                <article key={item.index} className="pt-type" data-reveal>
                  <div className="pt-type-top">
                    <span className="pt-type-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="pt-type-index">{item.index}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="pt-type-alt">{item.titleEn}</p>
                  <p className="pt-type-intro">{item.intro}</p>
                  <div className="pt-type-list">
                    <span className="pt-type-label">{locale === 'zh' ? '合作方向' : 'Focus areas'}</span>
                    <ul>
                      {item.directions.map((direction) => (
                        <li key={direction}>
                          <Check size={14} aria-hidden="true" />
                          <span>{direction}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-type-foot">
                    <span className="pt-fit-label">{locale === 'zh' ? '适合企业' : 'Best fit'}</span>
                    <ul className="pt-fit">
                      {item.fit.split('·').map((tag) => (
                        <li key={tag}>{tag.trim()}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pt-section pt-products">
        <div className="pt-wrap">
          <header className="pt-section-head" data-reveal>
            <span className="pt-eyebrow">{copy.products.eyebrow}</span>
            <h2>{copy.products.title}</h2>
            <p>{copy.products.desc}</p>
          </header>
          <div className="pt-product-grid">
            {copy.products.groups.map((group, i) => (
              <article key={group.label} className={`pt-product is-${i === 0 ? 'embedded' : 'standard'}`} data-reveal>
                <header>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{group.label}</h3>
                </header>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>
                      <CircleCheckBig size={15} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="pt-note" data-reveal>
            {copy.products.note}
          </p>

          <div className="pt-synergy" data-reveal>
            <MapPin size={18} aria-hidden="true" />
            <p>{copy.products.synergy}</p>
          </div>
        </div>
      </section>

      <section className="pt-section pt-support">
        <div className="pt-wrap">
          <header className="pt-section-head" data-reveal>
            <span className="pt-eyebrow">{copy.support.eyebrow}</span>
            <h2>{copy.support.title}</h2>
            <p>{copy.support.desc}</p>
          </header>
          <div className="pt-support-grid">
            {copy.support.items.map((item, i) => {
              const Icon = SUPPORT_ICONS[i] || Check
              return (
                <article key={item.title} className="pt-support-card" data-reveal>
                  <span className="pt-support-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pt-section pt-commercial">
        <div className="pt-wrap pt-commercial-grid">
          <header data-reveal>
            <span className="pt-eyebrow">{copy.commercial.eyebrow}</span>
            <h2>{copy.commercial.title}</h2>
            <p>{copy.commercial.desc}</p>
          </header>
          <ol className="pt-commercial-list">
            {copy.commercial.items.map((item, i) => (
              <li key={item.title} data-reveal>
                <span className="pt-commercial-no">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pt-section pt-process">
        <div className="pt-wrap">
          <header className="pt-section-head" data-reveal>
            <span className="pt-eyebrow">{copy.process.eyebrow}</span>
            <h2>{copy.process.title}</h2>
            <p>{copy.process.desc}</p>
          </header>
          <div className="pt-process-grid">
            {copy.process.steps.map((step) => (
              <article key={step.step} className="pt-step" data-reveal>
                <span className="pt-step-no">{step.step.replace('STEP ', '')}</span>
                <span className="pt-step-label">{step.step}</span>
                <h3>{step.title}</h3>
                <p className="pt-step-alt">{step.titleEn}</p>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pt-section pt-expect">
        <div className="pt-wrap pt-expect-grid">
          <header data-reveal>
            <span className="pt-eyebrow">{copy.expect.eyebrow}</span>
            <h2>{copy.expect.title}</h2>
          </header>
          <div data-reveal>
            <ul className="pt-expect-list">
              {copy.expect.items.map((item) => (
                <li key={item}>
                  <Check size={16} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-expect-closing">
              <Users size={18} aria-hidden="true" />
              {copy.expect.closing}
            </p>
          </div>
        </div>
      </section>

      <section className="pt-cta">
        <div className="pt-wrap pt-cta-inner" data-reveal>
          <div>
            <span className="pt-eyebrow">{copy.cta.company}</span>
            <h2>{copy.cta.title}</h2>
            <p className="pt-cta-slogan">{copy.cta.slogan}</p>
          </div>
          <div className="pt-cta-side">
            <Link href="/inquiry" className="pt-btn pt-btn-primary">
              {copy.cta.primary}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            {email && (
              <a className="pt-cta-link" href={`mailto:${email}`}>
                <Mail size={16} aria-hidden="true" />
                <span>
                  {copy.cta.emailLabel}
                  <strong>{email}</strong>
                </span>
              </a>
            )}
            <span className="pt-cta-link is-static">
              <ScanLine size={16} aria-hidden="true" />
              <span>
                {copy.cta.siteLabel}
                <strong>fundamentalcorp.com</strong>
              </span>
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

