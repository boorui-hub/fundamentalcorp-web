'use client'

import Link from 'next/link'
import {Globe2,ArrowRight,ShieldCheck,Network,Clock,MapPin} from 'lucide-react'
import {useI18n} from './i18n'

export default function GlobalPresence() {
  const {t, locale} = useI18n()
  const hubs = locale === 'zh'
    ? [
        { name: '中国 · 深圳', role: '总部与亚太调度中心' },
        { name: '中国 · 上海', role: '车载存储芯片研发中心' },
        { name: '韩国 · 首尔', role: '海外技术与晶圆协同' },
        { name: '德国 · 慕尼黑', role: '欧洲汽车电子支持中心' },
        { name: '美国 · 圣何塞', role: '北美工业物联分支' },
        { name: '越南 · 河内', role: '东南亚制造交付节点' },
      ]
    : locale === 'vi'
      ? [
          { name: 'Thâm Quyến · TQ', role: 'Trụ sở & Trung tâm điều phối APAC' },
          { name: 'Thượng Hải · TQ', role: 'Trung tâm R&D bộ nhớ ô tô' },
          { name: 'Seoul · Hàn Quốc', role: 'Phối hợp kỹ thuật & wafer' },
          { name: 'Munich · Đức', role: 'Hỗ trợ điện tử ô tô châu Âu' },
          { name: 'San Jose · Hoa Kỳ', role: 'Chi nhánh Industrial IoT Bắc Mỹ' },
          { name: 'Hà Nội · VN', role: 'Nút sản xuất & giao hàng Đông Nam Á' },
        ]
      : [
          { name: 'Shenzhen · CN', role: 'HQ & APAC Coordination' },
          { name: 'Shanghai · CN', role: 'Automotive Memory R&D' },
          { name: 'Seoul · KR', role: 'Overseas Tech & Wafer Synergy' },
          { name: 'Munich · DE', role: 'Europe Automotive Support' },
          { name: 'San Jose · US', role: 'North America Industrial IoT' },
          { name: 'Hanoi · VN', role: 'SE Asia Manufacturing Node' },
        ]
  return (
    <section className="py-20 lg:py-28 bg-gradient-to-b from-[#07182D] via-[#051324] to-[#040D1A] text-white relative overflow-hidden border-t border-white/10" id="global-network">
      {/* 顶部环境微光 */}
      <div className="absolute top-0 left-1/3 w-[500px] h-[300px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#E60012]/10 rounded-full blur-[160px] pointer-events-none" aria-hidden="true" />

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
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E60012] uppercase tracking-widest mb-3">
              <span className="h-2 w-2 rounded-full bg-[#E60012]" />
              <span>{t('gp.tag', '06 / 全球化交付与生态网络')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t('gp.title', '立足中国研发 · 赋能全球智能生态')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/65 max-w-md leading-relaxed">
            {t('gp.subtitle', '以北京、深圳为核心枢纽，协同东京、慕尼黑、硅谷与新加坡全球技术中心，构建 7×24h 跨时区高可靠供应链与现场支持。')}
          </p>
        </div>

        {/* 核心双栏：左侧全球指标与服务体系，右侧 3D 旋转地球 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* 左侧 6 列：全球能力指标 */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-5 rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-[#E60012]/40 transition-all">
                <div className="text-2xl sm:text-3xl font-black text-white font-mono mb-1">
                  20<span className="text-[#E60012]">+</span>
                </div>
                <div className="text-xs font-bold text-white/90 mb-1">{t('gp.centers_title', '全球交付与技术中心')}</div>
                <div className="text-[11px] text-white/50">{t('gp.centers_desc', '覆盖主要汽车与物联网制造基地')}</div>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-[#E60012]/40 transition-all">
                <div className="text-2xl sm:text-3xl font-black text-white font-mono mb-1">
                  100<span className="text-[#E60012]">+</span>
                </div>
                <div className="text-xs font-bold text-white/90 mb-1">{t('gp.oem_title', '全球知名 OEM 与 Tier-1')}</div>
                <div className="text-[11px] text-white/50">{t('gp.oem_desc', '历经多款旗舰量产车型苛刻验收')}</div>
              </div>
            </div>

            {/* 优势特色列表 */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <Network size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f1_title', '跨国端到端数据与供应链协同')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f1_desc', '支持全球多工厂就近交付、战略备库与自动化测试烧录闭环支持。')}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-red-500/10 text-[#E60012] flex items-center justify-center">
                  <Clock size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f2_title', '7×24h 驻场与线上工程师响应')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f2_desc', '专家团队提供芯片选型、固件适配、失效分析与异常掉电联合仿真。')}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{t('gp.f3_title', 'IATF 16949 / AEC-Q100 严苛车规规范')}</h4>
                  <p className="text-xs text-white/60 mt-0.5">{t('gp.f3_desc', '全流程遵循严苛汽车电子质量与合规管理体系，守护行车与控制安全。')}</p>
                </div>
              </div>
            </div>

            {/* 合作行动入口 */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/inquiry"
                className="rounded-full bg-[#E60012] hover:bg-[#CC0010] text-white px-7 py-3 text-xs sm:text-sm font-semibold shadow-xl shadow-red-500/25 flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <span>{t('gp.btn_engineer', '对接全球业务工程师')}</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white px-6 py-3 text-xs sm:text-sm font-medium backdrop-blur-md transition-all"
              >
                <span>{t('gp.btn_branches', '查看全球交付分支')}</span>
              </Link>
            </div>
          </div>

          {/* 右侧 6 列：全球网络矩阵视觉区 */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-[500px] rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div className="flex items-center gap-2.5 text-sky-400">
                  <Globe2 size={22} />
                  <span className="font-mono text-xs tracking-wider text-white/90">GLOBAL DELIVERY HUBS</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">ONLINE</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {hubs.map((hub) => (
                  <div key={hub.name} className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-0.5">
                      <MapPin size={12} className="text-[#E60012]" />
                      <span>{hub.name}</span>
                    </div>
                    <div className="text-[10px] text-white/50">{hub.role}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/40 pt-4 border-t border-white/10">
                <span>ISO 9001 / IATF 16949 CERTIFIED</span>
                <span>7×24H GLOBAL SUPPORT</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
