'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import Technology from './Technology'
import FaqSection from './FaqSection'
import DataNetworkCanvas from './DataNetworkCanvas'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import Hero from './Hero'
import ThundersoftStats from './ThundersoftStats'
import ProductMatrixCenter from './ProductMatrixCenter'
import IndustrySolutions from './IndustrySolutions'
import GlobalPresence from './GlobalPresence'
import Stage, { type StagePanel } from './Stage'
import { blockSettings, builderLeadPayload, selectBuilderRows, type PageBlock } from '@/lib/builder'
import { useI18n, NEWS_CATEGORY_KEYS } from './i18n'
import './home.css'

export default function Home(props: ComponentProps<TemplatePages['Home']>) {
  const { t, locale } = useI18n()
  const { news, theme, products, applications = [], builder } = props
  const settings = props.settings

  const pick = (zhText: string, enText: string, viText: string) =>
    locale === 'zh' ? zhText : locale === 'vi' ? viText : enText

  // 协同研发流程卡片：浅色卡片 + 卡片内的代码绘制模拟界面
  const processCards = [
    {
      step: '01',
      kicker: pick('需求对接', 'Requirement intake', 'Tiếp nhận yêu cầu'),
      title: locale === 'zh' ? settings.processTitle1 || t('proc.s1_title') : t('proc.s1_title'),
      desc: locale === 'zh' ? settings.processBody1 || t('proc.s1_desc') : t('proc.s1_desc'),
      cta: pick('提交需求规格', 'Submit requirements', 'Gửi thông số yêu cầu'),
      href: '/inquiry',
      gradient: 'linear-gradient(158deg,#e9edfd 0%,#f6f7ff 52%,#ffffff 100%)',
      mock: (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
            <span>{pick('需求规格单', 'Spec sheet', 'Bảng thông số')}</span>
            <span className="text-indigo-500">{pick('4 / 4 已确认', '4 / 4 confirmed', '4 / 4 xác nhận')}</span>
          </div>
          {[
            [pick('主控平台', 'SoC platform', 'Nền tảng SoC'), 'RK3588 / i.MX8MP'],
            [pick('操作系统', 'Operating system', 'Hệ điều hành'), 'Android 14 · Linux'],
            [pick('接口标准', 'Interface', 'Giao tiếp'), 'eMMC 5.1 HS400'],
            [pick('工作温宽', 'Temperature', 'Nhiệt độ'), '-40°C ~ +85°C']
          ].map(([rowLabel, rowValue]) => (
            <div key={rowLabel} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-900/5">
              <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
              <span className="text-[11.5px] text-slate-500">{rowLabel}</span>
              <span className="ml-auto truncate text-[12px] font-semibold text-slate-800">{rowValue}</span>
            </div>
          ))}
          <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-900/5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">{pick('信息完整度', 'Completeness', 'Mức đầy đủ')}</span>
              <span className="font-semibold text-slate-800">100%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500" />
            </div>
          </div>
        </div>
      )
    },
    {
      step: '02',
      kicker: pick('适配评估', 'Adaptation review', 'Đánh giá tương thích'),
      title: locale === 'zh' ? settings.processTitle2 || t('proc.s2_title') : t('proc.s2_title'),
      desc: locale === 'zh' ? settings.processBody2 || t('proc.s2_desc') : t('proc.s2_desc'),
      cta: pick('查看选型矩阵', 'Open selection matrix', 'Mở bảng chọn sản phẩm'),
      href: '/products',
      gradient: 'linear-gradient(158deg,#e6f2ff 0%,#f4f9ff 52%,#ffffff 100%)',
      mock: (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
            <span>{pick('选型参数比对', 'Candidate match', 'So sánh thông số')}</span>
            <span className="text-sky-600">{pick('3 个候选', '3 candidates', '3 lựa chọn')}</span>
          </div>
          {[
            ['IC-U31-128', '128 GB', 'UFS 3.1', false],
            ['IC-E51-064', '64 GB', 'eMMC 5.1', true],
            ['IC-SN-032', '32 GB', 'SPI NAND', false]
          ].map(([mpn, capacity, media, recommended]) => (
            <div
              key={mpn as string}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 ${recommended ? 'bg-white ring-1 ring-indigo-400/60 shadow-[0_6px_16px_-12px_rgba(79,70,229,0.7)]' : 'bg-white/70 ring-1 ring-slate-900/5'}`}
            >
              <span className="font-mono text-[11.5px] font-semibold text-slate-800">{mpn}</span>
              <span className="text-[11px] text-slate-500">{capacity}</span>
              <span className="ml-auto text-[11px] text-slate-500">{media}</span>
              {recommended && (
                <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-600">
                  {pick('推荐', 'Best', 'Tối ưu')}
                </span>
              )}
            </div>
          ))}
          <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-900/5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">{pick('平台匹配度', 'Platform fit', 'Mức tương thích')}</span>
              <span className="font-semibold text-slate-800">92%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" />
            </div>
          </div>
        </div>
      )
    },
    {
      step: '03',
      kicker: pick('样品验证', 'Sample validation', 'Kiểm định mẫu'),
      title: locale === 'zh' ? settings.processTitle3 || t('proc.s3_title') : t('proc.s3_title'),
      desc: locale === 'zh' ? settings.processBody3 || t('proc.s3_desc') : t('proc.s3_desc'),
      cta: pick('申请工程样品', 'Request samples', 'Đăng ký mẫu kỹ thuật'),
      href: '/inquiry',
      gradient: 'linear-gradient(158deg,#eaf7f1 0%,#f5fbf9 52%,#ffffff 100%)',
      mock: (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
            <span>{pick('样品验证进度', 'Validation progress', 'Tiến độ kiểm định')}</span>
            <span className="font-mono text-emerald-600">ES-2026-0741</span>
          </div>
          {[
            [pick('样品已寄出', 'Samples shipped', 'Đã gửi mẫu'), pick('顺丰 SF · 在途', 'SF Express · in transit', 'SF · đang vận chuyển'), 'done'],
            [pick('整机负载验证', 'System stress test', 'Kiểm thử tải hệ thống'), pick('105°C 高温写入中', 'Writing at 105°C', 'Đang ghi ở 105°C'), 'active'],
            [pick('量产导入', 'Mass production', 'Đưa vào sản xuất'), pick('待验证报告', 'Awaiting report', 'Chờ báo cáo'), 'todo']
          ].map(([stageLabel, stageNote, state]) => (
            <div key={stageLabel as string} className="flex items-start gap-2.5 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-900/5">
              <span
                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                  state === 'done' ? 'bg-emerald-500' : state === 'active' ? 'bg-amber-400 ring-4 ring-amber-100' : 'bg-slate-200'
                }`}
              />
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-slate-800">{stageLabel}</div>
                <div className="text-[11px] text-slate-500">{stageNote}</div>
              </div>
            </div>
          ))}
          <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-900/5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">{pick('闭环完成度', 'Closure', 'Hoàn tất')}</span>
              <span className="font-semibold text-slate-800">68%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-emerald-400 to-teal-500" />
            </div>
          </div>
        </div>
      )
    }
  ]

  const sections = {
    hero: (
      <Hero
        settings={settings}
        brand={locale === 'zh' ? settings.brandName || 'Fundamental' : 'Fundamental'}
        videoURL={settings.heroVideoURL}
        poster={settings.heroPoster}
      />
    ),
    stats: (
      <div className="min-h-full w-full flex flex-col justify-center items-center py-12 lg:py-20 bg-[#020617] text-white relative overflow-hidden select-none">
        {/* 背景半导体电路网格与微光 */}
        <div className="bg-glow-cyan" aria-hidden="true" />
        <div className="bg-glow-blue" aria-hidden="true" />

        <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-950/40 border border-sky-800/60 text-cyan-400 text-xs font-bold tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(14,165,233,0.15)]">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
              <span>{t('stats.section_tag')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mb-4 animated-title">
              {t('stats.section_title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
              {t('stats.section_desc')}
            </p>
          </div>

          <ThundersoftStats key="stats-bar" />

          {/* 权威资质与合规认证横幅 */}
          <div className="mt-6 sm:mt-10 pt-6 border-t border-sky-900/40 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-sky-200/60">
            <span className="font-semibold text-white/80">{t('stats.cert_label')}</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 size={14} className="text-cyan-400" /> {t('stats.cert_aec')}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 size={14} className="text-cyan-400" /> {t('stats.cert_iso')}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 size={14} className="text-cyan-400" /> {t('stats.cert_rohs')}
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 size={14} className="text-cyan-400" /> {t('stats.cert_qa')}
            </span>
          </div>
        </div>
      </div>
    ),
    products: (
      <ProductMatrixCenter
        key="product-matrix-center"
        products={products}
      />
    ),
    applications: (
      <IndustrySolutions key="solutions-showcase" applications={applications} />
    ),
    technology: <Technology key="tech-section" settings={settings} enabled={theme.enable3D !== false} />,
    process: (
      <section
        className="min-h-full w-full flex flex-col justify-center py-16 lg:py-20 bg-[#f5f6fb] text-slate-900 relative overflow-hidden select-none"
        id="process"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(880px_420px_at_10%_-8%,rgba(99,102,241,0.16),transparent_62%),radial-gradient(760px_380px_at_92%_2%,rgba(56,189,248,0.18),transparent_64%)]"
        />

        <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold tracking-widest text-xs mb-3 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-sm uppercase">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>{t('proc.tag', '04 / R&D & QUALIFICATION PROCESS')}</span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-3xl text-slate-900">
                {locale === 'zh'
                  ? settings.processHeading || t('proc.heading', '从需求对接，到量产验证的工程闭环')
                  : t('proc.heading', 'From Requirement Analysis to Mass Production')}
              </h2>
              <Link
                className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-2 transition-colors whitespace-nowrap group text-sm"
                href="/about"
              >
                <span>{t('proc.link', '了解 Fundamental 工程与交付能力')}</span>
                <span className="transform group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {processCards.map((item) => (
              <div
                key={item.step}
                className="group flex h-full flex-col rounded-[26px] p-6 lg:p-7 ring-1 ring-slate-900/5 shadow-[0_22px_44px_-28px_rgba(15,23,42,0.45)] transition-transform duration-300 hover:-translate-y-1"
                style={{ background: item.gradient }}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[11px] font-black text-slate-900 shadow-sm ring-1 ring-slate-900/5">
                    {item.step}
                  </span>
                  <span className="text-[12px] font-semibold tracking-wide text-slate-600">{item.kicker}</span>
                  <span className="ml-auto rounded-full bg-slate-900/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-[25px] lg:text-[27px] font-bold leading-snug tracking-tight text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{item.desc}</p>
                <div className="mt-5 flex-grow rounded-2xl bg-white/80 p-3.5 ring-1 ring-slate-900/5 shadow-[0_12px_26px_-22px_rgba(15,23,42,0.6)]">
                  {item.mock}
                </div>
                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-slate-900 transition-colors hover:text-indigo-600"
                >
                  <span>{item.cta}</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),
    news: (
      <section className="w-full bg-white py-16 lg:py-24 text-slate-900" id="news">
        <div className="container max-w-7xl mx-auto px-4 w-full">
          <div className="mb-10 lg:mb-12">
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
              {t('news.tag')}
            </p>
            <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] max-w-3xl text-[#0b1b33]">
                {locale === 'zh'
                  ? settings.insightsHeading || t('news.heading', '前沿存储技术与行业最新资讯')
                  : t('news.heading', 'Cutting-Edge Memory Technologies & Industry Trends')}
              </h2>
              <Link
                className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-[#0b1b33] transition-colors hover:text-[#0057b8]"
                href="/blog"
              >
                <span>{t('news.link', '查看全部技术文章')}</span>
                <ArrowUpRight size={16} className="transform transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {news.slice(0, 6).map((n) => {
              const cover = n.image && typeof n.image === 'object' ? n.image : null
              return (
                <Link href={'/blog/' + n.slug} key={n.id} className="group flex h-full flex-col">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-slate-100">
                    {cover?.url ? (
                      <Image
                        src={cover.url}
                        alt={cover.alt || n.title}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 420px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                        Fundamental
                      </div>
                    )}
                  </div>
                  <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {n.category
                        ? t(NEWS_CATEGORY_KEYS[n.category] || '', n.category)
                        : t('news.tech_insight', '技术洞察')}
                    </span>
                    <span className="font-mono">
                      {n.publishedAt
                        ? new Date(n.publishedAt).toLocaleDateString(
                            locale === 'zh' ? 'zh-CN' : locale === 'vi' ? 'vi-VN' : 'en-US'
                          )
                        : t('news.latest', '最新发布')}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl sm:text-[22px] font-bold leading-snug tracking-tight text-[#0b1b33] transition-colors group-hover:text-[#0057b8] line-clamp-2">
                    {n.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-500 line-clamp-2">
                    {n.summary}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="border-t border-slate-200" />
                  </div>
                </Link>
              )
            })}
            {!news.length && (
              <div className="col-span-full py-12 text-center text-slate-500">{t('news.empty', '技术内容整理中。')}</div>
            )}
          </div>
        </div>
      </section>
    ),
    faq: <FaqSection key="faq-section" />,
    globalPresence: <GlobalPresence key="global-presence" />,
    cta: (
      <section className="relative z-10 w-full border-b border-white/[0.08] bg-gradient-to-br from-[#0A1F44] via-[#0A1F44] to-[#061A3D] text-white">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl py-16 lg:py-20">
          <div className="relative w-full flex flex-col md:flex-row md:items-center justify-between gap-6 lg:gap-10">
            <div className="flex-1 max-w-3xl text-left">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-400/70 mb-4 block">
                {t('home.cta_eyebrow')}
              </span>
              <h2 className="text-3xl sm:text-[38px] lg:text-4xl font-semibold tracking-tight leading-tight text-white">
                {t('home.cta_title')}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-400 max-w-2xl">
                {t('home.cta_desc')}
              </p>
            </div>
            <Link
              href="/inquiry"
              className="group inline-flex h-14 shrink-0 items-center justify-between gap-10 rounded-md bg-[#0066FF] hover:bg-[#0052CC] px-7 text-base font-semibold text-white transition-colors whitespace-nowrap"
            >
              <span>{t('home.cta_btn')}</span>
              <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const render = (b?: PageBlock) => {
    if (!b) return null

    if (b.blockType === 'featureGrid') {
      const fb = b as any
      const features = fb.features && Array.isArray(fb.features) && fb.features.length > 0 ? fb.features : [
        { icon: 'Cpu', badge: '宽温等级', title: '-40°C~+105°C 车规宽温型号', description: '按型号标注工作温度区间，抗震与浪涌等应力项可在参数表逐项核对。' },
        { icon: 'ShieldCheck', badge: '断电保护', title: '自研固件与硬件级 PLP 算法', description: '瞬时掉电保护机制，确保关键寄存器与用户数据零丢失。' },
        { icon: 'Zap', badge: '极速吞吐', title: 'UFS 3.1 顺序读取 2100MB/s', description: '高带宽低时延，专为边缘 AI 推理与智能座舱多屏并发优化。' },
        { icon: 'Award', badge: '长期供货', title: '10~15年长生命周期原厂支持', description: '锁定 BOM 管理与晶圆战略储备，消除产品中途改型风险。' }
      ]
      return (
        <div key={b.id || 'features'} className="min-h-full w-full flex flex-col justify-center items-center py-16 bg-[#040C1A] text-white relative overflow-hidden">
          <div className="container max-w-7xl mx-auto px-6 relative z-10 w-full">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="inline-block px-3 py-1 rounded-full bg-[#f37021]/15 text-[#f37021] text-xs font-bold tracking-widest uppercase mb-3 border border-[#f37021]/30" data-builder-field="subtitle">
                {b.subtitle || 'FEATURE MATRIX · 核心能力'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4" data-builder-field="title">
                {b.title || '专为关键任务型嵌入式设备打造'}
              </h2>
              <p className="text-sm text-gray-400 max-w-2xl mx-auto leading-relaxed" data-builder-field="text">
                {b.text || '从芯片物理层封装到自研固件容错架构，多重技术突破为严苛工业及车规工况保驾护航。'}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feat: any, idx: number) => (
                <div key={idx} className="p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#f37021]/50 transition-all hover:bg-white/[0.06] flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="p-2.5 rounded-lg bg-[#f37021]/10 text-[#f37021] group-hover:scale-110 transition-transform">
                        <CheckCircle2 size={20} />
                      </span>
                      {feat.badge && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/10 text-white/80">
                          {feat.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#f37021] transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    if (b.blockType === 'productGrid') {
      const pb = b as any
      const rows=selectBuilderRows({products,applications,news},pb)
      const collection=pb.dataSourceCollection||'products'
      const collectionLabel=collection==='applications'?pick('行业方案','Applications','Giải pháp'):collection==='posts'?pick('技术文章','Insights','Bài viết'):pick('产品','Products','Sản phẩm')
      const collectionHref=collection==='applications'?'/applications':collection==='posts'?'/blog':'/products'

      return (
        <div key={b.id || 'product-grid'} className="min-h-full w-full flex flex-col justify-center items-center py-16 bg-[#060D1A] text-white relative">
          <div className="container max-w-7xl mx-auto px-6 relative z-10 w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <span className="text-xs font-bold text-[#f37021] tracking-widest uppercase mb-2 block" data-builder-field="subtitle">
                  {collectionLabel} · DYNAMIC DATA
                </span>
                <h2 className="text-3xl font-extrabold text-white" data-builder-field="title">
                  {b.title || collectionLabel}
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-2" data-builder-field="text">
                  {b.text || pick(`当前展示 ${rows.length} 条${collectionLabel}数据。`,`Showing ${rows.length} ${collectionLabel.toLowerCase()} from the selected source.`,`Đang hiển thị ${rows.length} mục ${collectionLabel.toLowerCase()} từ nguồn đã chọn.`)}
                </p>
              </div>
              <Link href={collectionHref} data-builder-field="dataSourceCategory" className="inline-flex items-center gap-2 text-sm text-[#f37021] hover:underline">
                <span>{pick(`查看全部${collectionLabel}`,`View all ${collectionLabel.toLowerCase()}`,`Xem tất cả ${collectionLabel.toLowerCase()}`)}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            {rows.length===0?<div className="rounded-xl border border-dashed border-white/15 px-6 py-14 text-center">
              <p className="text-sm text-gray-300">{pick('所选数据源暂无已发布内容，请调整分类或数据源。','No published content matches this source. Choose another category or source.','Nguồn đã chọn chưa có nội dung đã xuất bản. Hãy chọn nguồn hoặc danh mục khác.')}</p>
              <Link href={collectionHref} className="mt-4 inline-flex min-h-11 items-center text-sm text-[#f37021] hover:underline">{pick(`浏览${collectionLabel}`,`Browse ${collectionLabel.toLowerCase()}`,`Xem ${collectionLabel.toLowerCase()}`)}</Link>
            </div>:<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rows.map((row) => (
                <Link
                  key={`${row.href}-${row.id}`}
                  href={row.href}
                  data-builder-field="dataSourceCollection"
                  className="p-6 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#f37021] transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-white/50 mb-3">
                      <span className="font-mono uppercase tracking-wider">{row.category}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white group-hover:text-[#f37021] transition-colors mb-2">
                      {row.title}
                    </h3>
                    {row.text&&<p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4">
                      {row.text}
                    </p>}
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
                    <span>{pick('查看详情','View details','Xem chi tiết')}</span>
                    <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>}
          </div>
        </div>
      )
    }

    if (b.blockType === 'marquee') {
      const mb = b as any
      const text = mb.marqueeText || '-40°C~+105°C 宽温等级 · JEDEC eMMC 5.1 / UFS 2.2 接口 · 按型号提供已确认参数 · 支持长期供货与料号锁定询价'
      return (
        <div key={b.id || 'marquee'} data-builder-field="marqueeText" className="w-full py-6 bg-black border-y border-neutral-900 text-white overflow-hidden relative select-none">
          <div className="flex items-center gap-12 whitespace-nowrap animate-marquee">
            <span className="text-sm font-semibold tracking-wider text-white/80">{text}</span>
            <span className="text-[#f37021] text-xs">◆</span>
            <span className="text-sm font-semibold tracking-wider text-white/80">{text}</span>
          </div>
        </div>
      )
    }

    if (b.blockType === 'leadForm') {
      const lb = b as any
      return (
        <div key={b.id || 'lead-form'} className="min-h-full w-full flex flex-col justify-center items-center py-16 bg-gradient-to-br from-[#060D1A] to-[#0A1A33] text-white relative">
          <div className="container max-w-4xl mx-auto px-6 relative z-10 w-full">
            <div className="text-center mb-8">
              <span className="text-xs font-bold text-[#f37021] tracking-widest uppercase mb-2 block" data-builder-field="subtitle">
                B2B INQUIRY & SAMPLE REQUEST
              </span>
              <h2 className="text-3xl font-extrabold text-white mb-2" data-builder-field="title">
                {b.title || '获取产品选型支持与样品评估'}
              </h2>
              <p className="text-sm text-gray-400" data-builder-field="text">
                {b.text || lb.formGoal || '填写您的项目需求，我们按应用平台与项目进度协调规格评估、样品与供货方案。'}
              </p>
            </div>
            <div className="p-8 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md" data-builder-field="formGoal">
              <form
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                onSubmit={async (e) => {
                  e.preventDefault()
                  const form = e.currentTarget
                  const data = builderLeadPayload(new FormData(form),lb)
                  try {
                    const res = await fetch('/api/lead', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ...data,
                        submissionId: crypto.randomUUID(),
                        utmSource: 'builder_lead_form'
                      })
                    })
                    if (res.ok) {
                      alert('需求已成功提交，工程师将尽快与您对接！')
                      form.reset()
                    } else {
                      const err = await res.json()
                      alert(err.error || '提交失败，请稍后重试')
                    }
                  } catch (err: any) {
                    alert('网络连接错误：' + err.message)
                  }
                }}
              >
                {lb.showCompany!==false&&<div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">{pick('公司名称 *','Company *','Công ty *')}</label>
                  <input required minLength={2} maxLength={120} name="companyName" placeholder={pick('例如：某某科技有限公司','e.g. Acme Robotics','Ví dụ: Công ty Robot')} className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>}
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">联系人姓名 *</label>
                  <input required name="contactName" placeholder="您的姓名" className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">企业电子邮箱 *</label>
                  <input required type="email" name="email" placeholder="name@company.com" className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">联系电话 / 微信</label>
                  <input name="phone" placeholder="选填，方便技术专员即时联络" className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>
                {lb.showApplication!==false&&<div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">{pick('应用领域 *','Application *','Lĩnh vực *')}</label>
                  <select required name="application" className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none">
                    <option value="automotive">{pick('汽车电子','Automotive','Ô tô')}</option>
                    <option value="industrial">{pick('工业控制','Industrial','Công nghiệp')}</option>
                    <option value="security">{pick('安防监控','Security','An ninh')}</option>
                    <option value="medical">{pick('医疗设备','Medical','Y tế')}</option>
                    <option value="consumer">{pick('消费电子','Consumer','Tiêu dùng')}</option>
                  </select>
                </div>}
                {lb.showEstimatedVolume!==false&&<div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">{pick('预计采购规模','Estimated volume','Sản lượng dự kiến')}</label>
                  <input name="estimatedVolume" maxLength={80} placeholder={pick('选填，如 10,000 件/年','Optional, e.g. 10,000 units/year','Không bắt buộc, ví dụ 10.000/năm')} className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">{pick('项目需求 *','Requirements *','Yêu cầu *')}</label>
                  <textarea required minLength={10} maxLength={5000} name="requirement" rows={3} placeholder={pick('请描述目标主控、存储容量、接口与工作温度等需求（至少 10 个字）。','Describe the host platform, capacity, interface and operating temperature (at least 10 characters).','Mô tả nền tảng, dung lượng, giao tiếp và nhiệt độ (ít nhất 10 ký tự).')} className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/20 text-white text-sm focus:border-[#f37021] focus:outline-none" />
                </div>
                <label className="md:col-span-2 flex items-start gap-2 text-xs leading-5 text-gray-300">
                  <input required type="checkbox" name="consent" className="mt-1 accent-[#f37021]"/>
                  <span>{pick('我同意所提交信息用于处理本次询盘，详见','I agree that this information may be used to process this inquiry. See the ','Tôi đồng ý sử dụng thông tin này để xử lý yêu cầu. Xem ')}<Link href="/privacy" target="_blank" rel="noreferrer" className="text-[#f37021] underline">{pick('隐私政策','Privacy Policy','Chính sách bảo mật')}</Link>。</span>
                </label>
                <div className="md:col-span-2 pt-2">
                  <button type="submit" className="w-full py-3 rounded-lg bg-[#f37021] hover:bg-[#d65f1a] text-white font-bold text-sm transition-all shadow-lg shadow-orange-500/20">
                    立即提交评估需求
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )
    }

    if (b.blockType === 'hero') {
      const bSettings = blockSettings(settings, b)
      return (
        <Hero
          key={b.id || 'hero'}
          settings={bSettings}
          brand={locale === 'zh' ? bSettings.brandName || 'Fundamental' : 'Fundamental'}
          videoURL={bSettings.heroVideoURL}
          poster={bSettings.heroPoster}
        />
      )
    }

    if (b.blockType === 'technology') {
      const bSettings = blockSettings(settings, b)
      return (
        <Technology
          key={b.id || 'tech-section'}
          settings={bSettings}
          enabled={theme.enable3D !== false}
        />
      )
    }

    if (b.blockType === 'image') {
      const ib = b as any
      const imgSrc = ib.imageUrl || (typeof ib.image === 'string' ? ib.image : (typeof ib.image === 'object' && ib.image?.url ? ib.image.url : ''))
      const fitMode = ib.imageFit || 'cover'
      return (
        <div key={b.id || 'image-block'} className="w-full min-h-full flex flex-col justify-center items-center py-12 lg:py-16 bg-[#040C1A] text-white relative overflow-hidden">
          <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full flex flex-col items-center">
            {(b.title || b.subtitle) && (
              <div className="text-center max-w-3xl mx-auto mb-8">
                {b.subtitle && (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#f37021]/15 text-[#f37021] text-xs font-bold tracking-widest uppercase mb-2 border border-[#f37021]/30" data-builder-field="subtitle">
                    {b.subtitle}
                  </span>
                )}
                {b.title && (
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight" data-builder-field="title">
                    {b.title}
                  </h2>
                )}
                {b.text && (
                  <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-2xl mx-auto leading-relaxed" data-builder-field="text">
                    {b.text}
                  </p>
                )}
              </div>
            )}

            {/* 图片展示容器，自适应当前区域尺寸 */}
            <div
              data-builder-field="image"
              className="relative w-full max-w-6xl rounded-2xl overflow-hidden border border-white/10 bg-black/50 shadow-2xl transition-all"
              style={{
                aspectRatio: '16 / 9',
                maxHeight: '680px'
              }}
            >
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={b.title || '半导体图片素材'}
                  className="w-full h-full transition-transform duration-700"
                  style={{
                    objectFit: fitMode === 'auto' ? 'scale-down' : fitMode,
                    objectPosition: 'center'
                  }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-white/20 rounded-2xl bg-white/[0.02]">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3 text-gray-400">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  </div>
                  <h4 className="text-base font-semibold text-white/80 mb-1">当前区域暂未添加图片</h4>
                  <p className="text-xs text-gray-400 max-w-md">推荐使用 1920 × 1080 px 高清半导体实拍或晶圆光影图，在右侧属性面板点击“选用图片”即可一键导入。</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )
    }

    if (b.blockType === 'imageText') {
      const itb = b as any
      const imgSrc = itb.imageUrl || (typeof itb.image === 'string' ? itb.image : (typeof itb.image === 'object' && itb.image?.url ? itb.image.url : ''))
      const fitMode = itb.imageFit || 'cover'
      const isImageRight = itb.imageSide === 'right'

      return (
        <div key={b.id || 'image-text-block'} className="w-full min-h-full flex flex-col justify-center items-center py-12 lg:py-16 bg-[#060D1A] text-white relative">
          <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full">
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${isImageRight ? 'lg:flex-row-reverse' : ''}`}>
              {/* 图片区域 */}
              <div className={`lg:col-span-6 ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}>
                <div
                  data-builder-field="image"
                  className="relative w-full rounded-2xl overflow-hidden border border-white/10 bg-black/40 shadow-2xl"
                  style={{
                    aspectRatio: '4 / 3',
                    minHeight: '280px',
                    maxHeight: '480px'
                  }}
                >
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={b.title || '半导体图文并排素材'}
                      className="w-full h-full"
                      style={{
                        objectFit: fitMode === 'auto' ? 'scale-down' : fitMode,
                        objectPosition: 'center'
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-white/20 rounded-2xl bg-white/[0.02]">
                      <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                      <h4 className="text-sm font-semibold text-white/80">点击添加图文配图</h4>
                      <p className="text-xs text-gray-400 mt-1">推荐尺寸 1200 × 900 px (4:3)</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 文案区域 */}
              <div className={`lg:col-span-6 flex flex-col justify-center ${isImageRight ? 'lg:order-1' : 'lg:order-2'}`}>
                {b.subtitle && (
                  <span className="inline-block text-xs font-bold text-[#f37021] tracking-widest uppercase mb-2" data-builder-field="subtitle">
                    {b.subtitle}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-4" data-builder-field="title">
                  {b.title || '工业级严苛工况与软硬件一体化交付'}
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6" data-builder-field="text">
                  {b.text || '依托深厚的存储算法底层积累，为车载中控、轨道交通、电力监测等关键任务型设备提供超长擦写周期与断电防护技术支持。'}
                </p>
                {b.buttonLabel && (
                  <div>
                    <Link
                      href={b.buttonURL || '/inquiry'}
                      data-builder-field="buttonLabel"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-bold tracking-wide shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                    >
                      <span>{b.buttonLabel}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (b.blockType === 'products') {
      return (
        <ProductMatrixCenter
          key={b.id || 'products'}
          products={products}
        />
      )
    }

    return sections[b.blockType as keyof typeof sections] || null
  }

  const hasBuilderLayout = Boolean(builder && builder.enabled && builder.layout && builder.layout.length > 0)

  const defaultPanels: StagePanel[] = [
    {
      id: 'hero',
      title: t('panel.hero'),
      component: sections.hero
    },
    {
      id: 'stats',
      title: t('panel.stats'),
      component: sections.stats
    },
    {
      id: 'products',
      title: t('panel.products'),
      component: sections.products
    },
    {
      id: 'solutions',
      title: t('panel.solutions'),
      component: sections.applications
    },
    {
      id: 'technology',
      title: t('panel.technology'),
      component: sections.technology
    },
    {
      id: 'process',
      title: t('panel.process'),
      component: sections.process
    },
    {
      id: 'news',
      title: t('panel.news'),
      component: sections.news
    },
    {
      id: 'faq',
      title: t('panel.faq'),
      component: sections.faq
    },
    {
      id: 'cta',
      title: t('panel.cta'),
      component: sections.cta
    }
  ]

  const builderPanels: StagePanel[] = hasBuilderLayout && builder?.layout
    ? builder.layout
        .filter((b) => b.enabled !== false)
        .map((b, i) => ({
          id: b.anchor || b.blockType || `block-${i}`,
          title: b.blockName || b.title || `版块 ${i + 1}`,
          component: render(b)
        }))
    : defaultPanels

  // Ensure FAQ panel is always present in dark-tech full experience
  const hasFaq = builderPanels.some((p) => p.id === 'faq')
  const customPanels: StagePanel[] = hasFaq
    ? builderPanels
    : (() => {
        const ctaIdx = builderPanels.findIndex((p) => p.id === 'cta')
        const faqPanel: StagePanel = {
          id: 'faq',
          title: t('panel.faq'),
          component: sections.faq
        }
        if (ctaIdx !== -1) {
          const copy = [...builderPanels]
          copy.splice(ctaIdx, 0, faqPanel)
          return copy
        }
        return [...builderPanels, faqPanel]
      })()

  return (
    <div className="ts-home-theme relative bg-[#020617]">
      <DataNetworkCanvas />
      <Stage panels={customPanels} />
    </div>
  )
}
