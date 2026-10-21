'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import type {ComponentProps} from 'react'
import Link from 'next/link'
import {ArrowRight, X} from 'lucide-react'
import type {Product, Series} from '@/payload-types'
import type {TemplatePages} from '../contracts'
import {useI18n} from './i18n'
import './product-lines-light.css'

const HERO_IMAGE = '/images/products/product-lines-hero.jpg'

const seriesIdOf = (product: Product) =>
  typeof product.series === 'object' && product.series !== null ? product.series.id : undefined

// 车规温度区间直接从型号的温标字段里取极值，避免把 -40~105℃ 写死在模板里。
function temperatureSpan(models: Product[]): string | null {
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
  return low === null || high === null ? null : `${low}~${high}℃`
}

function useCountUp(target: number) {
  const [value, setValue] = useState(target)
  const frame = useRef(0)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const startedAt = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - startedAt) / 900, 1)
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    setValue(0)
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target])
  return value
}

function Stat({value, label}: {value: number; label: string}) {
  const shown = useCountUp(value)
  return (
    <li className="pl-stat">
      <b>{shown}</b>
      <span>{label}</span>
    </li>
  )
}

function Card({line, models}: {line: Series; models: Product[]}) {
  const {t} = useI18n()
  // 原型里每条产品线都有独立页面，卡片直接落到系列页，不再跳到某个型号详情。
  const href = `/products/series/${encodeURIComponent(line.slug)}`
  const marking = line.name.split(/[/／]/).map((part) => part.trim()).filter(Boolean).slice(0, 3)
  const blurb = line.summary || line.description || ''

  return (
    <article className="pl-card" data-slug={line.slug}>
      <Link className="pl-card-link" href={href}>
        <div className="pl-card-media" aria-hidden="true">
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
        <div className="pl-card-body">
          <span className="pl-card-cat">{line.category}</span>
          <h3>{line.name}</h3>
          <p>{blurb || t('pl.no_summary', '该系列的参数与选型说明正在整理，可先查看参数表。')}</p>
          <span className="pl-card-cta">
            {t('pl.view_product', '查看产品')}<i />
            <span className="pl-card-count">{models.length} {t('pl.models_unit', '个型号')}</span>
          </span>
        </div>
      </Link>
    </article>
  )
}

export default function ProductLines(props: ComponentProps<TemplatePages['Products']>) {
  const {t} = useI18n()
  const allLines = props.series ?? []
  const models = props.products ?? []
  const keyword = String(props.query?.q ?? '').trim()

  /* 搜索面板与分类链接可能带 ?q=…；这里按系列名/摘要/分类过滤卡片，
     而不是让 q 静默失效——过去落到本页时列表完全不响应关键词。 */
  const lines = useMemo(() => {
    if (!keyword) return allLines
    const terms = keyword.toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return allLines
    return allLines.filter((line) => {
      const haystack = [line.name, line.summary, line.description, line.category].filter(Boolean).join(' ').toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
  }, [allLines, keyword])

  /* 顶部菜单与页脚的分类链接带 ?category=…（系列 slug 或接口分类两种写法），
     这里不改变整页布局，只把对应卡片滚到视野里并短暂高亮。 */
  const focusSlug = useMemo(() => {
    const wanted = String(props.query?.series || props.query?.category || '').trim().toLowerCase()
    if (!wanted) return ''
    const bySlug = allLines.find((line) => (line.slug ?? '').toLowerCase() === wanted)
    if (bySlug) return bySlug.slug ?? ''
    return allLines.find((line) => String(line.category ?? '').toLowerCase() === wanted)?.slug ?? ''
  }, [allLines, props.query])

  useEffect(() => {
    if (!focusSlug) return
    const card = document.querySelector(`.pl-card[data-slug="${CSS.escape(focusSlug)}"]`)
    if (!(card instanceof HTMLElement)) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({block: 'center', behavior: reduced ? 'auto' : 'smooth'})
    card.classList.add('is-focused')
    const timer = setTimeout(() => card.classList.remove('is-focused'), 2600)
    return () => clearTimeout(timer)
  }, [focusSlug])

  const grouped = useMemo(() => {
    const map = new Map<number, Product[]>()
    for (const model of models) {
      const id = seriesIdOf(model)
      if (id === undefined) continue
      const bucket = map.get(id)
      if (bucket) bucket.push(model)
      else map.set(id, [model])
    }
    return map
  }, [models])

  const platformCount = useMemo(() => {
    const names = new Set<string>()
    for (const line of allLines) for (const platform of line.platforms ?? []) names.add(platform.name.trim().toLowerCase())
    return names.size
  }, [allLines])

  const span = useMemo(() => temperatureSpan(models), [models])

  return (
    <div className="pl-page">
      <section className="pl-hero">
        <div className="pl-hero-visual" aria-hidden="true">
          <div className="pl-hero-bg" style={{backgroundImage: `url(${HERO_IMAGE})`}} />
          <div className="pl-hero-orbs"><i /><i /><i /></div>
          <div className="pl-hero-grid" />
          <div className="pl-hero-fade" />
        </div>
        <div className="pl-hero-inner">
          <span className="pl-hero-accent" aria-hidden="true" />
          <h1 className="pl-hero-title">{t('pl.title', '面向车规、工业与移动设计的闪存与内存。')}</h1>
          <p className="pl-hero-sub">{t('pl.sub', '从 AEC-Q100 车规 eMMC 到 UFS 移动存储与可穿戴 ePOP SiP——每条产品线都提供完整参数表、应用场景与平台兼容性。')}</p>
          <ul className="pl-stats">
            <Stat value={allLines.length} label={t('pl.stat_lines', '产品系列')} />
            <Stat value={models.length} label={t('pl.stat_specs', '参数条目')} />
            <Stat value={platformCount} label={t('pl.stat_platforms', '已验证平台')} />
            <li className="pl-stat">
              <b>{span ?? '-40~105℃'}</b>
              <span>{t('pl.stat_temp', '车规级温度')}</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="pl-body">
        <div className="pl-grid-head" id="product-lines">
          <div>
            <h2>{t('pl.grid_title', '产品系列')}</h2>
            <p>{t('pl.grid_desc', '选择一条产品线，查看参数、特性、应用领域与兼容平台。')}</p>
          </div>
          <Link className="pl-grid-link" href="/products/catalog">
            {t('pl.all_specs', '全部参数选型表')}<i />
          </Link>
        </div>
        {keyword && (
          <p className="pl-filter">
            {t('pl.filter_prefix', '关键词')}
            <b>“{keyword}”</b>
            {t('pl.filter_hits', '命中 {n} 个系列').replace('{n}', String(lines.length))}
            <Link className="pl-filter-clear" href="/products">
              {t('pl.filter_clear', '清除筛选')}
              <X size={13} aria-hidden />
            </Link>
          </p>
        )}
        {!allLines.length ? (
          <p className="pl-empty">{t('pl.empty', '后台尚未发布任何产品系列。')}</p>
        ) : !lines.length ? (
          <div className="pl-nohit">
            <h3>{t('pl.none_title', '没有匹配的产品系列')}</h3>
            <p>{t('pl.none_desc', '系列卡片只按产品线名称与分类匹配；型号、接口与容量请去全站检索。')}</p>
            <div className="pl-nohit-links">
              <Link href={`/search?q=${encodeURIComponent(keyword)}`}>
                {t('pl.none_search', '全站检索')}<ArrowRight size={14} aria-hidden />
              </Link>
              <Link href="/products/catalog">
                {t('pl.none_catalog', '参数选型表')}<ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <div className="pl-cards">
            {lines.map((line) => (
              <Card key={line.id} line={line} models={grouped.get(line.id) ?? []} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
