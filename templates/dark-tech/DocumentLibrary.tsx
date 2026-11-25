'use client'

import {useMemo, useState} from 'react'
import Link from 'next/link'
import {Download, FileText, Search, ShieldCheck, X} from 'lucide-react'
import {useI18n} from './i18n'
import {DOC_GROUPS, libraryByGroup, searchLibraryDocs, type DocGroup, type LibraryDoc} from '@/lib/document-library'
import './document-library.css'

type Locale = 'zh' | 'en' | 'vi'

const COPY: Record<Locale, {
  kicker: string; title: string; intro: string;
  all: string; groupLabel: (n: number) => string; covered: (n: number) => string; coveredNone: string
  download: string; request: string; version: string; updated: string; summaryFallback: string
  empty: string
  searchPlaceholder: string; searchLabel: string; searchCount: (n: number) => string; searchEmpty: (q: string) => string; clear: string
  groups: Record<DocGroup, string>
}> = {
  zh: {
    kicker: 'TECHNICAL DOCUMENT LIBRARY',
    title: '技术资料与规格书下载',
    intro: '汇总江波龙 FORESEE 官方公开发布的产品总览、选型指南与系列单页。资料按产品线归类，可直接下载 PDF。',
    all: '全部资料',
    groupLabel: (n) => `共 ${n} 份资料`,
    covered: (n) => `覆盖在册型号 ${n} 个`,
    coveredNone: '通用资料',
    download: '下载 PDF',
    request: '申请下载',
    version: '版本',
    updated: '更新',
    summaryFallback: '资料内容以 PDF 为准。',
    empty: '当前分类下暂无已发布的资料。',
    searchPlaceholder: '搜索资料标题、型号或关键词',
    searchLabel: '搜索技术资料',
    searchCount: (n) => `找到 ${n} 份资料`,
    searchEmpty: (q) => `没有找到与「${q}」匹配的资料。`,
    clear: '清除搜索',
    groups: {eMMC: 'eMMC', UFS: 'UFS', 'SPI NAND': 'SPI NAND', 'Parallel NAND': 'Parallel NAND', LPDDR: 'LPDDR', ePOP: 'ePOP', guide: '跨产品线选型手册', other: '其他资料'}
  },
  en: {
    kicker: 'TECHNICAL DOCUMENT LIBRARY',
    title: 'Datasheets & Technical Documents',
    intro: 'Officially published FORESEE catalogues, selection guides and product flyers, grouped by product line and available as direct PDF downloads.',
    all: 'All documents',
    groupLabel: (n) => `${n} documents`,
    covered: (n) => `Covers ${n} catalogued parts`,
    coveredNone: 'General reference',
    download: 'Download PDF',
    request: 'Request access',
    version: 'Version',
    updated: 'Updated',
    summaryFallback: 'Refer to the PDF for the exact content.',
    empty: 'No published documents in this category yet.',
    searchPlaceholder: 'Search by title, part number or keyword',
    searchLabel: 'Search technical documents',
    searchCount: (n) => `${n} matching documents`,
    searchEmpty: (q) => `No documents match “${q}”.`,
    clear: 'Clear search',
    groups: {eMMC: 'eMMC', UFS: 'UFS', 'SPI NAND': 'SPI NAND', 'Parallel NAND': 'Parallel NAND', LPDDR: 'LPDDR', ePOP: 'ePOP', guide: 'Cross-line selection guides', other: 'Other documents'}
  },
  vi: {
    kicker: 'THƯ VIỆN TÀI LIỆU KỸ THUẬT',
    title: 'Tải Datasheet & Tài liệu kỹ thuật',
    intro: 'Tổng hợp catalogue, hướng dẫn lựa chọn và tài liệu giới thiệu do FORESEE công bố, phân nhóm theo dòng sản phẩm và tải trực tiếp dưới dạng PDF.',
    all: 'Tất cả tài liệu',
    groupLabel: (n) => `${n} tài liệu`,
    covered: (n) => `Bao quát ${n} mã đã ghi nhận`,
    coveredNone: 'Tài liệu chung',
    download: 'Tải PDF',
    request: 'Yêu cầu tài liệu',
    version: 'Phiên bản',
    updated: 'Cập nhật',
    summaryFallback: 'Nội dung chi tiết xem trong tệp PDF.',
    empty: 'Danh mục này chưa có tài liệu đã phát hành.',
    searchPlaceholder: 'Tìm theo tiêu đề, mã sản phẩm hoặc từ khóa',
    searchLabel: 'Tìm tài liệu kỹ thuật',
    searchCount: (n) => `${n} tài liệu phù hợp`,
    searchEmpty: (q) => `Không có tài liệu nào khớp với “${q}”.`,
    clear: 'Xóa tìm kiếm',
    groups: {eMMC: 'eMMC', UFS: 'UFS', 'SPI NAND': 'SPI NAND', 'Parallel NAND': 'Parallel NAND', LPDDR: 'LPDDR', ePOP: 'ePOP', guide: 'Hướng dẫn lựa chọn đa dòng', other: 'Tài liệu khác'}
  }
}

const GROUP_ORDER = DOC_GROUPS

export default function DocumentLibrary({docs}: {docs: LibraryDoc[]}) {
  const {locale} = useI18n()
  const copy = COPY[(locale as Locale) in COPY ? (locale as Locale) : 'zh']
  const [active, setActive] = useState<'all' | DocGroup>('all')
  const [query, setQuery] = useState('')

  const matched = useMemo(() => searchLibraryDocs(docs, query), [docs, query])
  const buckets = libraryByGroup(matched)
  const available = GROUP_ORDER.filter((g) => buckets.some((b) => b.group === g))
  const shown = active === 'all' ? buckets : buckets.filter((b) => b.group === active)
  const trimmed = query.trim()

  const onQuery = (value: string) => {
    // 开始新一轮搜索时回到「全部资料」，否则结果会被上一次选中的分类藏起来。
    if (!query && value) setActive('all')
    setQuery(value)
  }

  return (
    <section className="dl-center">
      <div className="dl-inner">
        <header className="dl-head">
          <p className="dl-kicker">{copy.kicker}</p>
          <h1 className="dl-title">{copy.title}</h1>
          <p className="dl-intro">{copy.intro}</p>
          <p className="dl-count">{copy.groupLabel(docs.length)}</p>
        </header>

        <div className="dl-search-row">
          <div className="dl-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchLabel}
              autoComplete="off"
            />
            {query && (
              <button type="button" className="dl-search-clear" onClick={() => setQuery('')} aria-label={copy.clear} title={copy.clear}>
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
          {!!trimmed && (
            <span className="dl-search-hit" role="status" aria-live="polite">
              {copy.searchCount(matched.length)}
            </span>
          )}
        </div>

        <nav className="dl-tabs" aria-label={copy.all}>
          <button type="button" className={`dl-tab${active === 'all' ? ' is-active' : ''}`} onClick={() => setActive('all')}>
            {copy.all}
          </button>
          {available.map((group) => (
            <button key={group} type="button" className={`dl-tab${active === group ? ' is-active' : ''}`} onClick={() => setActive(group)}>
              {copy.groups[group]}
            </button>
          ))}
        </nav>

        {!matched.length && <p className="dl-empty">{trimmed ? copy.searchEmpty(trimmed) : copy.empty}</p>}
        {!!matched.length && shown.length === 0 && <p className="dl-empty">{copy.empty}</p>}

        {shown.map((bucket) => (
          <div className="dl-block" key={bucket.group}>
            <h2 className="dl-group">{copy.groups[bucket.group]}</h2>
            <div className="dl-grid">
              {bucket.docs.map((doc) => {
                const date = doc.releasedAt ? new Date(doc.releasedAt) : null
                const stamp = date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : ''
                const publicFile = doc.distribution === 'public' && doc.url
                return (
                  <article className="dl-card" key={doc.id}>
                    <div className="dl-card-top">
                      <FileText size={16} aria-hidden="true" />
                      <h3 className="dl-card-title">{doc.title}</h3>
                    </div>
                    <p className="dl-card-summary">{doc.summary || copy.summaryFallback}</p>
                    <dl className="dl-meta">
                      {doc.version && (
                        <div className="dl-meta-row">
                          <dt>{copy.version}</dt>
                          <dd>{doc.version}</dd>
                        </div>
                      )}
                      {stamp && (
                        <div className="dl-meta-row">
                          <dt>{copy.updated}</dt>
                          <dd>{stamp}</dd>
                        </div>
                      )}
                      <div className="dl-meta-row">
                        <dt>&nbsp;</dt>
                        <dd>{doc.linkedModels.length ? copy.covered(doc.linkedModels.length) : copy.coveredNone}</dd>
                      </div>
                    </dl>
                    <div className="dl-card-actions">
                      {publicFile ? (
                        <a className="dl-btn is-download" href={doc.url!} download>
                          <Download size={14} aria-hidden="true" /> {copy.download}
                        </a>
                      ) : (
                        <Link className="dl-btn is-request" href={`/inquiry?document=${doc.id}&documentTitle=${encodeURIComponent(doc.title)}`}>
                          <ShieldCheck size={14} aria-hidden="true" /> {copy.request}
                        </Link>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
