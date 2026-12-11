'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Search } from 'lucide-react'
import { useMemo } from 'react'
import type { ComponentProps } from 'react'
import type { Application, Media, Product } from '@/payload-types'
import type { TemplatePages } from '../contracts'
import { useI18n } from './i18n'

type Props = ComponentProps<TemplatePages['Home']>

const mediaUrl = (image: number | Media | null | undefined) =>
  image && typeof image === 'object' && image.url ? image.url : null

/* 图片只来自 CMS 真实素材；没有素材时显示类目/型号文字，不使用任何虚构图片。 */
function MediaFill({
  image,
  label,
  sizes
}: {
  image: number | Media | null | undefined
  label: string
  sizes: string
}) {
  const url = mediaUrl(image)
  if (!url) return <span className="kw-media-fallback">{label}</span>
  return <Image src={url} alt={label} fill sizes={sizes} className="kw-media-image" />
}

export default function Home({ settings, products = [], applications = [], news = [], catalogMenu }: Props) {
  const { t } = useI18n()
  const brand = settings.brandName || 'Fundamental'

  const seriesDescriptions = useMemo(
    () => new Map((catalogMenu?.series ?? []).map((series) => [series.id, series.description || ''])),
    [catalogMenu]
  )

  const models = useMemo(
    () => products.filter((product) => product.recordType === 'model' && product.modelNumber),
    [products]
  )

  /* 主力型号：优先参数已确认且有真实图片的已发布型号。 */
  const flagships = useMemo(() => {
    const withImage = models.filter((product) => mediaUrl(product.image))
    const confirmed = withImage.filter((product) => product.specificationsConfirmed)
    return (confirmed.length >= 2 ? confirmed : withImage.length >= 2 ? withImage : models).slice(0, 2)
  }, [models])

  /* 类目磁贴：按已发布产品的真实类目聚合。 */
  const categoryTiles = useMemo(() => {
    const map = new Map<string, { key: string; name: string; count: number; image: Product['image'] }>()
    for (const product of products) {
      const existing = map.get(product.category)
      if (existing) {
        existing.count += 1
        if (!mediaUrl(existing.image) && mediaUrl(product.image)) existing.image = product.image
        continue
      }
      map.set(product.category, { key: product.category, name: product.category, count: 1, image: product.image })
    }
    return [...map.values()].map((tile) => ({
      ...tile,
      href: `/products?category=${encodeURIComponent(tile.name)}`
    }))
  }, [products])

  /* 旗舰系列：按系列关系聚合，没有系列关系时退回类目。 */
  const seriesRows = useMemo(() => {
    const bySeries = new Map<number, { key: string; name: string; category: string; description: string; href: string; items: Product[] }>()
    for (const product of products) {
      const series = product.series && typeof product.series === 'object' ? product.series : null
      if (!series) continue
      const existing = bySeries.get(series.id)
      if (existing) {
        existing.items.push(product)
        continue
      }
      bySeries.set(series.id, {
        key: `series-${series.id}`,
        name: series.name,
        category: series.category,
        description: seriesDescriptions.get(series.id) || series.summary || '',
        href: `/products/series/${series.slug}`,
        items: [product]
      })
    }

    const groups = bySeries.size
      ? [...bySeries.values()]
      : categoryTiles.map((tile) => ({
          key: `category-${tile.key}`,
          name: tile.name,
          category: tile.name,
          description: '',
          href: tile.href,
          items: products.filter((product) => product.category === tile.name)
        }))

    return groups.map((group) => ({
      ...group,
      count: group.items.length,
      image: group.items.find((item) => mediaUrl(item.image))?.image ?? null
    }))
  }, [products, seriesDescriptions, categoryTiles])

  const flagshipSeries = seriesRows.slice(0, 2)
  const sceneCards = applications.slice(0, 4)
  const matrixRows = models.slice(0, 8)
  const articles = news.slice(0, 3)

  const poster = settings.heroPoster && typeof settings.heroPoster === 'object' ? settings.heroPoster : null
  const heroSrc = poster?.url || '/images/kowin/hero-chip.jpg'

  const supportItems = [
    { title: t('support.selection.title'), desc: t('support.selection.desc'), href: '/products/selection' },
    { title: t('support.documents.title'), desc: t('support.documents.desc'), href: '/documents' },
    { title: t('support.sample.title'), desc: t('support.sample.desc'), href: '/inquiry' },
    { title: t('support.apps.title'), desc: t('support.apps.desc'), href: '/applications' }
  ]

  const statusLabel = (product: Product) =>
    product.isSample ? t('matrix.status.sample') : product.specificationsConfirmed ? t('matrix.status.confirmed') : t('matrix.status.pending')

  const sceneLabel = (application: Application) => application.industry || application.eyebrow || 'APPLICATION'

  return (
    <div className="kw-home">
      {/* 首屏：左侧主张与料号搜索，右侧大幅产品视觉 */}
      <section className="kw-hero">
        <div className="kw-container kw-hero-inner">
          <div className="kw-hero-copy">
            <p className="kw-kicker">
              {brand} · {t('hero.kicker')}
            </p>
            <h1 className="kw-hero-title">
              {t('hero.title1')}
              <span>{t('hero.title2')}</span>
            </h1>
            <p className="kw-hero-desc">{t('hero.desc')}</p>

            <form className="kw-search" action="/products" method="get" role="search">
              <label className="kw-search-label" htmlFor="kw-q">
                {t('hero.searchLabel')}
              </label>
              <div className="kw-search-row">
                <Search size={18} className="kw-search-icon" aria-hidden="true" />
                <input id="kw-q" name="q" placeholder={t('hero.searchPlaceholder')} />
                <button type="submit" className="kw-btn kw-btn-dark">
                  {t('hero.searchBtn')}
                </button>
              </div>
            </form>

            <div className="kw-hero-actions">
              <Link className="kw-btn kw-btn-dark" href="/inquiry">
                {t('hero.rfq')}
              </Link>
              <Link className="kw-btn kw-btn-outline" href="/documents">
                {t('hero.datasheet')}
              </Link>
            </div>
          </div>

          <div className="kw-hero-visual">
            <Image src={heroSrc} alt="" fill priority sizes="(max-width: 900px) 100vw, 48vw" className="kw-hero-image" />
          </div>
        </div>
      </section>

      {/* 信任带：只用可核验计数 */}
      <section className="kw-trust">
        <div className="kw-container">
          <p className="kw-trust-title">{t('trust.title')}</p>
          <dl className="kw-trust-grid">
            <div>
              <dd>{models.length}</dd>
              <dt>{t('hero.statModels')}</dt>
            </div>
            <div>
              <dd>{seriesRows.length}</dd>
              <dt>{t('hero.statSeries')}</dt>
            </div>
            <div>
              <dd>{applications.length}</dd>
              <dt>{t('hero.statApps')}</dt>
            </div>
            <div>
              <dd>{categoryTiles.length}</dd>
              <dt>{t('hero.statCategories')}</dt>
            </div>
          </dl>
        </div>
      </section>

      {/* 主力型号：两栏大卡 */}
      <section className="kw-section" id="flagship">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('flagship.eyebrow')}</p>
            <h2>{t('flagship.title')}</h2>
            <p className="kw-section-desc">{t('flagship.desc')}</p>
          </header>

          {flagships.length ? (
            <div className="kw-flagship-grid">
              {flagships.map((product) => (
                <article className="kw-flagship-card" key={product.id}>
                  <Link className="kw-flagship-media" href={`/products/${product.slug}`}>
                    <MediaFill image={product.image} label={product.category} sizes="(max-width: 900px) 100vw, 46vw" />
                  </Link>
                  <div className="kw-flagship-body">
                    <span className="kw-chip">{product.category}</span>
                    <h3>
                      <Link href={`/products/${product.slug}`}>{product.name}</Link>
                    </h3>
                    <p className="kw-mono kw-flagship-model">{product.modelNumber}</p>
                    <ul className="kw-spec-pills">
                      {product.capacity && <li>{product.capacity}</li>}
                      {product.interface && <li>{product.interface}</li>}
                      {product.temperature && <li>{product.temperature}</li>}
                      {product.package && <li>{product.package}</li>}
                    </ul>
                    <Link className="kw-btn kw-btn-dark" href={`/products/${product.slug}`}>
                      {t('flagship.view')}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('flagship.empty')}</p>
          )}
        </div>
      </section>

      {/* 类目磁贴 */}
      <section className="kw-section kw-section-paper" id="categories">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('categories.eyebrow')}</p>
            <h2>{t('categories.title')}</h2>
          </header>

          {categoryTiles.length ? (
            <div className="kw-category-grid">
              {categoryTiles.map((tile) => (
                <Link className="kw-category-tile" href={tile.href} key={tile.key}>
                  <div className="kw-category-media">
                    <MediaFill image={tile.image} label={tile.name} sizes="(max-width: 760px) 50vw, 20vw" />
                  </div>
                  <div className="kw-category-body">
                    <h3>{tile.name}</h3>
                    <span>
                      {tile.count} {t('categories.models')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('categories.empty')}</p>
          )}
        </div>
      </section>

      {/* 旗舰系列：两栏横幅 */}
      <section className="kw-section" id="series">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('series.eyebrow')}</p>
            <h2>{t('series.title')}</h2>
            <p className="kw-section-desc">{t('series.desc')}</p>
          </header>

          {flagshipSeries.length ? (
            <div className="kw-series-grid">
              {flagshipSeries.map((row) => (
                <Link className="kw-series-card" href={row.href} key={row.key}>
                  <div className="kw-series-media">
                    <MediaFill image={row.image} label={row.category} sizes="(max-width: 900px) 100vw, 46vw" />
                  </div>
                  <div className="kw-series-body">
                    <span className="kw-chip">{row.category}</span>
                    <h3>{row.name}</h3>
                    {row.description && <p>{row.description}</p>}
                    <span className="kw-series-meta">
                      {row.count} {t('series.models')}
                    </span>
                    <span className="kw-link">
                      {t('series.learnMore')} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="kw-empty">
              {t('series.empty')} <Link href="/inquiry">{t('series.emptyAction')}</Link>
            </p>
          )}

          <p className="kw-section-foot kw-section-foot-center">
            <Link className="kw-link" href="/products">
              {t('series.all')} →
            </Link>
          </p>
        </div>
      </section>

      {/* 场景入口：图片卡 */}
      <section className="kw-section kw-section-paper" id="applications">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('apps.eyebrow')}</p>
            <h2>{t('apps.title')}</h2>
            <p className="kw-section-desc">{t('apps.desc')}</p>
          </header>

          {sceneCards.length ? (
            <div className="kw-scene-grid">
              {sceneCards.map((application) => (
                <Link className="kw-scene-card" href={`/applications/${application.slug}`} key={application.id}>
                  <div className="kw-scene-media">
                    <MediaFill image={application.image} label={sceneLabel(application)} sizes="(max-width: 760px) 100vw, 30vw" />
                  </div>
                  <div className="kw-scene-body">
                    <span className="kw-chip">{sceneLabel(application)}</span>
                    <h3>{application.title}</h3>
                    <p>{application.headline || application.description}</p>
                    <span className="kw-link">
                      {t('apps.view')} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('apps.empty')}</p>
          )}
        </div>
      </section>

      {/* 参数速查：工程师停留最久的表 */}
      <section className="kw-section" id="matrix">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('matrix.eyebrow')}</p>
            <h2>{t('matrix.title')}</h2>
            <p className="kw-section-desc">{t('matrix.desc')}</p>
          </header>

          {matrixRows.length ? (
            <>
              <div className="kw-table-scroll">
                <table className="kw-matrix">
                  <thead>
                    <tr>
                      <th>{t('matrix.col.model')}</th>
                      <th>{t('matrix.col.name')}</th>
                      <th>{t('matrix.col.capacity')}</th>
                      <th>{t('matrix.col.interface')}</th>
                      <th>{t('matrix.col.temperature')}</th>
                      <th>{t('matrix.col.package')}</th>
                      <th>{t('matrix.col.status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matrixRows.map((product) => (
                      <tr className="kw-matrix-row" key={product.id}>
                        <th scope="row">
                          <Link className="kw-mono" href={`/products/${product.slug}`}>
                            {product.modelNumber}
                          </Link>
                        </th>
                        <td>{product.name}</td>
                        <td className="kw-mono">{product.capacity || t('matrix.pending')}</td>
                        <td className="kw-mono">{product.interface || t('matrix.pending')}</td>
                        <td className="kw-mono">{product.temperature || t('matrix.pending')}</td>
                        <td className="kw-mono">{product.package || t('matrix.pending')}</td>
                        <td>
                          <span className={`kw-status kw-status-${product.isSample ? 'sample' : product.specificationsConfirmed ? 'confirmed' : 'pending'}`}>
                            {statusLabel(product)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="kw-section-foot kw-section-foot-center">
                <Link className="kw-link" href="/products/selection">
                  {t('matrix.open')} →
                </Link>
              </p>
            </>
          ) : (
            <p className="kw-empty">
              {t('matrix.empty')} <Link href="/inquiry">{t('series.emptyAction')}</Link>
            </p>
          )}
        </div>
      </section>

      {/* 工程支持四入口 */}
      <section className="kw-section kw-section-paper" id="support">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('support.eyebrow')}</p>
            <h2>{t('support.title')}</h2>
          </header>

          <div className="kw-support-grid">
            {supportItems.map((item) => (
              <Link className="kw-support-item" href={item.href} key={item.href}>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <span className="kw-support-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 技术文章 */}
      <section className="kw-section" id="insights">
        <div className="kw-container">
          <header className="kw-section-head kw-section-head-center">
            <p className="kw-eyebrow">{t('news.eyebrow')}</p>
            <h2>{t('news.title')}</h2>
          </header>

          {articles.length ? (
            <div className="kw-news-grid">
              {articles.map((article) => (
                <article className="kw-news-card" key={article.id}>
                  <span className="kw-chip">{article.category || t('news.eyebrow')}</span>
                  <h3>
                    <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                  </h3>
                  <p>{article.summary}</p>
                  <Link className="kw-link" href={`/blog/${article.slug}`}>
                    {t('news.read')} →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="kw-empty">{t('news.empty')}</p>
          )}

          <p className="kw-section-foot kw-section-foot-center">
            <Link className="kw-link" href="/blog">
              {t('news.viewAll')} →
            </Link>
          </p>
        </div>
      </section>

      <section className="kw-cta">
        <div className="kw-container kw-cta-inner">
          <div>
            <h2>{t('cta.title')}</h2>
            <p>{t('cta.desc')}</p>
          </div>
          <Link className="kw-btn kw-btn-light" href="/inquiry">
            {t('cta.btn')}
          </Link>
        </div>
      </section>
    </div>
  )
}
