'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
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
import type { ComponentProps } from 'react'
import type { Series } from '@/payload-types'
import type { CatalogDoc, TemplatePages } from '../contracts'
import { DEFAULT_SPEC_COLUMNS, resolveSpecCell, type SpecColumn } from '@/lib/product-catalog'
import { useI18n } from './i18n'
import { scrollToSectionHeading, settleAtSectionHeading } from './scroll-to-section'
import './product-detail-light.css'

const APP_ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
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

// Default fallback images matching Longsys FORESEE eMMC presentation
const DEFAULT_GALLERY_IMAGES = [
  '/images/products/emmc-1.png',
  '/images/products/emmc-2.png',
  '/images/products/emmc-3.png',
]

const columnsOf = (line?: Series): SpecColumn[] =>
  line?.tableColumns?.length ? line.tableColumns.map((column) => ({label: column.label, source: column.source})) : DEFAULT_SPEC_COLUMNS

export default function Product({ d, documents = [], models = [] }: ComponentProps<TemplatePages['Product']>) {
  const { t, locale } = useI18n()
  const [selectedImgIdx, setSelectedImgIdx] = useState(0)

  const line = d.series && typeof d.series === 'object' ? d.series : undefined
  const columns = columnsOf(line)

  const jumpTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    scrollToSectionHeading(id, '.pro-nav-bar-wrap')
  }

  // 带 hash 刷新/分享时浏览器与 Next 都会按 section 顶边落位，标题会被吸顶栏挡住，这里校正。
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) settleAtSectionHeading(id, '.pro-nav-bar-wrap')
  }, [])

  // 参数表展示同系列全部型号（与原型一致），当前型号高亮。
  const specRows = models.length ? models : [d]

  const heroImage =
    (typeof d.image === 'object' && d.image !== null && 'url' in d.image ? (d.image as { url?: string | null }).url : null) ||
    (line && typeof line.image === 'object' && line.image !== null && 'url' in line.image ? (line.image as { url?: string | null }).url : null)
  const galleryImages = [
    heroImage || DEFAULT_GALLERY_IMAGES[0],
    DEFAULT_GALLERY_IMAGES[1],
    DEFAULT_GALLERY_IMAGES[2],
  ]

  const inquiryUrl = `/inquiry?product=${encodeURIComponent(d.name)}&productId=${d.id}${
    d.modelNumber ? `&model=${encodeURIComponent(d.modelNumber)}` : ''
  }`

  const advantages = line?.advantages?.length
    ? line.advantages.map((item) => item.text)
    : [t('pd.adv_1', '高性能与高能效均衡设计，全流程自主固件调优'), t('pd.adv_2', '严苛工业级可靠性标准与完备的平台认证支持')]

  const features = line?.features?.length
    ? line.features.map((feature, index) => ({ title: feature.title, description: feature.description, highlight: !!feature.highlight }))
    : [
        { title: t('pd.feat_1_title', '独创断电保护技术，增强数据稳定性'), description: t('pd.feat_1_desc', '采用江波龙独创的软硬件协同掉电保护机制，在设备异常掉电或瞬时低电压情况下有效保护映射表与关键数据完整性，防止数据丢失与坏块扩散。'), highlight: false },
        { title: t('pd.feat_2_title', 'SoC平台的良好兼容性'), description: t('pd.feat_2_desc', '产品历经全球主流SoC平台严格的长跑兼容性认证与信号眼图测试，具备卓越的跨平台适配能力，极大缩短客户终端开发与量产导入周期。'), highlight: false },
      ]

  const apps = line?.applications?.length
    ? line.applications.map((item) => ({ label: item.label, icon: APP_ICONS[item.icon || 'chip'] || Cpu, slug: '' }))
    : [
        { label: locale === 'zh' ? '机顶盒' : 'Set-top Box', icon: Box, slug: 'set-top-box' },
        { label: locale === 'zh' ? '行车记录仪' : 'Dashcam', icon: Camera, slug: 'dashcam' },
        { label: locale === 'zh' ? '智能手机' : 'Smartphone', icon: Smartphone, slug: 'smartphone' },
        { label: locale === 'zh' ? '平板电脑' : 'Tablet', icon: Tablet, slug: 'tablet' },
        { label: locale === 'zh' ? '智能摄像头' : 'Smart Camera', icon: Camera, slug: 'ipc' },
      ]

  const platforms = line?.platforms?.length
    ? line.platforms.map((platform, index) => ({ no: String(index + 1).padStart(2, '0'), name: platform.name, vendor: platform.vendor || '' }))
    : []

  const model = d.modelNumber?.trim() || ''
  // 型号页只列覆盖本料号的资料；料号缺失时退回展示全部关联资料，避免把系列资料整批藏起来。
  const matched = model ? documents.filter((doc) => (doc.modelNumbers ?? []).includes(model)) : documents
  const publicDocs = matched.filter((doc) => doc.distribution === 'public' && doc.url)
  const requestDocs = matched.filter((doc) => doc.distribution !== 'public' || !doc.url)
  const docModels = (doc: CatalogDoc) => {
    const list = (doc.modelNumbers ?? []).slice(0, 3)
    const rest = Math.max((doc.modelNumbers?.length ?? 0) - list.length, 0)
    return [list.join(' / '), rest > 0 ? `+${rest}` : ''].filter(Boolean).join(' · ')
  }

  return (
    <div className="product-detail-page">
      {/* 1. Top Hero Section: Gallery + Product Summary */}
      <section className="pro-hero-section">
        {/* Gallery */}
        <div className="pro-gallery">
          <div className="pro-main-card">
            <Image
              src={galleryImages[selectedImgIdx]}
              alt={d.name}
              width={380}
              height={380}
              priority
              style={{ objectFit: 'contain' }}
            />
          </div>
          <div className="pro-thumbs">
            {galleryImages.map((imgSrc, idx) => (
              <button
                key={idx}
                type="button"
                className={`pro-thumb-btn ${selectedImgIdx === idx ? 'active' : ''}`}
                onClick={() => setSelectedImgIdx(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={imgSrc}
                  alt={`${d.name} thumbnail ${idx + 1}`}
                  width={64}
                  height={64}
                  style={{ objectFit: 'contain' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="pro-info">
          <h1 className="pro-title">{d.name}</h1>
          {d.modelNumber && <p className="pro-model">{t('pd.model', '型号')} · {d.modelNumber}</p>}
          <p className="pro-desc">
            {d.description || line?.description || d.tagline || (locale === 'zh' ? '高性能嵌入式存储芯片' : 'High-performance embedded storage.')}
          </p>

          <div className="pro-accent-divider" />

          <div className="pro-advantages">
            <div className="pro-adv-heading">{t('pd.adv_title', 'Product Advantages / 产品优势')}</div>
            <ul className="pro-adv-list">
              {advantages.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>

          <Link className="pro-cta-btn" href={inquiryUrl}>
            {t('pd.inquire_now', '立即咨询 GO')} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* 2. Anchor Navigation Bar */}
      <div className="pro-nav-bar-wrap">
        <div className="pro-nav-bar">
          <Link className="pro-nav-back" href={line ? `/products/series/${encodeURIComponent(line.slug)}` : '/products'}>
            <ArrowLeft size={16} /> {t('pd.back_to_list', '返回上一层列表')}
          </Link>

          <nav className="pro-nav-tabs">
            <a href="#section-specs" onClick={(event) => jumpTo(event, 'section-specs')}>{t('pd.nav_specs', '产品参数')}</a>
            <a href="#section-features" onClick={(event) => jumpTo(event, 'section-features')}>{t('pd.nav_features', '产品特性')}</a>
            <a href="#section-applications" onClick={(event) => jumpTo(event, 'section-applications')}>{t('pd.nav_apps', '应用领域')}</a>
            <a href="#section-platforms" onClick={(event) => jumpTo(event, 'section-platforms')}>{t('pd.nav_platforms', '兼容平台')}</a>
            <a href="#section-downloads" onClick={(event) => jumpTo(event, 'section-downloads')}>{t('pd.nav_downloads', '资料下载')}</a>
          </nav>
        </div>
      </div>

      {/* 3. Section 1: 产品参数 (Product Specifications) */}
      <section id="section-specs" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_specs_title', '产品参数')}</h2>
          <p className="pro-sec-sub">{line?.specRowsHeading || 'Product Parameter'}</p>
        </div>

        <div className="pro-table-wrap">
          <table className="pro-specs-table">
            <thead>
              <tr>
                {columns.map((column, idx) => (
                  <th key={`${column.source}-${idx}`}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {specRows.map((row) => (
                <tr key={row.id} className={row.id === d.id ? 'is-current' : undefined}>
                  {columns.map((column, idx) => (
                    <td key={`${column.source}-${idx}`}>
                      {column.source === 'modelNumber' ? (
                        resolveSpecCell(row, 'modelNumber') || <Link href={`/products/${row.slug}`}>{row.name}</Link>
                      ) : (
                        resolveSpecCell(row, column.source) || '—'
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pro-table-footnote">
          {line?.note || t('pd.specs_footnote', '*数据来源于江波龙内部测试，实际性能随设备配置、测试环境可能有所不同。')}
        </div>
      </section>

      {/* 4. Section 2: 产品特性 (Product Features) */}
      <section id="section-features" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_features_title', '产品特性')}</h2>
          <p className="pro-sec-sub">Product Features</p>
        </div>

        <div className={`pro-features-grid ${features.length === 1 ? 'is-single' : ''}`}>
          {features.map((feature, index) => (
            <div className={`pro-feature-card ${feature.highlight ? 'is-highlight' : ''}`} key={feature.title}>
              <span className="pro-feature-num">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="pro-feature-title">{feature.title}</h3>
              <p className="pro-feature-body">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Section 3: 应用领域 (Application Scenarios) */}
      <section id="section-applications" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_apps_title', '应用领域')}</h2>
          <p className="pro-sec-sub">Application</p>
        </div>

        <div className="pro-apps-grid">
          {apps.map((app, idx) => {
            const Icon = app.icon
            const inner = (
              <>
                <div className="pro-app-icon-circle">
                  <Icon size={32} strokeWidth={1.5} />
                </div>
                <span className="pro-app-name">{app.label}</span>
              </>
            )
            return app.slug ? (
              <Link key={`${app.label}-${idx}`} href={`/applications/${app.slug}`} className="pro-app-item">
                {inner}
              </Link>
            ) : (
              <div className="pro-app-item" key={`${app.label}-${idx}`}>
                {inner}
              </div>
            )
          })}
        </div>
      </section>

      {/* 6. Section 4: 兼容平台 (Compatible Platforms) */}
      <section id="section-platforms" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_platforms_title', '兼容平台')}</h2>
          <p className="pro-sec-sub">Compatible Platform</p>
        </div>

        {platforms.length ? (
          <div className="pro-platforms-card">
            {platforms.map((platform) => (
              <div key={platform.no} className="pro-platform-row">
                <span className="pro-platform-num">{platform.no}</span>
                <span className="pro-platform-name">{platform.name}</span>
                {platform.vendor && <span className="pro-platform-en">({platform.vendor})</span>}
              </div>
            ))}
          </div>
        ) : (
          <p className="pro-platform-contact"><span>{t('pd.plat_none', '该系列暂未公布已验证平台清单，')}</span><Link href={inquiryUrl}>{t('pd.plat_contact_link', '由此处联系我们')}</Link></p>
        )}

        {!!platforms.length && (
          <div className="pro-platform-contact">
            <span>{t('pd.plat_more', '如需更多接口的主流平台验证报告，')}</span>
            <Link href={inquiryUrl}>{t('pd.plat_contact_link', '由此处联系我们')}</Link>
          </div>
        )}
      </section>

      {/* 7. Section 5: 资料下载 (Download) */}
      <section id="section-downloads" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.nav_downloads', '资料下载')}</h2>
          <p className="pro-sec-sub">Download</p>
        </div>

        {matched.length ? (
          <div className="pro-downloads">
            {publicDocs.map((doc) => (
              <div className="pro-download-row" key={doc.id}>
                <div>
                  <span className="pro-download-name"><FileText size={16} /> {doc.title}</span>
                  {docModels(doc) && <small>{t('pd.doc_for', '适用型号')} · {docModels(doc)}</small>}
                </div>
                <a className="pro-download-btn" href={doc.url ?? '#'} download>
                  <Download size={16} /> {t('pd.doc_download', '下载')}
                </a>
              </div>
            ))}
            {requestDocs.map((doc) => (
              <div className="pro-download-row" key={doc.id}>
                <div>
                  <span className="pro-download-name"><ShieldCheck size={16} /> {doc.title}</span>
                  <small>{[docModels(doc) && `${t('pd.doc_for', '适用型号')} · ${docModels(doc)}`, t('pd.doc_request', '需提交申请，审核通过后由工程师发送')].filter(Boolean).join(' · ')}</small>
                </div>
                <Link className="pro-download-btn is-ghost" href={`/inquiry?document=${doc.id}&documentTitle=${encodeURIComponent(doc.title)}`}>
                  {t('pd.doc_apply', '申请资料')} <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="pro-downloads pro-downloads-empty">
            <p>{t('pd.doc_none', '该料号暂无公开规格书；在此提交申请，我们核对后发送给你。')}</p>
            <Link className="pro-download-btn" href={`${inquiryUrl}&intent=datasheet`}>{t('pd.doc_request_apply', '申请补充规格书')} <ArrowRight size={15} /></Link>
          </div>
        )}
      </section>

    </div>
  )
}
