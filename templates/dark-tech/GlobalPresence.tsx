'use client'

import Link from 'next/link'
import {Globe2,ArrowRight,ShieldCheck,Network,Clock,MapPin} from 'lucide-react'
import {useI18n} from './i18n'

export default function GlobalPresence() {
  const {t, locale} = useI18n()
  const hubs = locale === 'zh'
    ? [
        { name: '中国香港', role: '业务平台 · 渠道与合作仓储' },
        { name: '中国 · 深圳', role: '供应链 · 现货采购与国内配送' },
      ]
    : locale === 'vi'
      ? [
          { name: 'Hồng Kông · TQ', role: 'Nền tảng kinh doanh · kênh & kho hợp tác' },
          { name: 'Thâm Quyến · TQ', role: 'Chuỗi cung ứng · mua hàng & giao nội địa' },
        ]
      : [
          { name: 'Hong Kong · CN', role: 'Business platform · channels & partner warehousing' },
          { name: 'Shenzhen · CN', role: 'Supply chain · spot purchasing & domestic delivery' },
        ]
  return (
    <section className="py-20 lg:py-28 bg-gradient-to-b from-[#07182D] via-[#051324] to-[#040D1A] text-white relative overflow-hidden border-t border-white/10" id="global-network">
      {/* 顶部环境微光 */}
      <div className="absolute top-0 left-1/3 w-[500px] h-[300px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#0066FF]/10 rounded-full blur-[160px] pointer-events-none" aria-hidden="true" />

      {/* 细微科技网格纹理 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 relative z-10">
        
        {/* 标题 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0066FF] uppercase tracking-widest mb-3">
              <span className="h-2 w-2 rounded-full bg-[#0066FF]" />
              <span>{t('gp.tag', '06 / 深港供应网络')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t('gp.title', '深港两地协同 · 服务中国与亚太')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/65 max-w-md leading-relaxed">
            {t('gp.subtitle', '以香港为业务平台、依托深圳供应链资源：深圳侧负责现货采购、供应商协调与国内配送，香港侧通过渠道与合作仓储整合海外物料。')}
          </p>
        </div>

        {/* 核心双栏：左侧全球指标与服务体系，右侧 3D 旋转地球 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* 左侧 6 列：全球能力指标 */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-5 rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-[#0066FF]/40 transition-all">
                <div className="text-2xl sm:text-3xl font-black text-white font-mono mb-1">
                  2<span className="text-[#0066FF]"> </span>
                </div>
                <div className="text-xs font-bold text-white/90 mb-1">{t('gp.centers_title', '深港两地供应链节点')}</div>
                <div className="text-[11px] text-white/50">{t('gp.centers_desc', '采购、库存与物流按订单要求安排')}</div>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-[#0066FF]/40 transition-all">
                <div className="text-2xl sm:text-3xl font-black text-white font-mono mb-1">
                  8<span className="text-[#0066FF]"> </span>
                </div>
                <div className="text-xs font-bold text-white/90 mb-1">{t('gp.oem_title', '覆盖应用领域')}</div>
                <div className="text-[11px] text-white/50">{t('gp.oem_desc', '从消费电子到工业设备')}</div>
              </div>
            </div>

            {/* 优势特色列表 */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <Network size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f1_title', '两地的采购与仓配协同')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f1_desc', '深圳侧现货采购与国内配送，香港侧渠道与合作仓储整合海外物料，按采购数量与交付地点灵活安排。')}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-blue-500/10 text-[#0066FF] flex items-center justify-center">
                  <Clock size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f2_title', '全流程 FAE 技术支持')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f2_desc', '选型建议、规格与样品协调、Pin-to-Pin 替代评估，并协调品牌方技术资源参与验证。')}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f3_title', '三级质检与批次追溯')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f3_desc', '物料来源管理、来料检查、必要时的第三方检测，并配合客户做批次与交付记录。')}</p>
                </div>
              </div>
            </div>

            {/* 合作行动入口 */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/inquiry"
                className="rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white px-7 py-3 text-xs sm:text-sm font-semibold shadow-xl shadow-blue-500/25 flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <span>{t('gp.btn_engineer', '对接业务工程师')}</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white px-6 py-3 text-xs sm:text-sm font-medium backdrop-blur-md transition-all"
              >
                <span>{t('gp.btn_branches', '查看供应网络')}</span>
              </Link>
            </div>
          </div>

          {/* 右侧 6 列：全球网络矩阵视觉区 */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-[500px] rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div className="flex items-center gap-2.5 text-sky-400">
                  <Globe2 size={22} />
                  <span className="font-mono text-xs tracking-wider text-white/90">SUPPLY NODES</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">ONLINE</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {hubs.map((hub) => (
                  <div key={hub.name} className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-0.5">
                      <MapPin size={12} className="text-[#0066FF]" />
                      <span>{hub.name}</span>
                    </div>
                    <div className="text-[10px] text-white/50">{hub.role}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/40 pt-4 border-t border-white/10">
                <span>SHENZHEN · HONG KONG</span>
                <span>DUAL-LOCATION SUPPLY</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
