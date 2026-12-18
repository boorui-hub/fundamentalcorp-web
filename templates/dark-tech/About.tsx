'use client'

import type { SiteSetting } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Box,
  Boxes,
  Check,
  CircleCheckBig,
  Cpu,
  Factory,
  FileCheck,
  FileCheck2,
  GitMerge,
  Globe,
  Headphones,
  LayoutTemplate,
  Layers,
  Mail,
  MapPin,
  Microscope,
  Network,
  PackageCheck,
  PhoneCall,
  Quote,
  ReceiptText,
  Scan,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Upload,
  UsersRound,
  Zap
} from 'lucide-react'
import { useI18n } from './i18n'
import { ABOUT_COPY } from './about-copy'

const METRIC_ICONS = [Layers, Zap, ShieldCheck, UsersRound]
const OVERVIEW_ICONS = [BadgeCheck, BadgeCheck, BadgeCheck]
const INNOVATION_ICONS = [Cpu, GitMerge, Zap]
const QUALITY_ICONS = [ShieldAlert, FileCheck, Headphones]
const FEATURE_ICONS = [FileCheck2, LayoutTemplate, Box, TrendingUp]
const PROCESS_ICONS = [Upload, SearchCheck, ReceiptText, PackageCheck]
const PROCESS_TONES = ['is-blue', 'is-navy', 'is-emerald', 'is-violet']
const HUB_IMAGES = ['/images/about/hub-shenzhen.jpg', '/images/about/hub-hongkong.jpg']
const TEAM_IMAGES = ['/images/about/team-fae.jpg', '/images/about/team-supply.jpg', '/images/about/team-warehouse.jpg']

const HIGHLIGHTS = ({ items, icons }: { items: string[]; icons: typeof OVERVIEW_ICONS }) => (
  <ul className="ab-highlights">
    {items.map((item, i) => {
      const Icon = icons[i] || BadgeCheck
      return (
        <li key={item}>
          <Icon size={16} aria-hidden="true" />
          <span>{item}</span>
        </li>
      )
    })}
  </ul>
)

export default function About({ settings }: { settings?: SiteSetting }) {
  const { locale } = useI18n()
  const copy = ABOUT_COPY[locale]
  const root = useRef<HTMLDivElement>(null)
  const sitePhone = settings?.phone?.trim()
  const siteEmail = settings?.contactEmail?.trim()

  useEffect(() => {
    const page = root.current
    if (!page) return
    const nodes = Array.from(page.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(node => node.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    )
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="ab-page" ref={root}>
      <section id="about" className="ab-hero">
        <div className="ab-wrap">
          <header className="ab-hero-head">
            <div className="ab-kicker">
              <span>{copy.hero.kicker}</span>
              <i aria-hidden="true">/</i>
              <span>{copy.hero.kickerNative}</span>
            </div>
            <h1>
              <span className="ab-title-lead">{copy.hero.titleLead}</span>
              <span className="ab-title-accent">{copy.hero.titleAccent}</span>
            </h1>
            <p className="ab-hero-sub">
              {copy.hero.subtitle.map((line, i) => (
                <span key={i} className="ab-subline">{line}</span>
              ))}
            </p>
          </header>

          <div className="ab-gallery" data-reveal>
            <figure className="ab-photo ab-photo-main">
              <Image
                src="/images/about/team.jpg"
                alt={copy.hero.team.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
              <div className="ab-photo-shade" aria-hidden="true" />
              <figcaption>
                <span className="ab-photo-tag">{copy.hero.team.tag}</span>
                <p className="ab-photo-title">{copy.hero.team.title}</p>
                <p className="ab-photo-body">{copy.hero.team.body}</p>
              </figcaption>
            </figure>

            <div className="ab-gallery-side">
              <figure className="ab-photo ab-photo-small is-logistics">
                <Image
                  src="/images/about/logistics.jpg"
                  alt={copy.hero.logistics.alt}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 28vw"
                />
                <div className="ab-photo-shade" aria-hidden="true" />
                <figcaption>
                  <span className="ab-photo-label"><Boxes size={15} aria-hidden="true" />{copy.hero.logistics.label}</span>
                  <p className="ab-photo-small-title">{copy.hero.logistics.title}</p>
                  <p className="ab-photo-meta">{copy.hero.logistics.meta}</p>
                </figcaption>
              </figure>

              <figure className="ab-photo ab-photo-small is-lab">
                <Image
                  src="/images/about/lab.jpg"
                  alt={copy.hero.lab.alt}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 28vw"
                />
                <div className="ab-photo-shade" aria-hidden="true" />
                <figcaption>
                  <span className="ab-photo-label"><Microscope size={15} aria-hidden="true" />{copy.hero.lab.label}</span>
                  <p className="ab-photo-small-title">{copy.hero.lab.title}</p>
                  <p className="ab-photo-meta">{copy.hero.lab.meta}</p>
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="ab-metrics">
            {copy.hero.metrics.map((metric, i) => {
              const Icon = METRIC_ICONS[i] || Layers
              return (
                <div key={metric.label} className={`ab-metric is-${metric.tone}`} data-reveal>
                  <span className="ab-metric-icon"><Icon size={23} aria-hidden="true" /></span>
                  <div>
                    <p className="ab-metric-value">{metric.value}</p>
                    <p className="ab-metric-label">{metric.label}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="pillars" className="ab-section ab-pillars">
        <div className="ab-wrap">
          <header className="ab-section-head" data-reveal>
            <span className="ab-eyebrow">{copy.pillars.eyebrow}</span>
            <h2>{copy.pillars.title}</h2>
            <p>{copy.pillars.desc}</p>
          </header>

          <article className="ab-pillar" data-reveal>
            <aside className="ab-pillar-aside">
              <div className="ab-pillar-no">
                <span>{copy.pillars.overview.index}</span>
                <div>
                  <span className="ab-pillar-label">{copy.pillars.overview.label}</span>
                  <h3>{copy.pillars.overview.title}</h3>
                </div>
              </div>
              <p className="ab-pillar-intro">{copy.pillars.overview.intro}</p>
              <HIGHLIGHTS items={copy.pillars.overview.highlights} icons={OVERVIEW_ICONS} />
            </aside>
            <div className="ab-pillar-body">
              <p>{copy.pillars.overview.lead}</p>
              <div className="ab-callout">
                <h4><Network size={17} aria-hidden="true" />{copy.pillars.overview.network.title}</h4>
                <p>{copy.pillars.overview.network.intro}</p>
                <ul>
                  {copy.pillars.overview.network.hubs.map(hub => (
                    <li key={hub.name}>
                      <strong>{hub.name}</strong>
                      <span>{hub.body}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="ab-pillar-closing">
                {copy.pillars.overview.closingLead}
                <mark>{copy.pillars.overview.closingStrong}</mark>
              </p>
            </div>
          </article>

          <article id="standard-storage" className="ab-pillar" data-reveal>
            <aside className="ab-pillar-aside">
              <div className="ab-pillar-no">
                <span>{copy.pillars.innovation.index}</span>
                <div>
                  <span className="ab-pillar-label">{copy.pillars.innovation.label}</span>
                  <h3>{copy.pillars.innovation.title}</h3>
                </div>
              </div>
              <p className="ab-pillar-intro">{copy.pillars.innovation.intro}</p>
              <HIGHLIGHTS items={copy.pillars.innovation.highlights} icons={INNOVATION_ICONS} />
            </aside>
            <div className="ab-pillar-body">
              <p>
                {copy.pillars.innovation.lead}
                <strong>{copy.pillars.innovation.leadStrong}</strong>
              </p>
              <div className="ab-feature-grid">
                {copy.pillars.innovation.features.map((feature, i) => {
                  const Icon = FEATURE_ICONS[i] || Cpu
                  const featureId = ['embedded-emmc-ufs', 'embedded-lpddr', 'standard-storage-ssd-dram', 'standard-storage-tf-sd'][i]
                  const featureLinks = [
                    [],
                    [],
                    [
                      { label: 'SSD', href: '/standard-storage/ssd' },
                      { label: locale === 'zh' ? 'DDR 内存条' : 'DDR memory', href: '/standard-storage/dram' },
                    ],
                    [
                      {
                        label: locale === 'zh' ? 'TF / SD 存储卡' : 'TF / SD cards',
                        href: '/standard-storage/tf-sd',
                      },
                    ],
                  ][i] || []
                  return (
                    <div key={feature.title} id={featureId} className="ab-feature">
                      <h5><Icon size={16} aria-hidden="true" />{feature.title}</h5>
                      <p>{feature.body}</p>
                      {featureLinks.length > 0 ? (
                        <p className="ab-feature-links">
                          {featureLinks.map((link) => (
                            <Link key={link.href} className="ab-feature-link" href={link.href}>
                              {link.label}
                              <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          ))}
                        </p>
                      ) : null}
                    </div>
                  )
                })}
              </div>
              <p className="ab-pillar-outro">{copy.pillars.innovation.outro}</p>
            </div>
          </article>

          <article id="quality" className="ab-pillar" data-reveal>
            <aside className="ab-pillar-aside">
              <div className="ab-pillar-no">
                <span>{copy.pillars.quality.index}</span>
                <div>
                  <span className="ab-pillar-label">{copy.pillars.quality.label}</span>
                  <h3>{copy.pillars.quality.title}</h3>
                </div>
              </div>
              <p className="ab-pillar-intro">{copy.pillars.quality.intro}</p>
              <HIGHLIGHTS items={copy.pillars.quality.highlights} icons={QUALITY_ICONS} />
            </aside>
            <div className="ab-pillar-body">
              <p>
                {copy.pillars.quality.leadStart}
                <strong>{copy.pillars.quality.leadStrong}</strong>
                {copy.pillars.quality.leadEnd}
              </p>
              <div className="ab-inspection">
                <h4><Scan size={17} aria-hidden="true" />{copy.pillars.quality.inspection.title}</h4>
                <div className="ab-inspection-grid">
                  {copy.pillars.quality.inspection.levels.map(level => (
                    <div key={level.title}>
                      <strong>{level.title}</strong>
                      <p>{level.body}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="ab-services">
                <h4>{copy.pillars.quality.services.title}</h4>
                <ul>
                  {copy.pillars.quality.services.items.map(item => (
                    <li key={item.title}>
                      <Check size={16} aria-hidden="true" />
                      <span>
                        <strong>{item.title}</strong>
                        {item.body}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="warehouses" className="ab-section ab-warehouses">
        <div className="ab-wrap">
          <header className="ab-section-head ab-center" data-reveal>
            <span className="ab-eyebrow">{copy.warehouses.eyebrow}</span>
            <h2>{copy.warehouses.title}</h2>
            <p>{copy.warehouses.desc}</p>
          </header>

          <div className="ab-hub-grid">
            {copy.warehouses.hubs.map((hub, i) => (
              <article key={hub.title} className={`ab-hub is-${hub.tone}`} data-reveal>
                <div className="ab-hub-media">
                  <Image
                    src={HUB_IMAGES[i] || HUB_IMAGES[0]}
                    alt={hub.alt}
                    fill
                    sizes="(max-width: 900px) 100vw, 45vw"
                  />
                  <span className="ab-hub-badge">
                    {hub.tone === 'blue' ? <MapPin size={14} aria-hidden="true" /> : <Globe size={14} aria-hidden="true" />}
                    {hub.badge}
                  </span>
                  <span className="ab-hub-overlay">{hub.overlay}</span>
                </div>
                <div className="ab-hub-content">
                  <div className="ab-hub-title">
                    <h3>{hub.title}</h3>
                    <span>{hub.tag}</span>
                  </div>
                  <p className="ab-hub-operator">{hub.operator}</p>
                  <p className="ab-hub-desc">{hub.body}</p>
                  <ul className="ab-hub-specs">
                    {hub.specs.map(spec => (
                      <li key={spec}>
                        <CircleCheckBig size={15} aria-hidden="true" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="ab-hub-foot">
                  <span>{hub.coverage}</span>
                  <Link href={`/inquiry?product=${encodeURIComponent(hub.action)}`}>
                    {hub.action}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="ab-section ab-process">
        <div className="ab-wrap">
          <header className="ab-section-head ab-center" data-reveal>
            <span className="ab-eyebrow">{copy.process.eyebrow}</span>
            <h2>
              {copy.process.titleLine1}
              <span>{copy.process.titleLine2}</span>
            </h2>
            <p>{copy.process.desc}</p>
          </header>

          <div className="ab-process-grid">
            <div className="ab-process-line" aria-hidden="true" />
            {copy.process.steps.map((step, i) => {
              const Icon = PROCESS_ICONS[i] || Upload
              return (
                <article key={step.title} className={`ab-step ${PROCESS_TONES[i] || 'is-blue'}`} data-reveal>
                  <div className="ab-step-top">
                    <span className="ab-step-icon"><Icon size={21} aria-hidden="true" /></span>
                    <span className="ab-step-no">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <span className="ab-step-meta">{step.meta}</span>
                </article>
              )
            })}
          </div>

          <div className="ab-industries" data-reveal>
            <div className="ab-industries-head">
              <span className="ab-industries-icon"><Factory size={19} aria-hidden="true" /></span>
              <div>
                <strong>{copy.process.industries.title}</strong>
                <small>{copy.process.industries.label}</small>
              </div>
            </div>
            <div className="ab-industries-list">
              {copy.process.industries.items.map(item => <span key={item}>{item}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section id="team" className="ab-section ab-team">
        <div className="ab-wrap">
          <header className="ab-section-head ab-center" data-reveal>
            <span className="ab-eyebrow">{copy.team.eyebrow}</span>
            <h2>{copy.team.title}</h2>
            <p>{copy.team.desc}</p>
          </header>

          <div className="ab-team-grid">
            {copy.team.cards.map((card, i) => (
              <article key={card.title} className="ab-team-card" data-reveal>
                <div className="ab-team-media">
                  <Image
                    src={TEAM_IMAGES[i] || TEAM_IMAGES[0]}
                    alt={card.alt}
                    fill
                    sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 32vw"
                  />
                  <span>{card.tag}</span>
                </div>
                <div className="ab-team-body">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <div className="ab-team-foot">
                    <span>{card.footLeft}</span>
                    <strong>{card.footRight}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="commitment" className="ab-commitment">
        <div className="ab-wrap ab-commitment-inner" data-reveal>
          <span className="ab-quote-icon"><Quote size={30} aria-hidden="true" /></span>
          <blockquote>
            <p>
              {copy.commitment.quoteLead}
              <span>{copy.commitment.quoteAccent}</span>
            </p>
          </blockquote>
          <div className="ab-commitment-actions">
            <Link href="/inquiry" className="ab-btn ab-btn-primary">
              {copy.commitment.primary}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            {sitePhone ? (
              <a href={`tel:${sitePhone.replace(/[^\d+]/g, '')}`} className="ab-btn ab-btn-secondary">
                <PhoneCall size={17} aria-hidden="true" />
                {sitePhone}
              </a>
            ) : siteEmail ? (
              <a href={`mailto:${siteEmail}`} className="ab-btn ab-btn-secondary">
                <Mail size={17} aria-hidden="true" />
                {siteEmail}
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}
