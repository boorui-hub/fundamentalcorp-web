'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Download, Filter, HelpCircle, ShieldCheck } from 'lucide-react'
import type { Product } from '@/payload-types'
import { useI18n } from '@/templates/dark-tech/i18n'

export interface ParametricRow {
  mpn: string
  capacity: string
  interfaceProtocol: string
  packageType: string
  temperature: string
  seqReadWrite: string
  voltage?: string
  enduranceGrade: 'Industrial' | 'Automotive' | 'Commercial'
  status: 'Mass Production' | 'Sampling' | 'Active'
}

export const DEFAULT_PARAMETRIC_DATA: Record<string, ParametricRow[]> = {
  eMMC: [
    {
      mpn: 'FEMDME004G-A8A39',
      capacity: '4GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 140 / 40 MB/s (pSLC Mode)',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDME008G-A8A43',
      capacity: '8GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 260 / 60 MB/s (pSLC Mode)',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDME016G-A8A43',
      capacity: '16GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 280 / 80 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDME032G-A8A58',
      capacity: '32GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 310 / 140 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDME064G-A8A58',
      capacity: '64GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 320 / 220 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDMW128G-88A19',
      capacity: '128GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +85°C (AEC-Q100 Grade 3)',
      seqReadWrite: 'Up to 330 / 240 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDRW032G-88A19',
      capacity: '32GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +85°C (Industrial Wide-Temp)',
      seqReadWrite: 'Up to 310 / 140 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDRW064G-88A19',
      capacity: '64GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.0mm)',
      temperature: '-40°C ~ +85°C (Industrial Wide-Temp)',
      seqReadWrite: 'Up to 320 / 220 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'FEMDRW128G-88A19',
      capacity: '128GB',
      interfaceProtocol: 'eMMC 5.1 (JESD84-B51 HS400)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +85°C (Industrial Wide-Temp)',
      seqReadWrite: 'Up to 330 / 240 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V/3.3V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    }
  ],
  UFS: [
    {
      mpn: 'FEUDME064G-B8A19',
      capacity: '64GB',
      interfaceProtocol: 'UFS 2.1 Gear3 2L (JESD220C)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 950 / 600 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEUDME128G-B8A19',
      capacity: '128GB',
      interfaceProtocol: 'UFS 2.1 Gear3 2L (JESD220C)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 1050 / 650 MB/s',
      voltage: 'VCC: 3.3V, VCCQ: 1.8V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEUDME128G-C8H09',
      capacity: '128GB',
      interfaceProtocol: 'UFS 3.1 Gear4 2L (JESD220E)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 1950 / 1200 MB/s',
      voltage: 'VCC: 2.5V, VCCQ: 1.2V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEUDME256G-C8H09',
      capacity: '256GB',
      interfaceProtocol: 'UFS 3.1 Gear4 2L (JESD220E)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Up to 2100 / 1600 MB/s',
      voltage: 'VCC: 2.5V, VCCQ: 1.2V',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'FEU512G-C8T01',
      capacity: '512GB',
      interfaceProtocol: 'UFS 3.1 Gear4 2L (JESD220E)',
      packageType: 'FBGA 153 Ball (11.5x13x1.2mm)',
      temperature: '-25°C ~ +85°C (Edge AI High-Bandwidth)',
      seqReadWrite: 'Up to 2100 / 1800 MB/s',
      voltage: 'VCC: 2.5V, VCCQ: 1.2V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    }
  ],
  'SPI NAND': [
    {
      mpn: 'F35SQA512M-WWT',
      capacity: '512Mb (64MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +85°C (Industrial)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '2.7V ~ 3.6V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'F35SQA001G-WWT',
      capacity: '1Gb (128MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +85°C (Industrial)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '2.7V ~ 3.6V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'F35UQA001G-W2R',
      capacity: '1Gb (128MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '1.7V ~ 1.95V (Low Power)',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    },
    {
      mpn: 'F35SQA002G-WWT',
      capacity: '2Gb (256MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +85°C (Industrial)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '2.7V ~ 3.6V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'F35SQB004G-WWT',
      capacity: '4Gb (512MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +85°C (Industrial)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '2.7V ~ 3.6V',
      enduranceGrade: 'Industrial',
      status: 'Mass Production'
    },
    {
      mpn: 'F35UQB004G-W2R',
      capacity: '4Gb (512MB)',
      interfaceProtocol: 'Quad SPI (108MHz Clock)',
      packageType: 'WSON 8-pad (8x6mm)',
      temperature: '-40°C ~ +105°C (AEC-Q100 Grade 2)',
      seqReadWrite: 'Max 108MHz Quad-IO (Up to 54MB/s)',
      voltage: '1.7V ~ 1.95V (Low Power)',
      enduranceGrade: 'Automotive',
      status: 'Mass Production'
    }
  ]
}

export function ParametricMatrixTable({ product }: { product: Product }) {
  const { locale } = useI18n()
  const isEn = locale !== 'zh'

  // 从默认数据中提取当前类目的标准料号矩阵
  const baseRows = DEFAULT_PARAMETRIC_DATA[product.category] || DEFAULT_PARAMETRIC_DATA.eMMC
  
  // 如果当前产品有自定义正式料号，优先插入为置顶高亮行
  const allRows: ParametricRow[] = [...baseRows]
  if (product.modelNumber && !allRows.some(r => r.mpn === product.modelNumber)) {
    allRows.unshift({
      mpn: product.modelNumber,
      capacity: product.capacity || 'Custom',
      interfaceProtocol: product.interface || (product.category === 'eMMC' ? 'eMMC 5.1' : product.category),
      packageType: product.package || 'FBGA',
      temperature: product.temperature || '-40°C ~ +85°C',
      seqReadWrite: 'Standard Rated Speed',
      enduranceGrade: product.temperature?.includes('105') ? 'Automotive' : 'Industrial',
      status: product.lifecycle === 'production' ? 'Mass Production' : 'Active'
    })
  }

  const [filterGrade, setFilterGrade] = useState<'All' | 'Industrial' | 'Automotive'>('All')

  const filteredRows = allRows.filter(r => {
    if (filterGrade === 'All') return true
    return r.enduranceGrade === filterGrade
  })

  return (
    <section className="seo-parametric-section" id="parametric-matrix">
      <div className="seo-parametric-header">
        <div className="seo-parametric-title-group">
          <span className="eyebrow">
            {isEn ? 'ENGINEERING SPECIFICATIONS' : '工程选型矩阵'}
          </span>
          <h2 className="seo-parametric-heading">
            {isEn
              ? `${product.name} Parametric Part Number Matrix`
              : `${product.name} 代码级选型参数表`}
          </h2>
          <p className="seo-parametric-subtitle">
            {isEn
              ? 'Complete JEDEC-compliant part numbers, capacities, bus protocols, and thermal grades for hardware engineering design & RFQ.'
              : '符合 JEDEC 国际标准的正式料号、容量梯度、封装与极限温宽矩阵，支持工程师快速技术选型与样品申请。'}
          </p>
        </div>

        {/* 筛选过滤开关 */}
        <div className="seo-parametric-filter-bar">
          <div className="filter-label">
            <Filter size={14} />
            <span>{isEn ? 'Grade Filter:' : '等级筛选:'}</span>
          </div>
          <button
            type="button"
            className={`filter-pill ${filterGrade === 'All' ? 'active' : ''}`}
            onClick={() => setFilterGrade('All')}
          >
            {isEn ? 'All Grades' : '全部等级'} ({allRows.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filterGrade === 'Industrial' ? 'active' : ''}`}
            onClick={() => setFilterGrade('Industrial')}
          >
            <ShieldCheck size={13} />
            {isEn ? 'Industrial (-40°C~+85°C)' : '工规级 (-40°C~+85°C)'}
          </button>
          <button
            type="button"
            className={`filter-pill ${filterGrade === 'Automotive' ? 'active' : ''}`}
            onClick={() => setFilterGrade('Automotive')}
          >
            {isEn ? 'Auto Grade (AEC-Q100)' : '车规级 (AEC-Q100)'}
          </button>
        </div>
      </div>

      {/* 纯 HTML 文本表格 (SEO 抓取核心) */}
      <div className="seo-parametric-table-wrapper">
        <table className="seo-parametric-matrix">
          <thead>
            <tr>
              <th scope="col">{isEn ? 'Part Number (MPN)' : '正式料号 (Part Number)'}</th>
              <th scope="col">{isEn ? 'Capacity' : '存储容量'}</th>
              <th scope="col">{isEn ? 'Interface / Protocol' : '接口协议 / 标准'}</th>
              <th scope="col">{isEn ? 'Package / Pin Count' : '封装 / 球数尺寸'}</th>
              <th scope="col">{isEn ? 'Operating Temp' : '工作温度等级'}</th>
              <th scope="col">{isEn ? 'Seq. Read/Write' : '连续读写性能'}</th>
              <th scope="col" className="col-action">{isEn ? 'Inquiry / Samples' : '样品与选型'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.mpn} className={row.enduranceGrade === 'Automotive' ? 'row-automotive' : ''}>
                {/* 1. Part Number */}
                <td className="cell-mpn">
                  <div className="mpn-badge-wrapper">
                    <strong className="mpn-text">{row.mpn}</strong>
                    {row.enduranceGrade === 'Automotive' && (
                      <span className="badge-auto" title="AEC-Q100 Grade Qualified">
                        AEC-Q100
                      </span>
                    )}
                  </div>
                </td>

                {/* 2. Capacity */}
                <td className="cell-capacity">
                  <span className="capacity-text">{row.capacity}</span>
                </td>

                {/* 3. Interface / Protocol */}
                <td className="cell-interface">
                  <code>{row.interfaceProtocol}</code>
                </td>

                {/* 4. Package */}
                <td className="cell-package">
                  <span>{row.packageType}</span>
                </td>

                {/* 5. Temperature */}
                <td className="cell-temp">
                  <span className={row.temperature.includes('-40') ? 'temp-wide' : 'temp-standard'}>
                    {row.temperature}
                  </span>
                </td>

                {/* 6. Seq Read/Write */}
                <td className="cell-perf">
                  <span>{row.seqReadWrite}</span>
                </td>

                {/* 7. Action */}
                <td className="cell-action">
                  <Link
                    href={`/inquiry?product=${encodeURIComponent(product.name)}&productId=${product.id}&mpn=${encodeURIComponent(row.mpn)}`}
                    className="parametric-inquire-btn"
                    title={isEn ? `Request quote or samples for ${row.mpn}` : `申请 ${row.mpn} 样品与报价`}
                  >
                    <span>{isEn ? 'RFQ / Samples' : '申请样品'}</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 底部信任信号与技术背书 (E-E-A-T 文本信号) */}
      <div className="seo-parametric-footer-notes">
        <div className="notes-left">
          <span className="notes-icon">
            <CheckCircle2 size={16} />
          </span>
          <div className="notes-text">
            <strong>{isEn ? 'Quality & Standards Compliance:' : '合规标准与质量认证：'}</strong>
            <span>
              {isEn
                ? 'All embedded memory modules adhere strictly to JEDEC JESD84-B51 / JESD220 standards, IATF 16949 certified manufacturing, ISO 9001, RoHS & REACH compliant. Customizable pSLC endurance and customer-specific firmware profiling available upon request.'
                : '所有模组严格遵循 JEDEC JESD84-B51 / JESD220 规范，通过 IATF 16949 汽车质量体系认证制造，符合 ISO 9001、RoHS 与 REACH 环保要求。支持定制 pSLC 高耐久模式与深度固件调优。'}
            </span>
          </div>
        </div>
        <div className="notes-right">
          <a href="#resources-section" className="jump-datasheet-btn">
            <Download size={15} />
            <span>{isEn ? 'Jump to Technical Datasheets' : '下载完整规格书 (PDF)'}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
