import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Check,
  ChevronRight,
  HardDrive,
  Headphones,
  MemoryStick,
} from 'lucide-react'
import type {Locale} from './i18n'
import {
  STORAGE_SPEC_ORDER,
  localize,
  standardStorageCopy,
  type StorageCategory,
} from './standard-storage-copy'

export type StandardStoragePage = 'overview' | 'ssd' | 'dram' | 'tf-sd'

const PAGE_CATEGORY: Record<Exclude<StandardStoragePage, 'overview'>, string> = {
  ssd: 'standard-storage-ssd',
  dram: 'standard-storage-dram',
  'tf-sd': 'standard-storage-tf-sd',
}

const CATEGORY_HREF: Record<string, string> = {
  'standard-storage-ssd': '/standard-storage/ssd',
  'standard-storage-dram': '/standard-storage/dram',
  'standard-storage-tf-sd': '/standard-storage/tf-sd',
}

const CATEGORY_MEDIA: Record<string, string> = {
  'standard-storage-ssd': '/images/standard-storage/category-ssd.png',
  'standard-storage-dram': '/images/standard-storage/category-ddr.png',
  'standard-storage-tf-sd': '/images/standard-storage/category-tfsd.png',
}

const CATEGORY_ICONS: Record<string, typeof HardDrive> = {
  'standard-storage-ssd': HardDrive,
  'standard-storage-dram': MemoryStick,
  'standard-storage-tf-sd': Boxes,
}

function CategoryIcon({ id, size = 15 }: { id: string; size?: number }) {
  const Icon = CATEGORY_ICONS[id] || Boxes
  return <Icon size={size} aria-hidden="true" />
}

function SeriesCard({ series, locale, labels }: {
  series: StorageCategory['groups'][number]['series'][number]
  locale: Locale
  labels: ReturnType<typeof standardStorageCopy>['labels']
}) {
  return (
    <article className="ab-std-card">
      <header className="ab-std-card-head">
        <strong className="ab-std-name">{localize(series.name, locale)}</strong>
        {series.tagline ? <span className="ab-std-tagline">{localize(series.tagline, locale)}</span> : null}
      </header>

      <dl className="ab-std-specs">
        {STORAGE_SPEC_ORDER.filter((key) => Boolean(series.specs[key])).map((key) => (
          <div key={key}>
            <dt>{labels[key]}</dt>
            <dd>{series.specs[key]}</dd>
          </div>
        ))}
      </dl>

      {series.features?.length ? (
        <div className="ab-std-block">
          <span className="ab-std-sub">{labels.features}</span>
          <ul className="ab-std-features">
            {series.features.map((feature) => (
              <li key={feature.en}>
                <Check size={13} aria-hidden="true" />
                <span>{localize(feature, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {series.scenarios?.length ? (
        <div className="ab-std-block">
          <span className="ab-std-sub">{labels.scenarios}</span>
          <ul className="ab-std-scenarios">
            {series.scenarios.map((scenario) => (
              <li key={scenario.en}>{localize(scenario, locale)}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  )
}

function CategoryDetail({ category, locale, labels }: {
  category: StorageCategory
  locale: Locale
  labels: ReturnType<typeof standardStorageCopy>['labels']
}) {
  return (
    <div className="ss-panel">
      {category.groups.map((group) => (
        <div key={group.title.en} className="ab-std-group">
          <div className="ab-std-group-head">
            <h2>{localize(group.title, locale)}</h2>
            {group.desc ? <p>{localize(group.desc, locale)}</p> : null}
          </div>
          <div className="ab-std-grid">
            {group.series.map((series) => (
              <SeriesCard key={series.name.en} series={series} locale={locale} labels={labels} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function StandardStorage({ page, locale }: { page: StandardStoragePage; locale: Locale }) {
  const copy = standardStorageCopy(locale)
  const overviewTitle = localize(copy.overviewTitle, locale)

  const crumbs = (
    <nav className="ss-crumbs" aria-label="Breadcrumb">
      <Link href="/">{localize(copy.breadcrumbHome, locale)}</Link>
      <ChevronRight size={13} aria-hidden="true" />
      <Link href="/products">{localize(copy.breadcrumbProducts, locale)}</Link>
      <ChevronRight size={13} aria-hidden="true" />
      {page === 'overview' ? (
        <span aria-current="page">{overviewTitle}</span>
      ) : (
        <Link href="/standard-storage">{overviewTitle}</Link>
      )}
      {page !== 'overview' ? (
        <>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">
            {localize(copy.categories.find((item) => item.id === PAGE_CATEGORY[page])!.title, locale)}
          </span>
        </>
      ) : null}
    </nav>
  )

  if (page === 'overview') {
    return (
      <div className="ab-page ss-page">
        <div className="ss-crumbbar">
          <div className="ab-wrap">{crumbs}</div>
        </div>

        <section className="ss-hero-band">
          <div className="ab-wrap ss-hero-grid">
            <div className="ss-hero-copy">
              <span className="ab-eyebrow">{copy.eyebrow}</span>
              <h1>{overviewTitle}</h1>
              <p className="ss-hero-sub">{localize(copy.overviewSubtitle, locale)}</p>
              <p className="ss-hero-desc">{localize(copy.overviewDesc, locale)}</p>
              <div className="ab-std-actions">
                <Link className="ab-std-btn" href="/inquiry?intent=sample">
                  {copy.sampleCta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className="ab-std-btn is-ghost" href="/inquiry?intent=consult">
                  <Headphones size={15} aria-hidden="true" />
                  {copy.consultCta}
                </Link>
              </div>
            </div>
            <div className="ss-hero-visual">
              <img
                src="/images/standard-storage/hero-standard-storage.png"
                alt=""
                width={1100}
                height={660}
                loading="eager"
                fetchPriority="high"
              />
            </div>
          </div>
        </section>

        <div className="ab-wrap ss-wrap ss-wrap-overview">
          <section className="ss-overview" aria-labelledby="ss-overview-title">
            <header className="ss-overview-head">
              <h2 id="ss-overview-title">{copy.title}</h2>
              <p>{copy.desc}</p>
            </header>
            <div className="ss-cat-grid">
              {copy.categories.map((category) => (
                <article key={category.id} className="ss-cat-card">
                  <div className="ss-cat-media">
                    <img
                      src={CATEGORY_MEDIA[category.id]}
                      alt=""
                      width={760}
                      height={340}
                      loading="lazy"
                    />
                    <span className="ab-std-badge ss-cat-badge">
                      <CategoryIcon id={category.id} size={13} />
                      {category.label}
                    </span>
                  </div>
                  <div className="ss-cat-body">
                    <h3>{localize(category.title, locale)}</h3>
                    <p>{localize(category.desc, locale)}</p>
                    <ul className="ss-pill-list">
                      {category.groups.flatMap((group) => group.series).map((series) => (
                        <li key={series.name.en}>{localize(series.name, locale)}</li>
                      ))}
                      {category.meta.map((item) => (
                        <li key={item.en} className="ss-meta-pill">{localize(item, locale)}</li>
                      ))}
                    </ul>
                    <Link className="ss-cat-card-link" href={CATEGORY_HREF[category.id]}>
                      {localize(copy.viewDetails, locale)}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <p className="ab-std-disclaimer">{copy.disclaimer}</p>
        </div>
      </div>
    )
  }

  const category = copy.categories.find((item) => item.id === PAGE_CATEGORY[page])!
  const others = copy.categories.filter((item) => item.id !== category.id)

  return (
    <div className="ab-page ss-page">
      <div className="ab-wrap ss-wrap">
        {crumbs}
        <header className="ss-hero">
          <span className="ab-std-badge ss-hero-badge">
            <CategoryIcon id={category.id} size={14} />
            {category.label}
          </span>
          <h1>{localize(category.title, locale)}</h1>
          <p>{localize(category.desc, locale)}</p>
          <div className="ab-std-actions">
            <Link className="ab-std-btn" href="/inquiry?intent=sample">
              {copy.sampleCta}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="ab-std-btn is-ghost" href="/inquiry?intent=consult">
              {copy.consultCta}
            </Link>
          </div>
        </header>

        <CategoryDetail category={category} locale={locale} labels={copy.labels} />

        <p className="ab-std-disclaimer">{copy.disclaimer}</p>

        <section className="ss-others" aria-labelledby="ss-others-title">
          <h2 id="ss-others-title">{localize(copy.otherCategories, locale)}</h2>
          <div className="ss-other-grid">
            {others.map((item) => (
              <Link key={item.id} className="ss-other-card" href={CATEGORY_HREF[item.id]}>
                <CategoryIcon id={item.id} size={16} />
                <span>{localize(item.title, locale)}</span>
                <ArrowRight size={14} aria-hidden="true" className="ss-other-arrow" />
              </Link>
            ))}
          </div>
          <Link className="ss-back" href="/standard-storage">
            <ArrowLeft size={14} aria-hidden="true" />
            {localize(copy.backOverview, locale)}
          </Link>
        </section>
      </div>
    </div>
  )
}
