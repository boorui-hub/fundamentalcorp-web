'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Application } from '@/payload-types'
import { applicationImage } from '@/lib/application-content'
import { useI18n } from './i18n'
import { INDUSTRY_CATEGORIES, INDUSTRY_SECTION_COPY } from './industry-categories'

interface Props {
  applications?: Application[]
}

export default function IndustrySolutions({ applications = [] }: Props) {
  const { t, locale } = useI18n()
  const copy = INDUSTRY_SECTION_COPY[locale]
  const [activeIndex, setActiveIndex] = useState(0)

  const total = INDUSTRY_CATEGORIES.length
  const active = INDUSTRY_CATEGORIES[activeIndex]
  const app = applications.find((item) => item.slug === active.slug)
  const docImage = app ? applicationImage(app) : null
  const image = active.useOwnImage ? active.image : docImage?.src || active.image
  // CMS 未配当前语种时 applicationImage 会给出空 alt，兜底说明保证英文站不回落成中文。
  const imageAlt = active.imageAlt?.[locale] || docImage?.alt || active.fallbackAlt?.[locale] || active.label[locale]
  const description = active.description?.[locale] || app?.description || active.solution[locale]
  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`

  const go = (step: number) => setActiveIndex((current) => (current + step + total) % total)

  return (
    <section
      id="solutions"
      className="relative w-full overflow-hidden border-y border-slate-200/70 bg-[#eef2f7] py-16 text-[#0b1b33] scroll-mt-24 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(860px_420px_at_10%_-4%,rgba(0, 102, 255,0.07),transparent_62%),radial-gradient(820px_420px_at_92%_18%,rgba(37,99,235,0.09),transparent_66%)]"
      />

      <div className="container relative z-10 mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-[#E8F1FF] px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] text-[#0066FF]">
            {copy.tag}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0b1b33] sm:text-4xl lg:text-[44px]">
            {copy.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[13px] leading-7 text-slate-500 sm:text-sm">
            {t('sol.subtitle')}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2.5" role="group" aria-label={copy.carousel}>
          {INDUSTRY_CATEGORIES.map((category, index) => {
            const selected = index === activeIndex
            return (
              <button
                type="button"
                key={category.id}
                aria-pressed={selected}
                onClick={() => setActiveIndex(index)}
                className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 sm:px-5 sm:text-sm ${
                  selected
                    ? 'border-[#0066FF] bg-[#0066FF] text-white shadow-[0_12px_26px_-14px_rgba(0, 102, 255,0.9)]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-[#0066FF]/45 hover:text-[#0066FF]'
                }`}
              >
                {category.label[locale]}
              </button>
            )
          })}
        </div>

        <div className="relative mt-8">
          <article
            key={active.id}
            aria-live="polite"
            className="industry-solution-card relative grid overflow-hidden rounded-[26px] bg-white shadow-[0_34px_90px_-52px_rgba(15,23,42,0.65)] ring-1 ring-slate-900/[0.06] lg:grid-cols-[1.06fr_0.94fr]"
          >
            <div className="relative min-h-[260px] sm:min-h-[340px] lg:min-h-[500px]">
              <Image
                src={image}
                alt={imageAlt}
                fill
                sizes={active.sizes || '(max-width: 1023px) 100vw, 680px'}
                className="object-cover"
                style={active.imagePosition ? { objectPosition: active.imagePosition } : undefined}
              />
              {/* 不再叠底部渐变压暗：角标自带半透明底板，而部分原图（安防横幅）把 FORESEE
                  产品标注就放在画面下沿，压一层渐变等于把用户要展示的信息盖掉。 */}
              <span className="absolute bottom-5 left-5 rounded-full bg-[#07182d]/65 px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-white backdrop-blur-sm">
                {counter}
              </span>
            </div>

            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={copy.prev}
              className="absolute left-4 top-[130px] z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1b33] shadow-[0_10px_26px_-12px_rgba(15,23,42,0.7)] transition-colors hover:bg-white hover:text-[#0066FF] sm:left-5 sm:top-[170px] sm:h-11 sm:w-11 lg:top-1/2"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={copy.next}
              className="absolute right-4 top-[130px] z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#0b1b33]/85 text-white shadow-[0_10px_26px_-12px_rgba(15,23,42,0.8)] transition-colors hover:bg-[#0066FF] sm:top-[170px] lg:right-[calc(47%-1.375rem)] lg:top-1/2"
            >
              <ChevronRight size={20} />
            </button>

            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11 xl:p-14">
              <span className="inline-flex w-fit items-center rounded-full bg-[#E8F1FF] px-3.5 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[#0066FF]">
                SOLUTION
              </span>
              <h3 className="mt-5 text-[28px] font-extrabold leading-tight tracking-tight text-[#0b1b33] sm:text-4xl lg:text-[42px]">
                {active.label[locale]}
              </h3>
              <p className="mt-2.5 text-base font-bold leading-snug text-[#0066FF] sm:text-lg">
                {active.solution[locale]}
              </p>
              <p className="mt-5 max-w-xl text-[13.5px] leading-7 text-slate-500 sm:text-[15px]">
                {description}
              </p>
              <div className="mt-8">
                <Link
                  href={`/applications/${active.slug}`}
                  className="industry-solution-cta group inline-flex w-full items-center justify-between gap-8 rounded-full bg-[#0b1b33] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0066FF] sm:w-auto sm:min-w-[180px]"
                >
                  <span>{copy.view}</span>
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </article>
        </div>

        <div className="mt-7 flex items-center justify-center gap-1.5">
          {INDUSTRY_CATEGORIES.map((category, index) => {
            const selected = index === activeIndex
            return (
              <button
                type="button"
                key={category.id}
                aria-label={`${copy.dot}：${category.label[locale]}`}
                aria-current={selected ? 'true' : undefined}
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  selected ? 'w-6 bg-[#0066FF]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            )
          })}
        </div>

        <div className="mt-7 text-center">
          <Link
            href="/applications"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#0b1b33] transition-colors hover:text-[#0066FF]"
          >
            <span>{copy.all}</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
