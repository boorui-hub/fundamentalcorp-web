'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Tv,
  Video,
  Smartphone,
  Tablet,
  Volume2,
  Camera,
  Cpu
} from 'lucide-react'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import { useI18n } from './i18n'
import specCatalogRaw from './spec-catalog.json'
import './product-detail-light.css'

interface SpecCatalogEntry {
  headers: string[]
  rows: string[][]
}

const specCatalog = specCatalogRaw as Record<string, SpecCatalogEntry>

// Default fallback images matching Longsys FORESEE eMMC presentation
const DEFAULT_GALLERY_IMAGES = [
  '/images/products/emmc-1.png',
  '/images/products/emmc-2.png',
  '/images/products/emmc-3.png',
]

// Application scenarios mapping with icons
const DEFAULT_APPLICATIONS = [
  { name: '机顶盒', en: 'Set-top Box', icon: Tv, slug: 'set-top-box' },
  { name: '行车记录仪', en: 'Dashcam', icon: Video, slug: 'dashcam' },
  { name: '智能手机', en: 'Smartphone', icon: Smartphone, slug: 'smartphone' },
  { name: '平板电脑', en: 'Tablet', icon: Tablet, slug: 'tablet' },
  { name: '智能音箱', en: 'Smart Speaker', icon: Volume2, slug: 'smart-speaker' },
  { name: '智能摄像头', en: 'Smart Camera', icon: Camera, slug: 'ipc' },
]

// Compatible SoC platforms
const DEFAULT_PLATFORMS = [
  { no: '01', name: '高通', en: 'Qualcomm' },
  { no: '02', name: '联发科', en: 'MediaTek' },
  { no: '03', name: '紫光展锐', en: 'UNISOC' },
  { no: '04', name: '全志', en: 'Allwinner' },
  { no: '05', name: '瑞芯微', en: 'Rockchip' },
]

export default function Product({ d, applications = [] }: ComponentProps<TemplatePages['Product']>) {
  const { t, locale } = useI18n()
  const [selectedImgIdx, setSelectedImgIdx] = useState(0)

  // Determine category key for spec table
  const categoryKey = Object.keys(specCatalog).find(
    k => k.toLowerCase() === (d.category || '').toLowerCase()
  ) || 'eMMC'

  const catalogData = specCatalog[categoryKey] || specCatalog['eMMC']

  // Resolve gallery images
  const heroImage =
    (typeof d.image === 'object' && d.image !== null && 'url' in d.image ? (d.image as any)?.url : null) ||
    (typeof d.series === 'object' && d.series !== null && 'image' in d.series && typeof d.series.image === 'object' && d.series.image !== null && 'url' in d.series.image
      ? (d.series.image as any)?.url
      : null)
  const galleryImages = [
    heroImage || DEFAULT_GALLERY_IMAGES[0],
    DEFAULT_GALLERY_IMAGES[1],
    DEFAULT_GALLERY_IMAGES[2],
  ]

  // Construct inquiry link with model number carried over
  const inquiryUrl = `/inquiry?productId=${d.id}&product=${encodeURIComponent(d.name)}${
    d.modelNumber ? `&model=${encodeURIComponent(d.modelNumber)}` : ''
  }`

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
          <p className="pro-desc">
            {d.description ||
              (d.category === 'eMMC' || !d.category
                ? 'FORESEE eMMC是江波龙开发的高性能嵌入式存储芯片，广泛应用于智能终端、消费电子与工业控制，提供持久稳定的读写表现。'
                : d.tagline || '高性能嵌入式存储芯片')}
          </p>

          <div className="pro-red-divider" />

          <div className="pro-advantages">
            <div className="pro-adv-heading">{t('pd.adv_title', '产品优势')}</div>
            <ul className="pro-adv-list">
              <li>{t('pd.adv_1', '高性能与高能效均衡设计，全流程自主固件调优')}</li>
              <li>{t('pd.adv_2', '严苛工业级可靠性标准与完备的平台认证支持')}</li>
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
          <Link className="pro-nav-back" href="/products">
            <ArrowLeft size={16} /> {t('pd.back_to_list', '返回上一层列表')}
          </Link>

          <nav className="pro-nav-tabs">
            <a href="#section-specs">{t('pd.nav_specs', '产品参数')}</a>
            <a href="#section-features">{t('pd.nav_features', '产品特性')}</a>
            <a href="#section-applications">{t('pd.nav_apps', '应用领域')}</a>
            <a href="#section-platforms">{t('pd.nav_platforms', '兼容平台')}</a>
          </nav>
        </div>
      </div>

      {/* 3. Section 1: 产品参数 (Product Specifications) */}
      <section id="section-specs" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_specs_title', '产品参数')}</h2>
          <p className="pro-sec-sub">Product Parameter</p>
        </div>

        <div className="pro-table-wrap">
          <table className="pro-specs-table">
            <thead>
              <tr>
                {catalogData.headers.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {catalogData.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pro-table-footnote">
          {t(
            'pd.specs_footnote',
            '*数据来源于江波龙内部测试，实际性能随设备配置、测试环境可能有所不同。'
          )}
        </div>
      </section>

      {/* 4. Section 2: 产品特性 (Product Features) */}
      <section id="section-features" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_features_title', '产品特性')}</h2>
          <p className="pro-sec-sub">Product Features</p>
        </div>

        <div className="pro-features-grid">
          <div className="pro-feature-card">
            <span className="pro-feature-num">01</span>
            <h3 className="pro-feature-title">
              {t('pd.feat_1_title', '独创断电保护技术，增强数据稳定性')}
            </h3>
            <p className="pro-feature-body">
              {t(
                'pd.feat_1_desc',
                '采用江波龙独创的软硬件协同掉电保护机制，在设备异常掉电或瞬时低电压情况下有效保护映射表与关键数据完整性，防止数据丢失与坏块扩散。'
              )}
            </p>
          </div>

          <div className="pro-feature-card">
            <span className="pro-feature-num">02</span>
            <h3 className="pro-feature-title">
              {t('pd.feat_2_title', 'SoC平台的良好兼容性')}
            </h3>
            <p className="pro-feature-body">
              {t(
                'pd.feat_2_desc',
                '产品历经全球主流SoC平台严格的长跑兼容性认证与信号眼图测试，具备卓越的跨平台适配能力，极大缩短客户终端开发与量产导入周期。'
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 5. Section 3: 应用领域 (Application Scenarios) */}
      <section id="section-applications" className="pro-section">
        <div className="pro-sec-header">
          <h2 className="pro-sec-title">{t('pd.sec_apps_title', '应用领域')}</h2>
          <p className="pro-sec-sub">Application</p>
        </div>

        <div className="pro-apps-grid">
          {DEFAULT_APPLICATIONS.map((app, idx) => {
            const Icon = app.icon
            return (
              <Link key={idx} href={`/applications/${app.slug}`} className="pro-app-item">
                <div className="pro-app-icon-circle">
                  <Icon size={32} strokeWidth={1.5} />
                </div>
                <span className="pro-app-name">{locale === 'zh' ? app.name : app.en}</span>
              </Link>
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

        <div className="pro-platforms-card">
          {DEFAULT_PLATFORMS.map((plat) => (
            <div key={plat.no} className="pro-platform-row">
              <span className="pro-platform-num">{plat.no}</span>
              <span className="pro-platform-name">{plat.name}</span>
              <span className="pro-platform-en">({plat.en})</span>
            </div>
          ))}
        </div>

        <div className="pro-platform-contact">
          <span>
            {t('pd.plat_more', '如需更多eMMC接口的主流平台验证报告，')}
          </span>
          <Link href={inquiryUrl}>
            {t('pd.plat_contact_link', '由此处联系我们')}
          </Link>
        </div>
      </section>

    </div>
  )
}
