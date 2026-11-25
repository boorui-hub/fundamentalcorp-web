'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Application, Product } from '@/payload-types'
import { applicationImage } from '@/lib/application-content'
import { useI18n } from './i18n'

export default function ApplicationShowcase({
  applications,
  products,
}: {
  applications: Application[]
  products: Product[]
}) {
  const { t, locale } = useI18n()
  const [selected, setSelected] = useState(applications[0]?.slug)
  const app = applications.find((d) => d.slug === selected) || applications[0]
  if (!app)
    return (
      <div className="empty-state">
        {t('apps.empty_title', '应用资料整理中。')}
        <Link href="/inquiry">{t('apps.empty_link', '提交应用需求')}</Link>
      </div>
    )
  const media = applicationImage(app, true)
  const related = products.filter(
    (p) =>
      p.applications?.some((a) => a === app.industry) ||
      p.scenarios?.some((a) => (typeof a === 'object' ? a.id : a) === app.id)
  )
  return (
    <div className="application-showcase">
      <div
        className="application-switcher"
        aria-label={t('apps.switcher_aria', '选择应用场景')}
      >
        {applications.map((a, i) => (
          <button
            type="button"
            key={a.id}
            aria-pressed={a.slug === app.slug}
            onClick={() => setSelected(a.slug)}
          >
            <small>0{i + 1}</small>
            {a.title}
            <ArrowUpRight size={18} />
          </button>
        ))}
      </div>
      <div className="application-stage" key={app.slug}>
        <Image src={media.src} alt={media.alt} fill sizes="(max-width:760px) 100vw, 75vw" />
        <div className="application-stage-shade" />
        <div className="application-stage-copy">
          <span className="eyebrow">{app.eyebrow || 'APPLICATION'}</span>
          <h3>{app.headline || app.title}</h3>
          <p>{app.description}</p>
          <div className="application-products">
            {related.length ? (
              related.map((p) => (
                <Link key={p.id} href={'/products/' + p.slug}>
                  {p.category}
                  {p.isSample ? ` · ${t('apps.sample_badge', '参考配置')}` : ''}{' '}
                  <ArrowUpRight size={14} />
                </Link>
              ))
            ) : (
              <span>{t('apps.related_empty', '具体产品适配请咨询工程师')}</span>
            )}
          </div>
          <Link className="industry-quiet" href={'/applications/' + app.slug}>
            {t('apps.explore', '探索')}
            {app.title} <ArrowUpRight size={18} />
          </Link>
        </div>
        {media.illustration && (
          <small className="scene-caption">{t('apps.illustration', '应用场景示意')}</small>
        )}
      </div>
    </div>
  )
}
