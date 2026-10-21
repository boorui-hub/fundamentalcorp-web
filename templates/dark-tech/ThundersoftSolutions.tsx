'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  Cpu,
  Glasses,
  Tablet,
  Watch,
  Tv,
  Shield,
  Radio,
  Factory
} from 'lucide-react'
import type {Application,Product} from '@/payload-types'
import GradientWaves from './GradientWaves'
import { useI18n } from './i18n'

interface Props {
  applications?: Application[]
  products?: Product[]
}

export default function ThundersoftSolutions({ applications = [] }: Props) {
  const { t, locale } = useI18n()
  const findApp = (slug: string) => applications.find(a => a.slug === slug)

  const smartCar = findApp('smart-car')
  const industrialPc = findApp('industrial-pc')
  const xrAr = findApp('xr-ar')
  const tablet = findApp('tablet')
  const watch = findApp('watch')
  const setTopBox = findApp('set-top-box')
  const security = findApp('security')
  const industrial = findApp('industrial')

  return (
    <section className="w-full h-full flex flex-col justify-center items-center py-3 sm:py-5 bg-[#081326] relative overflow-hidden border-t border-b border-white/5 scroll-mt-20 lg:scroll-mt-24 select-none" id="solutions">
      {/* WebGL 2 动态渐变波浪背景 */}
      <GradientWaves
        horizonColor="#061A3D"
        waveColor="#E60012"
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

      {/* 极光氛围环境光效与漂浮光斑 */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-600/15 rounded-full blur-[130px] pointer-events-none animate-aurora-glow" aria-hidden="true"/>
      <div className="absolute bottom-10 -right-20 w-96 h-96 bg-blue-600/15 rounded-full blur-[140px] pointer-events-none animate-aurora-glow" style={{ animationDelay: '-4s' }} aria-hidden="true"/>
      <div className="absolute top-1/2 left-1/3 w-[500px] h-[300px] bg-red-500/10 rounded-full blur-[160px] pointer-events-none animate-aurora-glow" style={{ animationDelay: '-7s' }} aria-hidden="true"/>

      {/* 背景微妙网格纹理 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full flex flex-col justify-center my-auto">
        
        {/* 标题栏（紧凑居中） */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E60012] uppercase tracking-widest mb-1">
              <span className="h-2 w-2 rounded-full bg-[#E60012] animate-pulse"/>
              <span>{t('sol.tag')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              {t('sol.title')}
            </h2>
          </div>
          <p className="text-xs text-white/60 max-w-md leading-relaxed hidden sm:block">
            {t('sol.subtitle')}
          </p>
        </div>

        {/* ===== Bento Grid 核心布局 ===== */}
        {/* 上半部：左侧 6 列超大旗舰卡片 + 右侧 6 列 2×2 网格卡片 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 mb-3 sm:mb-4 items-stretch">
          
          {/* Card 1: 左侧 6 列超大卡片 - 智能汽车方案（使用项目原版 smart-car.png） */}
          <Link
            href="/applications/smart-car"
            className="group lg:col-span-6 relative rounded-2xl p-6 sm:p-8 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-[#E60012]/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-2xl focus:outline-none"
          >
            {/* 悬停光晕 */}
            <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-gradient-to-br from-red-500 to-rose-600 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-3xl"/>

            <div>
              {/* 卡片顶栏：红底汽车徽标 + FEATURED SOLUTION 标签 + 箭头入口 */}
              <div className="flex items-start justify-between mb-4">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#E60012] to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/25 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Car className="h-5 w-5 text-white" />
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 group-hover:text-red-300 transition-colors">
                  <span>{t('sol.view_detail')}</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </div>
              </div>

              {/* 顶部指示标（图一原生标志） */}
              <div className="flex items-center gap-2 mb-2">
                <span className="h-2 w-2 rounded-full bg-[#E60012] animate-pulse"/>
                <span className="text-[11px] font-bold tracking-widest text-[#E60012] uppercase">
                  FEATURED SOLUTION · AUTOMOTIVE
                </span>
              </div>

              {/* 标题与描述（完全还原图一文案） */}
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 leading-snug group-hover:text-red-100 transition-colors">
                {locale === 'zh' ? (smartCar?.headline || t('sol.car_title')) : t('sol.car_title')}
              </h3>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed mb-5">
                {locale === 'zh' ? (smartCar?.description || t('sol.car_desc')) : t('sol.car_desc')}
              </p>
            </div>

            {/* 项目原版车载硬件与座舱高清图（smart-car.png） */}
            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/40 aspect-[16/9]">
              <Image
                src="/images/industry/smart-car.png"
                alt={locale === 'zh' ? '智能汽车嵌入式存储场景' : 'Automotive memory scene'}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081326]/60 via-transparent to-transparent pointer-events-none"/>
            </div>
          </Link>

          {/* 右侧 6 列：2×2 多彩徽标方案卡片（图一右侧项目原生文案） */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Card 2: 工控机 */}
            <Link
              href="/applications/industrial-pc"
              className="group relative rounded-2xl p-6 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-amber-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
            >
              <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Factory className="h-5 w-5 text-white" />
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-white/40 group-hover:text-amber-300 transition-colors">
                    <span>{t('sol.learn_more')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <div className="text-[11px] font-bold tracking-wider text-white/50 uppercase mb-1">INDUSTRIAL</div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug group-hover:text-amber-100 transition-colors">
                  {t('sol.ipc_title')}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed line-clamp-3">
                  {t('sol.ipc_desc')}
                </p>
              </div>
            </Link>

            {/* Card 3: AR 与扩展现实 */}
            <Link
              href="/applications/xr-ar"
              className="group relative rounded-2xl p-6 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-purple-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
            >
              <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Glasses className="h-5 w-5 text-white" />
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-white/40 group-hover:text-purple-300 transition-colors">
                    <span>{t('sol.learn_more')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <div className="text-[11px] font-bold tracking-wider text-white/50 uppercase mb-1">XR & SPATIAL</div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug group-hover:text-purple-100 transition-colors">
                  {t('sol.xr_title')}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed line-clamp-3">
                  {t('sol.xr_desc')}
                </p>
              </div>
            </Link>

            {/* Card 4: 智能平板 */}
            <Link
              href="/applications/tablet"
              className="group relative rounded-2xl p-6 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-blue-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
            >
              <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Tablet className="h-5 w-5 text-white" />
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-white/40 group-hover:text-blue-300 transition-colors">
                    <span>{t('sol.learn_more')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <div className="text-[11px] font-bold tracking-wider text-white/50 uppercase mb-1">TABLET</div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug group-hover:text-blue-100 transition-colors">
                  {t('sol.tablet_title')}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed line-clamp-3">
                  {t('sol.tablet_desc')}
                </p>
              </div>
            </Link>

            {/* Card 5: 智能手表 */}
            <Link
              href="/applications/watch"
              className="group relative rounded-2xl p-6 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-teal-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
            >
              <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Watch className="h-5 w-5 text-white" />
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-white/40 group-hover:text-teal-300 transition-colors">
                    <span>{t('sol.learn_more')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <div className="text-[11px] font-bold tracking-wider text-white/50 uppercase mb-1">WEARABLE</div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug group-hover:text-teal-100 transition-colors">
                  {t('sol.watch_title')}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed line-clamp-3">
                  {t('sol.watch_desc')}
                </p>
              </div>
            </Link>

          </div>
        </div>

        {/* ===== 下半部：3 列等宽场景拓展卡片 ===== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          
          {/* Card 6: 智能机顶盒 */}
          <Link
            href="/applications/set-top-box"
            className="group relative rounded-xl sm:rounded-2xl p-4 sm:p-5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-emerald-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
          >
            <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
            <div>
              <div className="flex items-start justify-between mb-2">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Tv className="h-4.5 w-4.5 text-white" />
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-white/40 group-hover:text-emerald-300 transition-colors">
                  <span>{t('sol.learn_more')}</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-white/50 uppercase mb-0.5">MEDIA & OTT</div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-1 leading-snug group-hover:text-emerald-100 transition-colors">
                {t('sol.stb_title')}
              </h3>
              <p className="text-[11px] text-white/60 leading-relaxed line-clamp-2">
                {t('sol.stb_desc')}
              </p>
            </div>
          </Link>

          {/* Card 7: 安防监控 */}
          <Link
            href="/applications/security"
            className="group relative rounded-xl sm:rounded-2xl p-4 sm:p-5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-rose-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
          >
            <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
            <div>
              <div className="flex items-start justify-between mb-2">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Shield className="h-4.5 w-4.5 text-white" />
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-white/40 group-hover:text-rose-300 transition-colors">
                  <span>{t('sol.learn_more')}</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-white/50 uppercase mb-0.5">SURVEILLANCE</div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-1 leading-snug group-hover:text-rose-100 transition-colors">
                {t('sol.sec_title')}
              </h3>
              <p className="text-[11px] text-white/60 leading-relaxed line-clamp-2">
                {t('sol.sec_desc')}
              </p>
            </div>
          </Link>

          {/* Card 8: 工业控制 */}
          <Link
            href="/applications/industrial"
            className="group relative rounded-xl sm:rounded-2xl p-4 sm:p-5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-sky-500/40 transition-all duration-300 backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl focus:outline-none"
          >
            <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 opacity-0 group-hover:opacity-15 transition-opacity duration-500 blur-2xl"/>
            <div>
              <div className="flex items-start justify-between mb-2">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Radio className="h-4.5 w-4.5 text-white" />
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-white/40 group-hover:text-sky-300 transition-colors">
                  <span>{t('sol.learn_more')}</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-white/50 uppercase mb-0.5">IOT & CONTROL</div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-1 leading-snug group-hover:text-sky-100 transition-colors">
                {t('sol.ind_title')}
              </h3>
              <p className="text-[11px] text-white/60 leading-relaxed line-clamp-2">
                {t('sol.ind_desc')}
              </p>
            </div>
          </Link>

        </div>

      </div>
    </section>
  )
}
