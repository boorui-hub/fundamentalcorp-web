'use client'

import React, {useEffect, useMemo, useState} from 'react'
import type {ComponentProps} from 'react'
import Link from 'next/link'
import {
  Activity,
  ArrowLeft,
  Box,
  Camera,
  Car,
  Cpu,
  Download,
  FileText,
  Headphones,
  ShieldCheck,
  Smartphone,
  Tablet,
  Tv,
  Watch
} from 'lucide-react'
import type {Product} from '@/payload-types'
import type {CatalogDoc, TemplatePages} from '../contracts'
import {DEFAULT_SPEC_COLUMNS, resolveSpecCell, type SpecColumn, type SpecColumnSource} from '@/lib/product-catalog'
import {useI18n} from './i18n'
import {scrollToSectionHeading, settleAtSectionHeading} from './scroll-to-section'
import './product-lines-light.css'
import './series-page-light.css'

const APP_ICONS: Record<string, React.ComponentType<{size?: number; strokeWidth?: number}>> = {
  phone: Smartphone,
  tablet: Tablet,
  watch: Watch,
  band: Activity,
  earphone: Headphones,
  tv: Tv,
  ipc: Camera,
  car: Car,
  box: Box,
  chip: Cpu
}

const urlOf = (value: unknown) => (typeof value === 'object' && value !== null && 'url' in value ? (value as {url?: string | null}).url ?? null : null)

const columnsOf = (props: {tableColumns?: Array<{label: string; source: SpecColumnSource}> | null}): SpecColumn[] =>
  props.tableColumns?.length ? props.tableColumns.map((column) => ({label: column.label, source: column.source})) : DEFAULT_SPEC_COLUMNS

/* 原型 hero 右侧的标签（AEC-Q100 / eMMC 5.1 / -40°C~105°C）在本项目里没有独立字段，
   直接从该系列已发布型号的参数里取，保证后台改型号时标签同步变化。 */
function temperatureSpan(models: Product[]): string {
  let low: number | null = null
  let high: number | null = null
  for (const model of models) {
    for (const match of String(model.temperature ?? '').matchAll(/-?\d{2,3}/g)) {
      const value = Number(match[0])
      if (value < -100 || value > 200) continue
      if (low === null || value < low) low = value
      if (high === null || value > high) high = value
    }
  }
  return low === null || high === null ? '' : `${low}°C~${high}°C`
}

const firstValue = (models: Product[], source: SpecColumnSource) =>
  models.map((model) => resolveSpecCell(model, source)).find(Boolean) ?? ''

const ExportIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v11m0 0 4-4m-4 4-4-4M4 20h16" />
  </svg>
)

export default function SeriesPage(props: ComponentProps<NonNullable<TemplatePages['Series']>>) {
  const {t, locale} = useI18n()
  const {line, models = [], documents = []} = props
  const columns = useMemo(() => columnsOf(line), [line])

  const [picked, setPicked] = useState<number[]>([])
  const [exporting, setExporting] = useState(false)
  const [exportNote, setExportNote] = useState('')
  const [activeTab, setActiveTab] = useState('specs')

  const marking = useMemo(() => line.name.split(/[/／]/).map((part) => part.trim()).filter(Boolean).slice(0, 3), [line.name])
  const advantages = useMemo(() => (line.advantages ?? []).map((item) => item.text).filter(Boolean), [line.advantages])
  const features = line.features ?? []
  const applications = line.applications ?? []
  const platforms = line.platforms ?? []
  const chips = useMemo(() => {
    const list = [firstValue(models, 'protocol'), temperatureSpan(models), firstValue(models, 'package')]
    return list.filter(Boolean)
  }, [models])
  const banner = urlOf(line.heroImage) || urlOf(line.image)

  const inquiryUrl = `/inquiry?product=${encodeURIComponent(line.name)}&series=${encodeURIComponent(line.slug)}`
  const publicDocs = documents.filter((doc) => doc.distribution === 'public' && doc.url)
  const requestDocs = documents.filter((doc) => doc.distribution !== 'public' || !doc.url)
  const docMeta = (doc: CatalogDoc) => {
    const list = (doc.modelNumbers ?? []).slice(0, 3)
    const rest = Math.max((doc.modelNumbers?.length ?? 0) - list.length, 0)
    if (!list.length) return t('sp.doc_all_models', '全系列型号适用')
    return `${t('sp.doc_for', '适用型号')} · ${list.join(' / ')}${rest > 0 ? ` · +${rest}` : ''}`
  }

  const tabs = useMemo(() => {
    const list = [{id: 'specs', label: t('sp.nav_specs', '产品参数')}]
    if (features.length) list.push({id: 'features', label: t('sp.nav_features', '产品特性')})
    if (applications.length) list.push({id: 'applications', label: t('sp.nav_apps', '应用领域')})
    if (platforms.length) list.push({id: 'platforms', label: t('sp.nav_platforms', '兼容平台')})
    if (documents.length) list.push({id: 'downloads', label: t('sp.nav_downloads', '资料下载')})
    return list
  }, [t, features.length, applications.length, documents.length, platforms.length])

  useEffect(() => {
    // 用位置判定当前板块：IntersectionObserver 在平滑滚动时按批次回调，
    // 落点处常常只收到后一个板块的进入事件，标签会高亮错。
    const update = () => {
      const bar = document.querySelector('.sp-tabbar')
      const limit = (bar?.getBoundingClientRect().bottom ?? 0) + 2
      let current = tabs[0]?.id ?? ''
      for (const tab of tabs) {
        const node = document.getElementById(tab.id)
        if (node && node.getBoundingClientRect().top <= limit) current = tab.id
      }
      setActiveTab(current)
    }
    update()
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [tabs])

  function gotoTab(id: string) {
    scrollToSectionHeading(id, '.sp-tabbar')
    setActiveTab(id)
  }

  // 带 hash 刷新/分享时浏览器与 Next 都会按 section 顶边落位，标题会被吸顶栏挡住，这里校正。
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) settleAtSectionHeading(id, '.sp-tabbar')
  }, [])

  const allIds = useMemo(() => models.map((model) => model.id), [models])
  const allPicked = allIds.length > 0 && picked.length === allIds.length

  function toggleModel(id: number) {
    setPicked((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]))
  }

  async function exportExcel() {
    if (!picked.length || exporting) return
    setExporting(true)
    setExportNote('')
    try {
      const response = await fetch('/api/catalog-export', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ids: picked})
      })
      if (!response.ok) throw new Error(String(response.status))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const filename = (response.headers.get('Content-Disposition') ?? '').match(/filename="?([^";]+)"?/)?.[1] ?? 'FORESEE-selection.xlsx'
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch {
      setExportNote(t('sp.export_failed', '导出失败，请稍后重试或联系工程师获取选型表。'))
    } finally {
      setExporting(false)
    }
  }

  const cellClass = (value: string, source: SpecColumnSource) => {
    const classes: string[] = []
    if (source === 'series') classes.push('is-series')
    if (source === 'modelNumber' && value.length > 6 && /^[A-Z0-9-]+$/.test(value)) classes.push('is-mono')
    if (value.length > 34) classes.push('is-wrap')
    return classes.join(' ')
  }

  return (
    <div className="pl-page sp-page">
      {banner && (
        <section className="sp-banner">
          {/* 系列主图由后台上传，直接透传原图 URL，避免 next/image 对本地媒体域名的远端限制。 */}
          <img src={banner ?? ''} alt={line.name} />
        </section>
      )}

      <main className="sp-wrap">
        <section className="sp-hero">
          <div className="sp-media">
            <div className="sp-media-main">
              <div className="pl-tile">
                <div className="pl-tile-logo">
                  <span className="pl-lg-brand">
                    {t('pl.brand', 'FORESEE')}
                    <sup>®</sup>
                  </span>
                  {marking.map((part) => (
                    <span key={part} className="pl-lg-line">{part}</span>
                  ))}
                </div>
              </div>
              <div className="pl-tile">
                <div className="pl-pkg"><i /><b /></div>
              </div>
            </div>
          </div>

          <div className="sp-copy">
            <h1>{line.name}</h1>
            <p className="sp-tagline">{line.summary || line.description || t('sp.no_summary', '该系列的参数与选型说明正在整理，可先查看参数表。')}</p>
            <div className="sp-rule" />
            {!!advantages.length && (
              <dl className="sp-adv">
                <dt>{t('sp.adv_title', '产品优势')}</dt>
                <dd>
                  {advantages.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </dd>
              </dl>
            )}
            {!!chips.length && (
              <div className="sp-chips">
                {chips.map((chip) => (
                  <span key={chip} className="sp-chip">{chip}</span>
                ))}
              </div>
            )}
            <Link className="sp-cta" href={inquiryUrl}>
              <span>{t('sp.consult', '立即咨询')}</span>
              <b>GO</b>
            </Link>
          </div>
        </section>

        <nav className="sp-tabbar">
          <Link className="sp-back" href="/products">
            <ArrowLeft size={15} />{t('sp.back', '返回产品系列')}
          </Link>
          <div className="sp-tabs">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" className={`sp-tab${activeTab === tab.id ? ' is-active' : ''}`} onClick={() => gotoTab(tab.id)}>
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        <section id="specs" className="sp-section">
          <h2 className="sp-sec-title">{t('sp.sec_specs', '产品参数')}</h2>
          {models.length ? (
            <>
              <div className="sp-tools">
                <label className="sp-pick-all">
                  <input
                    type="checkbox"
                    checked={allPicked}
                    ref={(node) => {
                      if (node) node.indeterminate = picked.length > 0 && !allPicked
                    }}
                    onChange={() => setPicked(allPicked ? [] : allIds)}
                  />
                  <span>{t('sp.select_all', '全选')}</span>
                </label>
                <span className="sp-count">{picked.length} / {models.length} {t('sp.selected', '已选')}</span>
                <button className="sp-export" type="button" disabled={!picked.length || exporting} onClick={exportExcel}>
                  <ExportIcon />
                  <span>{exporting ? t('sp.exporting', '正在导出…') : t('sp.export', '导出 Excel')}</span>
                </button>
              </div>
              {exportNote && <p className="sp-export-note">{exportNote}</p>}
              <div className="sp-table-wrap">
                <table className="sp-table">
                  <thead>
                    <tr>
                      <th className="sp-col-pick">
                        <input
                          type="checkbox"
                          aria-label={t('sp.select_all', '全选')}
                          checked={allPicked}
                          ref={(node) => {
                            if (node) node.indeterminate = picked.length > 0 && !allPicked
                          }}
                          onChange={() => setPicked(allPicked ? [] : allIds)}
                        />
                      </th>
                      {columns.map((column, index) => (
                        <th key={`${column.source}-${index}`}>{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {models.map((model) => (
                      <tr key={model.id} data-pick="" className={picked.includes(model.id) ? 'is-picked' : undefined} onClick={() => toggleModel(model.id)}>
                        <td className="sp-col-pick" onClick={(event) => event.stopPropagation()}>
                          <input type="checkbox" checked={picked.includes(model.id)} aria-label={model.name} onChange={() => toggleModel(model.id)} />
                        </td>
                        {columns.map((column, index) => {
                          const value = resolveSpecCell(model, column.source)
                          return (
                            <td key={`${column.source}-${index}`} className={cellClass(value, column.source)}>
                              {column.source === 'modelNumber' ? (value || <Link href={`/products/${model.slug}`}>{model.name}</Link>) : (value || '—')}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="sp-notice">
              <h4>{t('sp.pending_title', '参数表正在定稿')}</h4>
              <p>{t('sp.pending_body', '该系列尚未发布型号参数。可先联系工程师获取最新规格书、温度等级与样品信息。')}</p>
            </div>
          )}
          {line.note && <p className="sp-note">{line.note}</p>}
        </section>

        {!!features.length && (
          <section id="features" className="sp-section">
            <h2 className="sp-sec-title">{t('sp.sec_features', '产品特性')}</h2>
            <div className="sp-features" style={{'--sp-cols': Math.min(features.length, 4)} as React.CSSProperties}>
              {features.map((feature, index) => (
                <div key={feature.title} className={`sp-fcard${feature.highlight ? ' is-hl' : ''}`}>
                  <span className="sp-fno">{String(index + 1).padStart(2, '0')}</span>
                  <div className="sp-fbar" />
                  <div className="sp-ftitle">{feature.title}</div>
                  {!!feature.description && <div className="sp-fdesc">{feature.description}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {!!applications.length && (
          <section id="applications" className="sp-section">
            <h2 className="sp-sec-title">{t('sp.sec_apps', '应用领域')}</h2>
            <div className="sp-apps" style={{'--sp-cols': Math.min(applications.length, 6)} as React.CSSProperties}>
              {applications.map((app, index) => {
                const Icon = APP_ICONS[app.icon || 'chip'] || Cpu
                return (
                  <div className="sp-app" key={`${app.label}-${index}`}>
                    <div className="sp-ico"><Icon size={30} strokeWidth={1.4} /></div>
                    <span>{app.label}</span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {!!platforms.length && (
          <section id="platforms" className="sp-section">
            <h2 className="sp-sec-title">{t('sp.sec_platforms', '兼容平台')}</h2>
            <div className="sp-apps" style={{'--sp-cols': Math.min(platforms.length, 5)} as React.CSSProperties}>
              {platforms.map((platform, index) => (
                <div className="sp-app" key={`${platform.name}-${index}`}>
                  <div className="sp-ico is-mono"><b>{(platform.name || '?').charAt(0).toUpperCase()}</b></div>
                  <span>{platform.name}{platform.vendor && locale === 'en' ? ` (${platform.vendor})` : ''}</span>
                </div>
              ))}
            </div>
            <p className="sp-note">{t('sp.platforms_note', '（产品支持主流平台，此处仅展示部分。）')}</p>
          </section>
        )}

        {!!documents.length && (
          <section id="downloads" className="sp-section">
            <h2 className="sp-sec-title">{t('sp.sec_downloads', '资料下载')}</h2>
            <div className="sp-downloads">
              {publicDocs.map((doc) => (
                <a className="sp-dl" key={doc.id} href={doc.url ?? '#'} download>
                  <span className="sp-dl-ico"><Download size={17} /></span>
                  <span>
                    <span className="sp-dl-name"><FileText size={14} /> {doc.title}</span>
                    <span className="sp-dl-meta">{docMeta(doc)}</span>
                  </span>
                  <span className="sp-dl-go">{t('sp.doc_download', '下载')}</span>
                </a>
              ))}
              {requestDocs.map((doc) => (
                <Link className="sp-dl" key={doc.id} href={`/inquiry?document=${doc.id}&documentTitle=${encodeURIComponent(doc.title)}`}>
                  <span className="sp-dl-ico"><ShieldCheck size={17} /></span>
                  <span>
                    <span className="sp-dl-name">{doc.title}</span>
                    <span className="sp-dl-meta">{docMeta(doc)} · {doc.summary || t('sp.doc_request', '提交申请后由工程师发送')}</span>
                  </span>
                  <span className="sp-dl-go">{t('sp.doc_apply', '申请资料')}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <div className="sp-tail" />
      </main>
    </div>
  )
}
