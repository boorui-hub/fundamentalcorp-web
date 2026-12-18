'use client'

import {useMemo, useState} from 'react'
import Link from 'next/link'
import {ArrowUpRight, Download, FileText, Search, ShieldCheck, X} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {CatalogDoc, TemplatePages} from '../contracts'
import type {Product, Series} from '@/payload-types'
import {DEFAULT_SPEC_COLUMNS, comparisonSpecColumns, paginateRows, resolveSpecCell, type SpecColumn} from '@/lib/product-catalog'
import {useI18n} from './i18n'
import './spec-catalog-light.css'

type Filters = {q: string; capacity: string; temperature: string; package: string}

const COMPARE_LIMIT = 4
const PAGE_SIZE = 20

const seriesIdOf = (product: Product): number | undefined => {
  if (typeof product.series === 'number') return product.series
  return product.series && typeof product.series === 'object' ? product.series.id : undefined
}

// 资料可以挂型号也可以挂系列；表格里的一行要同时看到这两批资料。
function buildDocsLookup(documents: CatalogDoc[]) {
  const byProduct = new Map<number, CatalogDoc[]>()
  const bySeries = new Map<number, CatalogDoc[]>()
  const add = (map: Map<number, CatalogDoc[]>, key: number | undefined, doc: CatalogDoc) => {
    if (typeof key !== 'number') return
    const list = map.get(key) ?? []
    if (!list.some((item) => item.id === doc.id)) list.push(doc)
    map.set(key, list)
  }
  for (const doc of documents) {
    for (const id of doc.products ?? []) add(byProduct, typeof id === 'number' ? id : undefined, doc)
    for (const id of doc.series ?? []) add(bySeries, typeof id === 'number' ? id : undefined, doc)
  }
  return (product: Product): CatalogDoc[] => {
    const id = seriesIdOf(product)
    const merged = [...(byProduct.get(product.id) ?? []), ...(id === undefined ? [] : bySeries.get(id) ?? [])]
    const seen = new Set<number>()
    return merged.filter((doc) => !seen.has(doc.id) && !!seen.add(doc.id))
  }
}

export default function Catalog({products,query,series=[],documents=[],scenarios=[]}:ComponentProps<TemplatePages['Products']>){
  const {t, locale} = useI18n()
  const zh = locale === 'zh'
  const columnsFor = (line?: Series): SpecColumn[] =>
    line?.tableColumns?.length ? line.tableColumns.map((c) => ({label: c.label, source: c.source})) : DEFAULT_SPEC_COLUMNS

  const docsOf = useMemo(() => buildDocsLookup(documents), [documents])
  const orderIndex = useMemo(() => new Map(series.map((line, idx) => [line.id, idx])), [series])

  const [activeSeries, setActiveSeries] = useState(() => {
    const bySlug = series.find((line) => line.slug === query.series)
    if (bySlug) return bySlug.slug
    const wanted = query.category?.trim().toLowerCase()
    if (!wanted) return ''
    /* 菜单里的 category 参数混用了系列 slug（?category=emmc）和接口分类（?category=eMMC），
       两种写法都要落到对应 Tab，否则点进来停在“全部系列”。 */
    const match = (test: (line: Series) => string) => series.find((line) => test(line).toLowerCase() === wanted)
    return match((line) => line.slug ?? '')?.slug ?? match((line) => line.category ?? '')?.slug ?? ''
  })
  const [filters, setFilters] = useState<Filters>({q: query.q ?? '', capacity: query.capacity ?? '', temperature: query.temperature ?? '', package: ''})
  const [selected, setSelected] = useState<number[]>([])
  const [page, setPage] = useState(() => Number(query.page) || 1)
  const [exporting, setExporting] = useState(false)
  const [exportNote, setExportNote] = useState('')

  const line = series.find((item) => item.slug === activeSeries)
  const columns = columnsFor(line)

  const scoped = useMemo(
    () =>
      products
        .filter((p) => !activeSeries || seriesIdOf(p) === line?.id)
        .sort((a, b) => {
          const byLine = (orderIndex.get(seriesIdOf(a) ?? -1) ?? 99) - (orderIndex.get(seriesIdOf(b) ?? -1) ?? 99)
          return byLine || (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name)
        }),
    [products, activeSeries, line?.id, orderIndex]
  )

  const optionsFor = (source: SpecColumn['source']) => {
    const values = new Set<string>()
    for (const p of scoped) {
      const value = resolveSpecCell(p, source)
      if (value) values.add(value)
    }
    return [...values].sort((a, b) => a.localeCompare(b, undefined, {numeric: true}))
  }

  const rows = useMemo(
    () =>
      scoped.filter((p) => {
        if (filters.capacity && resolveSpecCell(p, 'capacity') !== filters.capacity) return false
        if (filters.temperature && resolveSpecCell(p, 'temperature') !== filters.temperature) return false
        if (filters.package && resolveSpecCell(p, 'package') !== filters.package) return false
        if (filters.q) {
          const needle = filters.q.toLowerCase()
          const haystack = [p.name, p.modelNumber, p.capacity, p.interface, p.protocol, p.package, p.nandFlash, p.temperature]
            .join(' ')
            .toLowerCase()
          if (!haystack.includes(needle)) return false
        }
        return true
      }),
    [scoped, filters]
  )

  const chosen = useMemo(() => selected.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => !!product), [products, selected])
  const paged = useMemo(() => paginateRows(rows, page, PAGE_SIZE), [rows, page])
  const pageRows = paged.rows
  // 对比表最多并列 4 列，再多就只能横向滚动；其余所选仍会进入 Excel 导出。
  const compared = chosen.slice(0, COMPARE_LIMIT)
  const compareColumns = compared.length > 1 ? comparisonSpecColumns(compared, series) : []

  function toggle(id: number) {
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))
  }
  function setFilter(key: keyof Filters, value: string) {
    setFilters((current) => ({...current, [key]: value}))
    setPage(1)
  }
  function resetFilters() {
    setFilters({q: '', capacity: '', temperature: '', package: ''})
    setActiveSeries('')
    setSelected([])
    setPage(1)
  }

  const inquiryHref = (() => {
    const params = new URLSearchParams()
    if (chosen.length === 1) params.set('product', chosen[0].name)
    else if (chosen.length > 1) params.set('product', chosen.map((p) => p.modelNumber || p.name).join(', '))
    else if (line) params.set('product', line.name)
    if (query.application) params.set('application', query.application)
    const qs = params.toString()
    return qs ? `/inquiry?${qs}` : '/inquiry'
  })()

  async function exportExcel() {
    if (!selected.length || exporting) return
    setExporting(true)
    setExportNote('')
    try {
      const response = await fetch('/api/catalog-export', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ids: selected})
      })
      if (!response.ok) throw new Error(String(response.status))
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const filename = (response.headers.get('Content-Disposition') ?? '').match(/filename="?([^";]+)"?/)?.[1] ?? 'FORESEE-selection.xlsx'
      const frame = typeof window === 'undefined' ? null : (window.frameElement as HTMLIFrameElement | null)
      const sandboxed = !!frame?.sandbox && !frame.sandbox.contains('allow-downloads')
      if (sandboxed) {
        window.open(url, '_blank', 'noopener')
        setExportNote(t('catalog.export_blocked', '预览面板会拦截自动下载，已在新标签页打开，请在该页保存文件。'))
      } else {
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = filename
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch {
      setExportNote(t('catalog.export_failed', '导出失败，请稍后重试或联系工程师获取选型表。'))
    } finally {
      setExporting(false)
    }
  }

  const docLabel = (doc: CatalogDoc) => (doc.distribution === 'public' ? t('catalog.doc_public', '规格书') : t('catalog.doc_request', '申请下载'))
  const rangeStart = rows.length ? (paged.page - 1) * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(paged.page * PAGE_SIZE, rows.length)
  const firstPage = Math.max(1, Math.min(paged.page - 2, paged.totalPages - 4))
  const lastPage = Math.min(paged.totalPages, firstPage + 4)
  const paginationPages = Array.from({length: Math.max(0, lastPage - firstPage + 1)}, (_, index) => firstPage + index)

  return (
    <section className="spec-catalog" aria-label={t('catalog.title', '产品选型目录')}>
      <div className="spec-catalog-inner">
        <nav className="spec-catalog-tabs" aria-label={t('catalog.tabs', '产品系列')}>
          <button type="button" className={!activeSeries ? 'is-active' : ''} onClick={() => {setActiveSeries('');setPage(1)}}>
            {t('catalog.tab_all', '全部系列')}
            <small>{products.length}</small>
          </button>
          {series.map((item) => (
            <button type="button" key={item.id} className={activeSeries === item.slug ? 'is-active' : ''} onClick={() => {setActiveSeries(item.slug);setPage(1)}}>
              {item.name}
              <small>{products.filter((p) => seriesIdOf(p) === item.id).length}</small>
            </button>
          ))}
        </nav>

        {line?.summary && <p className="spec-catalog-lede">{line.summary}</p>}

        <div className="spec-catalog-toolbar">
          <div className="spec-catalog-select">
            <button type="button" className="spec-quiet" onClick={() => setSelected(rows.map((p) => p.id))}>
              {t('catalog.select_all', '全选')}
            </button>
            <button type="button" className="spec-quiet" disabled={!selected.length} onClick={() => setSelected([])}>
              {t('catalog.select_none', '清空')}
            </button>
            <span aria-live="polite">
              {t('catalog.selected', '已选 {n} 项').replace('{n}', String(selected.length))}
            </span>
          </div>
          <div className="spec-catalog-search">
            <Search size={15} aria-hidden />
            <input
              aria-label={t('catalog.filter_name', '型号 / 容量 / 封装')}
              placeholder={t('catalog.filter_name_ph', '搜索型号、容量、封装…')}
              value={filters.q}
              onChange={(event) => setFilter('q', event.target.value)}
            />
          </div>
          <button type="button" className="spec-export" disabled={!selected.length || exporting} onClick={exportExcel}>
            <Download size={16} aria-hidden />
            {exporting ? t('catalog.exporting', '正在生成…') : t('catalog.export', '导出 Excel')}
          </button>
        </div>

        <div className="spec-catalog-filters" id="catalog-filters">
          {([
            ['capacity', t('catalog.filter_cap', '容量')],
            ['temperature', t('catalog.filter_temp', '工作温度')],
            ['package', t('catalog.filter_pkg', '封装')]
          ] as const).map(([key, label]) => {
            const options = optionsFor(key)
            if (!options.length) return null
            return (
              <label key={key}>
                {label}
                <select aria-label={label} value={filters[key]} onChange={(event) => setFilter(key, event.target.value)}>
                  <option value="">{t('catalog.filter_all', '全部')}</option>
                  {options.map((option) => (
                    <option value={option} key={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            )
          })}
          <button type="button" className="spec-quiet" onClick={resetFilters}>
            {t('catalog.btn_reset', '重置')} <X size={14} aria-hidden />
          </button>
        </div>

        {exportNote && <p className="spec-catalog-note" role="status">{exportNote}</p>}

        {rows.length ? (
          <>
            <div className="spec-catalog-tablewrap" role="region" aria-label={line?.specRowsHeading || t('catalog.params_aria', '产品参数')} tabIndex={0}>
              <table className="spec-catalog-table">
                <thead>
                  <tr>
                    <th className="spec-col-check">
                      <input
                        type="checkbox"
                        aria-label={t('catalog.select_all', '全选')}
                        checked={!!pageRows.length && pageRows.every((p) => selected.includes(p.id))}
                        onChange={(event) => setSelected(event.target.checked ? rows.map((p) => p.id) : [])}
                      />
                    </th>
                    {columns.map((column, idx) => (
                      <th key={`${column.source}-${idx}`}>{column.label}</th>
                    ))}
                    <th>{t('catalog.th_docs', '资料')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((p) => {
                    const docs = docsOf(p)
                    // 资料列压成一行：优先给可直接下载的规格书，其余收进「+N」，否则整行会被折行撑到 109px。
                    const primary = docs.find((doc) => doc.distribution === 'public' && doc.url) ?? docs[0]
                    return (
                      <tr key={p.id} className={selected.includes(p.id) ? 'is-chosen' : ''} onClick={(event) => {
                        const target = event.target as HTMLElement
                        if (target.closest('a,input,button')) return
                        toggle(p.id)
                      }}>
                        <td className="spec-col-check">
                          <input type="checkbox" aria-label={`${t('catalog.compare_pick', '选择')} ${p.modelNumber || p.name}`} checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                        </td>
                        {columns.map((column, idx) => (
                          <td key={`${column.source}-${idx}`} data-label={column.label} className={column.source === 'modelNumber' ? 'spec-col-pn' : ''}>
                            {column.source === 'modelNumber' ? (
                              resolveSpecCell(p, 'modelNumber') ? (
                                <Link href={`/products/${p.slug}`}>{resolveSpecCell(p, 'modelNumber')}</Link>
                              ) : (
                                <Link href={`/products/${p.slug}`}>{p.name}</Link>
                              )
                            ) : (
                              resolveSpecCell(p, column.source) || <span className="spec-tbd">{t('catalog.tbd', '待确认')}</span>
                            )}
                          </td>
                        ))}
                        <td className="spec-col-docs" data-label={t('catalog.th_docs', '资料')}>
                          {primary ? (
                            <span className="spec-doc-list">
                              {primary.distribution === 'public' && primary.url ? (
                                <a className="spec-doc-link" title={`${primary.title} ${primary.version}`} href={primary.url} download>
                                  <FileText size={13} aria-hidden /> {docLabel(primary)} · {primary.version}
                                </a>
                              ) : (
                                <Link className="spec-doc-link is-request" title={`${primary.title} ${primary.version}`} href={`/inquiry?document=${primary.id}&documentTitle=${encodeURIComponent(primary.title)}`}>
                                  <ShieldCheck size={13} aria-hidden /> {docLabel(primary)} · {primary.version}
                                </Link>
                              )}
                              {docs.length > 1 && (
                                <Link href={`/products/${p.slug}`} title={t('catalog.more_docs', '更多资料')}>
                                  +{docs.length - 1}
                                </Link>
                              )}
                            </span>
                          ) : (
                            <Link className="spec-doc-none" href={`/products/${p.slug}`}>
                              {t('catalog.view_btn', '查看')} <ArrowUpRight size={13} aria-hidden />
                            </Link>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <p className="spec-catalog-count" aria-live="polite">
              {t('catalog.page_range', '显示 {start}-{end} / 共 {n} 项').replace('{start}', String(rangeStart)).replace('{end}', String(rangeEnd)).replace('{n}', String(rows.length))}
              {activeSeries && ` · ${line?.name ?? ''}`}
            </p>
            {paged.totalPages > 1 && (
              <nav className="spec-catalog-pagination" aria-label={t('catalog.pagination', '目录分页')}>
                <button type="button" className="spec-quiet" disabled={paged.page === 1} onClick={() => {setPage(paged.page - 1);document.querySelector('.spec-catalog-tablewrap')?.scrollIntoView({block:'start'})}}>
                  {t('catalog.prev_page', '上一页')}
                </button>
                {paginationPages.map((pageNumber) => (
                  <button type="button" key={pageNumber} className={paged.page === pageNumber ? 'is-current' : ''} aria-current={paged.page === pageNumber ? 'page' : undefined} onClick={() => {setPage(pageNumber);document.querySelector('.spec-catalog-tablewrap')?.scrollIntoView({block:'start'})}}>
                    {pageNumber}
                  </button>
                ))}
                <button type="button" className="spec-quiet" disabled={paged.page === paged.totalPages} onClick={() => {setPage(paged.page + 1);document.querySelector('.spec-catalog-tablewrap')?.scrollIntoView({block:'start'})}}>
                  {t('catalog.next_page', '下一页')}
                </button>
              </nav>
            )}
            <p className="spec-catalog-footnote">{line?.note || t('catalog.sample_note', '*数据来源于内部测试，实际性能随设备配置与测试环境可能有所不同。')}</p>
          </>
        ) : (
          <div className="spec-catalog-empty">
            <h2>{t('catalog.empty_title', '没有匹配的型号')}</h2>
            <p>{t('catalog.empty_desc', '放宽筛选条件，或让工程师协助确认适配方案。')}</p>
            <button type="button" className="spec-quiet" onClick={resetFilters}>{t('catalog.clear_filter', '清除筛选')}</button>
            {'　'}
            <Link className="spec-doc-link" href="/inquiry">{t('catalog.consult', '咨询选型')}</Link>
          </div>
        )}

        {chosen.length > 1 && (
          <section className="spec-compare" aria-label={t('catalog.compare_title', '参数对比')}>
            <div className="spec-compare-head">
              <h2>{t('catalog.compare_title', '参数对比')}</h2>
              <button type="button" className="spec-quiet" onClick={() => setSelected([])}>{t('catalog.compare_clear', '清空')} <X size={15} /></button>
            </div>
            <div className="spec-catalog-tablewrap" role="region" aria-label={t('catalog.compare_title', '对比参数')} tabIndex={0}>
              <table className="spec-catalog-table is-compare">
                <thead>
                  <tr>
                    <th>{t('catalog.compare_param', '参数')}</th>
                    {compared.map((p) => (
                      <th key={p.id}>
                        {p.modelNumber || p.name}
                        <button type="button" aria-label={`${t('catalog.compare_remove', '移除')} ${p.name}`} onClick={() => toggle(p.id)}>
                          <X size={14} />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {compareColumns.map((column, idx) => (
                    <tr key={`${column.source}-${idx}`} className={new Set(compared.map((p) => resolveSpecCell(p, column.source))).size > 1 ? 'is-diff' : ''}>
                      <th scope="row">{column.label}</th>
                      {compared.map((p) => (
                        <td key={p.id}>{resolveSpecCell(p, column.source) || t('catalog.tbd', '待确认')}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">{t('catalog.th_docs', '资料')}</th>
                    {compared.map((p) => (
                      <td key={p.id}>
                        {docsOf(p).length ? (
                          <Link href={`/products/${p.slug}`}>{docsOf(p).length} {zh ? '份资料' : 'docs'} <ArrowUpRight size={13} /></Link>
                        ) : (
                          <Link href={inquiryHref}>{t('catalog.doc_request', '申请下载')}</Link>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">{t('catalog.compare_next', '下一步')}</th>
                    {compared.map((p) => (
                      <td key={p.id}>
                        <Link className="spec-doc-link" href={`/inquiry?product=${encodeURIComponent(p.name)}&productId=${p.id}`}>
                          {t('catalog.compare_inquiry', '咨询此型号')} <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <small>
              {t('catalog.compare_diff_note', '高亮行表示所选型号存在差异；最终适配请结合系统验证。')}
              {chosen.length > COMPARE_LIMIT && ` ${t('catalog.compare_cap', `仅并列对比前 ${COMPARE_LIMIT} 项，其余已选项仍会包含在 Excel 导出中。`)}`}
            </small>
          </section>
        )}

        <div className="spec-catalog-help">
          <div>
            <h2>{t('catalog.help_title', '还没有明确的型号？')}</h2>
            <p>{t('catalog.help_desc', '提供主控平台、容量与应用环境，一起缩小选型范围。')}</p>
          </div>
          <div className="spec-catalog-help-actions">
            <button type="button" className="spec-export is-ghost" disabled={!selected.length} onClick={exportExcel}>
              <Download size={16} aria-hidden /> {t('catalog.export_selected', '导出所选')} ({selected.length})
            </button>
            <Link className="spec-primary" href={inquiryHref}>
              {t('catalog.help_btn', '提交选型需求')} <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>

        {!!scenarios.length && (
          <p className="spec-catalog-scenarios">
            {t('catalog.scenario_hint', '按应用场景浏览：')}
            {scenarios.slice(0, 8).map((scenario) => (
              <Link key={scenario.id} href={`/products?application=${scenario.slug}`}>
                {scenario.title}
              </Link>
            ))}
          </p>
        )}
      </div>
    </section>
  )
}
