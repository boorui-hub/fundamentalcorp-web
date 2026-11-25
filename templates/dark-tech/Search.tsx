'use client'

import Link from 'next/link'
import {useState} from 'react'
import {ArrowUpRight, Search as SearchIcon} from 'lucide-react'
import {GROUP_LIMIT, HOT_SEARCHES} from '@/lib/search-shared'
import type {SearchGroupKey, SearchItem, SearchResults} from '@/lib/site-search'
import {useI18n} from './i18n'

const GROUP_ORDER:SearchGroupKey[] = ['products', 'series', 'applications', 'posts']
const esc = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* terms 已小写，分割结果里奇数位即命中片段。 */
function Hit({text, terms}:{text:string; terms:string[]}) {
  if (!terms.length) return <>{text}</>
  const parts = text.split(new RegExp(`(${terms.map(esc).join('|')})`, 'gi'))
  return <>{parts.map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</>
}

export default function Search({results}:{results:SearchResults}) {
  const {t, locale} = useI18n()
  const [group, setGroup] = useState<SearchGroupKey | 'all'>('all')
  const label = (key:SearchGroupKey) => t(`search.group_${key}`)
  const shown = results.items.filter(i => group === 'all' || i.group === group)

  return (
    <div className="site-search">
      <section className="catalog-intro">
        <span className="eyebrow">{t('search.intro_eyebrow', 'SITE SEARCH / 站内搜索')}</span>
        <h1>{results.q ? t('search.title_for', '“{q}” 的搜索结果').replace('{q}', results.q) : t('search.title', '站内搜索')}</h1>
        <p>
          {results.q
            ? t('search.count', '共找到 {n} 条相关内容').replace('{n}', String(results.total))
            : t('search.prompt', '输入型号、接口、容量或应用场景，一次检索型号、系列、场景与技术文章。')}
        </p>
      </section>

      <section className="industry-section">
        <form role="search" action="/search" className="search-refine">
          <SearchIcon size={19} className="search-refine-icon" aria-hidden />
          <label className="sr-only" htmlFor="search-refine-input">{t('search.label', '站内搜索')}</label>
          <input
            id="search-refine-input"
            name="q"
            type="search"
            defaultValue={results.q}
            placeholder={t('search.placeholder', '搜索存储型号、接口或应用场景')}
            className="search-refine-input"
          />
          <button type="submit" className="search-refine-button">{t('search.button', '搜索')}</button>
        </form>

        {results.terms.length > 1 && (
          <p className="search-terms-hint">
            {t('search.terms_hint', '检索词需同时命中：')}
            {results.terms.map(term => <span key={term}>{term}</span>)}
          </p>
        )}

        {!!results.items.length && (
          <div className="search-groups" role="tablist" aria-label={t('search.groups_label', '结果分类')}>
            {(['all', ...GROUP_ORDER] as const).map(key => {
              const count = key === 'all' ? results.items.length : results.counts[key]
              if (key !== 'all' && !count) return null
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={group === key}
                  onClick={() => setGroup(key)}
                  className="search-group-tab"
                  data-active={group === key || undefined}
                >
                  {key === 'all' ? t('search.group_all', '全部') : label(key)}
                  <small>{count}</small>
                </button>
              )
            })}
          </div>
        )}

        {shown.map(item => <ResultRow key={item.id} item={item} terms={results.terms} label={label(item.group)} />)}

        {!results.items.length && results.q ? (
          <div className="search-empty">
            <h2>{t('search.empty_title', '没有匹配的内容')}</h2>
            <p>{t('search.empty_desc', '换个说法试试，例如型号前缀、接口标准或设备场景。')}</p>
            <div className="search-hot">
              {HOT_SEARCHES[locale].map(tag => (
                <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className="search-hot-tag">{tag}</Link>
              ))}
            </div>
            <Link href="/inquiry" className="search-empty-cta">
              {t('search.empty_contact', '直接把需求发给工程师')}
              <ArrowUpRight size={17} aria-hidden />
            </Link>
          </div>
        ) : !results.q ? (
          <div className="search-empty">
            <p>{t('search.suggest', '大家都在找：')}</p>
            <div className="search-hot">
              {HOT_SEARCHES[locale].map(tag => (
                <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className="search-hot-tag">{tag}</Link>
              ))}
            </div>
          </div>
        ) : null}

        {results.total > results.items.length && (
          <p className="search-capped">{t('search.capped', '每组最多显示 {n} 条结果，可缩小关键词范围。').replace('{n}', String(GROUP_LIMIT))}</p>
        )}
      </section>
    </div>
  )
}

function ResultRow({item, terms, label}:{item:SearchItem; terms:string[]; label:string}) {
  return (
    <Link href={item.href} className="search-result" data-group={item.group}>
      <span className="search-result-group">{label}</span>
      <h2><Hit text={item.title} terms={terms} /></h2>
      {item.meta && <p className="search-result-meta">{item.meta}</p>}
      {item.snippet && <p className="search-result-snippet"><Hit text={item.snippet} terms={terms} /></p>}
      <ArrowUpRight size={19} className="search-result-arrow" aria-hidden />
    </Link>
  )
}
