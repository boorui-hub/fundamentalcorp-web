'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowUpRight,
  Bot,
  Car,
  Factory,
  Glasses,
  HeartPulse,
  Home,
  Network,
  Radio,
  Shield,
  Smartphone,
  Tablet,
  Tv,
  Watch
} from 'lucide-react'
import type { Application } from '@/payload-types'
import { applicationImage } from '@/lib/application-content'
import GradientWaves from './GradientWaves'
import { useI18n } from './i18n'

interface Props {
  applications?: Application[]
}

type Tone = {
  icon: string
  glow: string
  border: string
  text: string
}

const ICONS: Record<string, typeof Car> = {
  'smart-car': Car,
  'industrial-pc': Factory,
  'xr-ar': Glasses,
  tablet: Tablet,
  watch: Watch,
  'set-top-box': Tv,
  security: Shield,
  industrial: Radio,
  'ai-edge': Bot,
  networking: Network,
  'smart-home': Home,
  consumer: Smartphone,
  medical: HeartPulse,
  automotive: Car
}

const TONES: Record<string, Tone> = {
  'smart-car': {
    icon: 'from-[#0066FF] to-cyan-600',
    glow: 'from-blue-500 to-cyan-600',
    border: 'hover:border-[#0066FF]/40',
    text: 'group-hover:text-cyan-100'
  },
  'industrial-pc': {
    icon: 'from-amber-500 to-orange-600',
    glow: 'from-amber-500 to-orange-600',
    border: 'hover:border-amber-500/40',
    text: 'group-hover:text-amber-100'
  },
  'xr-ar': {
    icon: 'from-purple-500 to-indigo-600',
    glow: 'from-purple-500 to-indigo-600',
    border: 'hover:border-purple-500/40',
    text: 'group-hover:text-purple-100'
  },
  tablet: {
    icon: 'from-blue-500 to-cyan-600',
    glow: 'from-blue-500 to-cyan-600',
    border: 'hover:border-blue-500/40',
    text: 'group-hover:text-blue-100'
  },
  watch: {
    icon: 'from-emerald-500 to-teal-600',
    glow: 'from-emerald-500 to-teal-600',
    border: 'hover:border-teal-500/40',
    text: 'group-hover:text-teal-100'
  },
  'set-top-box': {
    icon: 'from-emerald-500 to-teal-600',
    glow: 'from-emerald-500 to-teal-600',
    border: 'hover:border-emerald-500/40',
    text: 'group-hover:text-emerald-100'
  },
  security: {
    icon: 'from-cyan-500 to-teal-600',
    glow: 'from-cyan-500 to-teal-600',
    border: 'hover:border-cyan-500/40',
    text: 'group-hover:text-cyan-100'
  },
  industrial: {
    icon: 'from-sky-500 to-blue-600',
    glow: 'from-sky-500 to-blue-600',
    border: 'hover:border-sky-500/40',
    text: 'group-hover:text-sky-100'
  },
  'ai-edge': {
    icon: 'from-indigo-500 to-violet-600',
    glow: 'from-indigo-500 to-violet-600',
    border: 'hover:border-indigo-500/40',
    text: 'group-hover:text-indigo-100'
  },
  networking: {
    icon: 'from-cyan-500 to-sky-600',
    glow: 'from-cyan-500 to-sky-600',
    border: 'hover:border-cyan-500/40',
    text: 'group-hover:text-cyan-100'
  },
  'smart-home': {
    icon: 'from-teal-500 to-emerald-600',
    glow: 'from-teal-500 to-emerald-600',
    border: 'hover:border-teal-500/40',
    text: 'group-hover:text-teal-100'
  },
  consumer: {
    icon: 'from-teal-500 to-blue-600',
    glow: 'from-teal-500 to-blue-600',
    border: 'hover:border-teal-500/40',
    text: 'group-hover:text-teal-100'
  },
  medical: {
    icon: 'from-teal-500 to-emerald-600',
    glow: 'from-teal-500 to-emerald-600',
    border: 'hover:border-teal-500/40',
    text: 'group-hover:text-teal-100'
  },
  automotive: {
    icon: 'from-slate-500 to-slate-700',
    glow: 'from-slate-500 to-slate-700',
    border: 'hover:border-slate-400/40',
    text: 'group-hover:text-white'
  }
}

const DEFAULT_TONE: Tone = {
  icon: 'from-slate-500 to-slate-700',
  glow: 'from-slate-500 to-slate-700',
  border: 'hover:border-slate-400/40',
  text: 'group-hover:text-white'
}

/* 保持原首页 Bento 的阅读顺序；未列出的应用按 CMS 顺序顺延到后方。 */
const PREFERRED_ORDER = [
  'smart-car',
  'industrial-pc',
  'xr-ar',
  'tablet',
  'watch',
  'set-top-box',
  'security',
  'industrial',
  'ai-edge',
  'networking',
  'smart-home',
  'consumer',
  'medical',
  'automotive'
]

const rank = new Map(PREFERRED_ORDER.map((slug, index) => [slug, index]))

export default function ApplicationBento({ applications = [] }: Props) {
  const { t } = useI18n()

  if (!applications.length) return null

  const ordered = [...applications].sort(
    (a, b) => (rank.get(a.slug) ?? PREFERRED_ORDER.length) - (rank.get(b.slug) ?? PREFERRED_ORDER.length)
  )
  const featured = ordered[0]
  const topCards = ordered.slice(1, 5)
  const lowerCards = ordered.slice(5)
  const featuredImage = applicationImage(featured, true)
  const featuredTone = TONES[featured.slug] || DEFAULT_TONE

  return (
    <section
      id="application-solutions"
      className="relative w-full overflow-hidden border-y border-white/5 bg-[#081326] py-16 text-white sm:py-20 lg:py-24"
    >
      <GradientWaves
        horizonColor="#061A3D"
        waveColor="#0066FF"
        crestColor="#FF6B7A"
        speed={0.25}
        amplitude={2.4}
        waveScale={0.55}
        waveRatio={0.85}
        swell={34}
        turbulence={20}
        tilt={1.11}
        zoom={1}
        height={5.5}
        fogDepth={18}
        steps={70}
        brightness={1.8}
        opacity={0.85}
        mouseInteraction={true}
        grain={false}
        className="absolute inset-0"
      />

      <div className="pointer-events-none absolute top-1/4 -left-20 h-96 w-96 rounded-full bg-purple-600/15 blur-[130px] animate-aurora-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-10 -right-20 h-96 w-96 rounded-full bg-blue-600/15 blur-[140px] animate-aurora-glow" style={{ animationDelay: '-4s' }} aria-hidden="true" />
      <div className="pointer-events-none absolute top-1/2 left-1/3 h-[300px] w-[500px] rounded-full bg-blue-500/10 blur-[160px] animate-aurora-glow" style={{ animationDelay: '-7s' }} aria-hidden="true" />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
        aria-hidden="true"
      />

      <div className="container relative z-10 mx-auto w-full max-w-7xl px-4">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0066FF]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#0066FF]" />
              <span>{t('sol.tag')}</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white lg:text-3xl">
              {t('sol.title')}
            </h2>
          </div>
          <p className="hidden max-w-md text-xs leading-relaxed text-white/60 sm:block">
            {t('sol.subtitle')}
          </p>
        </div>

        <div className="mb-3 grid grid-cols-1 items-stretch gap-3.5 sm:mb-4 sm:gap-4 lg:grid-cols-12">
          <Link
            href={'/applications/' + featured.slug}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-md transition-all duration-300 hover:bg-white/[0.07] ${featuredTone.border} focus:outline-none sm:p-8 lg:col-span-6`}
          >
            <div className={`pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-gradient-to-br ${featuredTone.glow} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20`} />

            <div>
              <div className="mb-4 flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${featuredTone.icon} shadow-lg shadow-blue-500/25 transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110`}>
                  {(() => {
                    const Icon = ICONS[featured.slug] || Car
                    return <Icon className="h-5 w-5 text-white" />
                  })()}
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 transition-colors group-hover:text-cyan-300">
                  <span>{t('sol.view_detail')}</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </div>
              </div>

              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#0066FF]" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0066FF]">
                  {featured.eyebrow || (featured.industry || '').toUpperCase()}
                </span>
              </div>

              <h3 className={`mb-2 text-xl font-bold leading-snug text-white transition-colors sm:text-2xl ${featuredTone.text}`}>
                {featured.headline || featured.title}
              </h3>
              <p className="mb-5 text-xs leading-relaxed text-white/70 sm:text-sm">
                {featured.description}
              </p>
            </div>

            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <Image
                src={featuredImage.src}
                alt={featuredImage.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081326]/60 via-transparent to-transparent" />
            </div>
          </Link>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            {topCards.map((app) => {
              const Icon = ICONS[app.slug] || Factory
              const tone = TONES[app.slug] || DEFAULT_TONE
              return (
                <Link
                  key={app.slug}
                  href={'/applications/' + app.slug}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:bg-white/[0.07] ${tone.border} focus:outline-none`}
                >
                  <div className={`pointer-events-none absolute top-0 right-0 h-32 w-32 rounded-full bg-gradient-to-br ${tone.glow} opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-15`} />
                  <div>
                    <div className="mb-3 flex items-start justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${tone.icon} shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className={`inline-flex items-center gap-1 text-xs font-medium text-white/40 transition-colors ${tone.text}`}>
                        <span>{t('sol.learn_more')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                    </div>
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-white/50">
                      {app.eyebrow || (app.industry || '').toUpperCase()}
                    </div>
                    <h3 className={`mb-2 text-base font-bold leading-snug text-white transition-colors sm:text-lg ${tone.text}`}>
                      {app.title}
                    </h3>
                    <p className="line-clamp-3 text-xs leading-relaxed text-white/60">
                      {app.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {!!lowerCards.length && (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-3">
            {lowerCards.map((app) => {
              const Icon = ICONS[app.slug] || Radio
              const tone = TONES[app.slug] || DEFAULT_TONE
              return (
                <Link
                  key={app.slug}
                  href={'/applications/' + app.slug}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-4 shadow-xl backdrop-blur-md transition-all duration-300 hover:bg-white/[0.07] ${tone.border} focus:outline-none sm:rounded-2xl sm:p-5`}
                >
                  <div className={`pointer-events-none absolute top-0 right-0 h-32 w-32 rounded-full bg-gradient-to-br ${tone.glow} opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-15`} />
                  <div>
                    <div className="mb-2 flex items-start justify-between">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${tone.icon} shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110`}>
                        <Icon className="h-4.5 w-4.5 text-white" />
                      </div>
                      <div className={`inline-flex items-center gap-1 text-[11px] font-medium text-white/40 transition-colors ${tone.text}`}>
                        <span>{t('sol.learn_more')}</span>
                        <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                    </div>
                    <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
                      {app.eyebrow || (app.industry || '').toUpperCase()}
                    </div>
                    <h3 className={`mb-1 text-sm font-bold leading-snug text-white transition-colors sm:text-base ${tone.text}`}>
                      {app.title}
                    </h3>
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-white/60">
                      {app.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
