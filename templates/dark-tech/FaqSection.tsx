'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronsDown,
  ChevronsUp,
  Cpu,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Terminal,
  X
} from 'lucide-react'
import { useI18n } from './i18n'
import { FAQ_COPY, type FaqBlock, type FaqCard, type FaqItem, type FaqStep, type FaqTone } from './faq-copy'

const TONE_TEXT: Record<FaqTone, string> = {
  cyan: 'text-cyan-400',
  purple: 'text-purple-400',
  emerald: 'text-emerald-400',
  amber: 'text-amber-400'
}

const TONE_BORDER: Record<FaqTone, string> = {
  cyan: 'border-cyan-500/30',
  purple: 'border-purple-500/30',
  emerald: 'border-emerald-500/30',
  amber: 'border-amber-500/30'
}

const STEP_TEXT = ['text-cyan-400', 'text-purple-400', 'text-emerald-400']

function flatten(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(flatten).join(' ')
  if (value && typeof value === 'object') return Object.values(value as Record<string, unknown>).map(flatten).join(' ')
  return ''
}

function CardGrid({ cards }: { cards: FaqCard[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
      {cards.map(card => (
        <div
          key={card.title}
          className={`rounded-xl border bg-slate-900/60 p-3.5 ${card.tone ? TONE_BORDER[card.tone] : 'border-slate-800'}`}
        >
          <div className={`mb-1 font-mono text-[11px] uppercase tracking-wider ${card.tone ? TONE_TEXT[card.tone] : 'text-cyan-400'}`}>
            {card.title}
          </div>
          <div className="text-lg font-bold text-white">{card.value}</div>
          <p className="mt-1 text-xs leading-snug text-slate-400">{card.text}</p>
        </div>
      ))}
    </div>
  )
}

function Pipeline({ block }: { block: Extract<FaqBlock, { kind: 'pipeline' }> }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-slate-400">{block.title}</span>
        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
          {block.badge}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {block.steps.map((step: FaqStep, i: number) => (
          <div key={step.label} className="flex items-center gap-3 rounded-lg bg-slate-900/60 p-2.5 sm:flex-col sm:items-start sm:gap-1">
            <span className={`shrink-0 font-mono text-[11px] font-bold ${STEP_TEXT[i] || 'text-slate-400'}`}>{step.label}</span>
            <span className="text-xs font-medium text-slate-200">{step.title}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{block.note}</p>
    </div>
  )
}

function Timeline({ block }: { block: Extract<FaqBlock, { kind: 'timeline' }> }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
      <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400">
        <Activity size={14} className="text-rose-400" aria-hidden="true" />
        {block.title}
      </div>
      <div className="space-y-2 text-xs">
        {block.steps.map((step: FaqStep, i: number) => (
          <div key={step.label} className="flex flex-col gap-1 rounded-lg bg-slate-900/60 p-2.5 sm:flex-row sm:items-center sm:gap-3">
            <span className={`shrink-0 font-mono font-bold ${STEP_TEXT[i] || 'text-slate-400'}`}>{step.label}</span>
            <span className="text-slate-300">{step.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Block({ block }: { block: FaqBlock }) {
  switch (block.kind) {
    case 'p':
      return (
        <p>
          {block.strong && <strong className="font-semibold text-white">{block.strong} </strong>}
          {block.text}
        </p>
      )
    case 'rich':
      return (
        <p>
          {block.parts.map((part, i) => (
            <span key={i} className={part.strong ? 'font-semibold text-white' : undefined}>{part.text}</span>
          ))}
        </p>
      )
    case 'cards':
      return (
        <div className="space-y-3">
          <p>{block.intro}</p>
          <CardGrid cards={block.cards} />
        </div>
      )
    case 'checks':
      return (
        <div className="space-y-3">
          <p>
            <strong className="font-semibold text-white">{block.strong}</strong> {block.intro}
          </p>
          <ul className="space-y-2">
            {block.items.map(item => (
              <li key={item.lead} className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-cyan-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-200">{item.lead}:</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'pipeline':
      return <Pipeline block={block} />
    case 'features':
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {block.cards.map((card, i) => {
            const Icon = [Cpu, Package, ShieldCheck][i] || Cpu
            return (
              <div key={card.title} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                <div className="mb-1.5 flex items-center gap-2 font-mono text-xs font-medium text-cyan-300">
                  <Icon size={16} aria-hidden="true" />
                  {card.title}
                </div>
                <p className="text-xs leading-snug text-slate-300">{card.text}</p>
              </div>
            )
          })}
        </div>
      )
    case 'prompt':
      return (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/20 bg-gradient-to-r from-cyan-950/40 via-purple-950/20 to-slate-900 p-3">
          <span className="text-xs text-slate-300">{block.text}</span>
          <Link
            href="/inquiry"
            className="rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-400"
          >
            {block.link}
          </Link>
        </div>
      )
    case 'timeline':
      return <Timeline block={block} />
    case 'certs':
      return (
        <div className="space-y-3">
          <p>{block.intro}</p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {block.certs.map((cert, i) => (
              <div key={cert.code} className="flex flex-col items-center rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-center">
                <span className={`font-mono text-base font-bold ${STEP_TEXT[i] || 'text-slate-400'}`}>{cert.code}</span>
                <span className="mt-1 text-[11px] leading-snug text-slate-400">{cert.text}</span>
              </div>
            ))}
          </div>
          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-cyan-400" aria-hidden="true" />
            {block.note}
          </p>
        </div>
      )
  }
}

export default function FaqSection() {
  const { locale } = useI18n()
  const copy = FAQ_COPY[locale]
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | FaqItem['category']>('all')
  const [open, setOpen] = useState<Set<string>>(() => new Set())

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return copy.items.filter(item => {
      const matchesCategory = category === 'all' || item.category === category
      const matchesQuery = !needle || flatten(item).toLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })
  }, [copy.items, category, query])

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: copy.items.length }
    for (const item of copy.items) result[item.category] = (result[item.category] ?? 0) + 1
    return result
  }, [copy.items])

  const toggle = (id: string) => {
    setOpen(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  useEffect(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return
    const matched = copy.items.filter(item => {
      const matchesCategory = category === 'all' || item.category === category
      return matchesCategory && flatten(item).toLowerCase().includes(needle)
    })
    setOpen(prev => new Set([...prev, ...matched.map(item => item.id)]))
  }, [query, category, copy.items])

  const resetFilters = () => {
    setQuery('')
    setCategory('all')
  }

  return (
    <section id="faq" className="tech-faq relative w-full overflow-hidden scroll-mt-20 text-slate-100 lg:scroll-mt-24">
      <div className="tech-faq-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="tech-faq-glow tech-faq-glow-a" aria-hidden="true" />
      <div className="tech-faq-glow tech-faq-glow-b" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-y-12 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.5fr)] lg:gap-y-0">
          <aside className="tech-faq-rail min-w-0 lg:self-start lg:pr-10 xl:pr-14">
            <div className="mb-6 flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-cyan-400">
              <span className="h-px w-8 bg-cyan-400/60" aria-hidden="true" />
              {copy.eyebrow}
            </div>

            <h2 className="mb-5 text-balance text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl xl:text-[2.9rem]">
              {copy.titleLead}
              <span className="tech-faq-neon lg:block">{copy.titleAccent}</span>
            </h2>

            <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">{copy.subtitle}</p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6">
              {copy.metrics.map(metric => (
                <div key={metric.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{metric.label}</dt>
                  <dd className={`mt-1 flex flex-wrap items-baseline gap-x-1.5 text-lg font-bold ${TONE_TEXT[metric.tone]}`}>
                    {metric.value}
                    <span className="font-sans text-[10px] font-normal text-slate-500">{metric.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <nav
              className="tech-faq-tabs mt-8 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-5 lg:mt-9 lg:block lg:pt-0"
              aria-label={copy.eyebrow}
            >
              {copy.categories.map(item => {
                const active = category === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={active}
                    className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors lg:w-full lg:justify-between lg:gap-3 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-0 lg:py-3 lg:text-left lg:text-[13px] ${
                      active
                        ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-300 lg:border-b-white/10 lg:bg-transparent lg:text-cyan-300'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200 lg:border-b-white/10 lg:bg-transparent lg:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 lg:gap-2.5">
                      <span
                        className={`hidden h-1 w-1 rounded-full lg:inline-block ${active ? 'bg-cyan-400' : 'bg-slate-600'}`}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                    <span className={`font-mono text-[10px] lg:text-[11px] ${active ? 'text-cyan-400/80' : 'text-slate-600'}`}>
                      {String(counts[item.id] ?? 0).padStart(2, '0')}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <div className="min-w-0 lg:border-l lg:border-white/[0.07] lg:pl-10 xl:pl-14">
            <div className="mb-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder={copy.ui.searchPlaceholder}
                  aria-label={copy.ui.searchPlaceholder}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 py-3 pl-11 pr-10 text-sm text-slate-100 placeholder-slate-500 shadow-inner outline-none transition-colors focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={copy.ui.clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 transition-colors hover:text-slate-200"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOpen(new Set(filtered.map(item => item.id)))}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
                >
                  <ChevronsDown size={14} className="text-cyan-400" aria-hidden="true" />
                  {copy.ui.expandAll}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(new Set())}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
                >
                  <ChevronsUp size={14} className="text-slate-400" aria-hidden="true" />
                  {copy.ui.collapse}
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
          {filtered.map(item => {
            const isOpen = open.has(item.id)
            return (
              <article key={item.id} className={`tech-faq-card${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`${item.id}-panel`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none sm:px-6"
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs transition-colors ${
                        isOpen
                          ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300'
                          : 'border-cyan-500/30 bg-cyan-950/60 text-cyan-400'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className={`text-base sm:text-lg ${isOpen ? 'font-semibold text-cyan-300' : 'font-medium text-slate-200'}`}>
                      {item.question}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span
                      className={`hidden shrink-0 whitespace-nowrap rounded border px-2.5 py-0.5 font-mono text-[11px] sm:inline-block ${
                        isOpen
                          ? 'border-cyan-700/60 bg-cyan-950/80 text-cyan-400'
                          : 'border-slate-700/60 bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {item.tag}
                    </span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-300 ${
                        isOpen
                          ? 'rotate-45 border-cyan-500/40 bg-cyan-900/60 text-cyan-300'
                          : 'border-slate-700 bg-slate-800/80 text-slate-300'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus size={16} />
                    </span>
                  </span>
                </button>

                <div id={`${item.id}-panel`} className="tech-faq-answer px-5 sm:px-6" data-open={isOpen ? 'true' : 'false'} aria-hidden={!isOpen}>
                  <div>
                    <div className="space-y-4 border-t border-slate-800/60 pb-6 pt-4 text-sm leading-relaxed text-slate-300">
                      {item.blocks.map((block, i) => <Block key={i} block={block} />)}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-500">
                <Search size={24} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">{copy.ui.empty}</h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">{copy.ui.emptyHint}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl border border-cyan-500/30 bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-400 transition-colors hover:bg-cyan-500/30"
              >
                {copy.ui.emptyAction}
              </button>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-purple-950/40 p-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10">
              <Terminal size={24} className="text-cyan-400" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">{copy.cta.title}</h3>
              <p className="mt-0.5 text-xs text-slate-400">{copy.cta.body}</p>
            </div>
          </div>
          <Link
            href="/inquiry"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition-all hover:from-cyan-400 hover:to-blue-500"
          >
            <MessageSquare size={16} aria-hidden="true" />
            {copy.cta.action}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
          </div>
        </div>
      </div>
    </section>
  )
}
