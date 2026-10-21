'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { FileText, Download, Lock, CheckCircle2, ArrowUpRight, Shield, Layers } from 'lucide-react'
import type { Product } from '@/payload-types'
import { useI18n } from '@/templates/dark-tech/i18n'
import { DatasheetGateModal } from '@/components/products/DatasheetGateModal'

export default function ProductResources({ product }: { product: Product }) {
  const { locale } = useI18n()
  const isEn = locale !== 'zh'

  const [isModalOpen, setIsModalOpen] = useState(false)

  // 映射产品对应的规范化 PDF 路径
  const briefMap: Record<string, string> = {
    eMMC: '/downloads/foresee-industrial-emmc-5-1-product-brief.pdf',
    UFS: '/downloads/foresee-automotive-ufs-3-1-product-brief.pdf',
    'SPI NAND': '/downloads/foresee-spi-nand-flash-product-brief.pdf'
  }
  const datasheetMap: Record<string, string> = {
    eMMC: '/downloads/foresee-industrial-emmc-5-1-full-datasheet.pdf',
    UFS: '/downloads/foresee-automotive-ufs-3-1-full-datasheet.pdf',
    'SPI NAND': '/downloads/foresee-spi-nand-flash-full-datasheet.pdf'
  }

  const isAutoEmmc = product.category === 'eMMC' && (product.temperature?.includes('105') || product.modelNumber?.includes('FEMDME') || product.name?.includes('汽车级'))
  const publicBriefUrl = briefMap[product.category] || '/downloads/foresee-industrial-emmc-5-1-product-brief.pdf'
  const fullDatasheetUrl = isAutoEmmc
    ? '/downloads/foresee-automotive-emmc-grade2-datasheet.pdf'
    : (datasheetMap[product.category] || '/downloads/foresee-industrial-emmc-5-1-full-datasheet.pdf')

  const lifeLabels: Record<string, string> = {
    development: isEn ? 'In Development' : '开发中',
    sampling: isEn ? 'Engineering Sampling' : '送样验证',
    production: isEn ? 'Mass Production' : '量产供货',
    nrnd: isEn ? 'Not Recommended for New Designs' : '停止新设计',
    eol: isEn ? 'End of Life' : '停产'
  }

  return (
    <section className="seo-datasheet-section" id="resources-section">
      <div className="datasheet-container">
        {/* 顶部标题区 */}
        <div className="datasheet-header">
          <div className="datasheet-title-group">
            <span className="eyebrow">{isEn ? 'TECHNICAL DOCUMENTATION' : '技术资料与选型规格书'}</span>
            <h2 className="datasheet-heading">
              {isEn ? `${product.name} Engineering Downloads` : `${product.name} 选型与技术规格资料`}
            </h2>
            <p className="datasheet-meta">
              <span>{isEn ? 'Part Family:' : '产品系列：'} <strong>{product.category}</strong></span>
              <span className="divider">·</span>
              <span>{isEn ? 'Lifecycle:' : '生命周期：'} <strong>{lifeLabels[product.lifecycle || 'production']}</strong></span>
              {product.modelNumber && (
                <>
                  <span className="divider">·</span>
                  <span>{isEn ? 'MPN:' : '主料号：'} <code>{product.modelNumber}</code></span>
                </>
              )}
            </p>
          </div>
          <div className="datasheet-compliance-badge">
            <Shield size={16} className="text-sky-400" />
            <span>JEDEC & IATF 16949 Certified</span>
          </div>
        </div>

        {/* 两段式下载卡片网格 */}
        <div className="datasheet-grid">
          {/* 动作 A：对 Googlebot 和公众完全公开的 Product Brief (无需留资) */}
          <div className="datasheet-card card-public">
            <div className="card-top">
              <div className="card-badge public-badge">
                <CheckCircle2 size={12} />
                <span>{isEn ? 'PUBLIC ACCESSIBLE · NO SIGN-IN' : '公开下载 · 无需留资'}</span>
              </div>
              <div className="card-icon-wrap">
                <FileText size={24} className="text-sky-400" />
              </div>
              <h3 className="card-title">
                {isEn ? 'Product Brief / Flyer (PDF)' : '产品简版资料 / 选型单页 (PDF)'}
              </h3>
              <p className="card-desc">
                {isEn
                  ? 'Includes product architecture, capacity options, key performance metrics, and mechanical dimensions for preliminary design.'
                  : '包含核心架构、容量规格一览、极限温宽性能及基础机械尺寸，便于硬件工程师快速开展前期可行性评估。'}
              </p>
              <div className="card-meta-list">
                <span>{isEn ? 'Format: Adobe PDF (Direct)' : '格式：Adobe PDF 原生文件'}</span>
                <span>{isEn ? 'Access: Immediate' : '权限：公开直接下载'}</span>
              </div>
            </div>
            <div className="card-action">
              <a
                href={publicBriefUrl}
                download={`${product.slug}-product-brief.pdf`}
                className="btn-download-public"
              >
                <Download size={16} />
                <span>{isEn ? 'Download Product Brief (PDF)' : '直接下载简版资料 (PDF)'}</span>
              </a>
            </div>
          </div>

          {/* 动作 B：对买家拦截完整版 Full Datasheet (前端弹窗异步留资直连 Leads) */}
          <div className="datasheet-card card-locked">
            <div className="card-top">
              <div className="card-badge locked-badge">
                <Lock size={12} />
                <span>{isEn ? 'ENGINEERING ACCESS · VERIFIED RFQ' : '完整规格书 · 需验证企业邮箱'}</span>
              </div>
              <div className="card-icon-wrap lock-icon-wrap">
                <Lock size={24} className="text-amber-400" />
              </div>
              <h3 className="card-title">
                {isEn ? 'Full Electrical & Pinout Datasheet' : '完整引脚定义与电气特性规格书 (PDF)'}
              </h3>
              <p className="card-desc">
                {isEn
                  ? 'Detailed AC/DC timing parameters, full FBGA 153/254 ball map, power sequencing, hardware PLP circuit, and firmware configurations.'
                  : '包含全部 AC/DC 电气时序、FBGA 153/254 完整球位定义与引脚信号、掉电保护电路设计及详细固件寄存器规范。'}
              </p>
              <div className="card-meta-list">
                <span>{isEn ? 'Format: Confidential PDF' : '格式：保密级工程规格书 (PDF)'}</span>
                <span>{isEn ? 'Access: Corporate Email Verification' : '权限：验证企业邮箱即刻解锁'}</span>
              </div>
            </div>
            <div className="card-action">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="btn-download-locked"
              >
                <Lock size={15} />
                <span>{isEn ? 'Request Full Datasheet' : '申请完整版规格书'}</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* 底部咨询与 FAE 技术支持链接 */}
        <div className="datasheet-footer">
          <span>{isEn ? 'Need custom pinout, pSLC endurance firmware, or AEC-Q100 PPAP documentation?' : '需要定制特殊引脚排列、pSLC 高寿命固件或车规级 PPAP 文件？'}</span>
          <Link
            href={`/inquiry?productId=${product.id}&product=${encodeURIComponent(product.name)}&subject=FAE_Consultation`}
            className="datasheet-fae-link"
          >
            <span>{isEn ? 'Contact Senior FAE Engineer →' : '直联资深现场应用工程师 (FAE) →'}</span>
          </Link>
        </div>
      </div>

      {/* 两段式拦截弹窗（无 302 重定向） */}
      <DatasheetGateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={product}
        fullDatasheetUrl={fullDatasheetUrl}
      />
    </section>
  )
}
