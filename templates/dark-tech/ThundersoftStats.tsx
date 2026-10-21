'use client'
import {ShieldCheck,Zap,Award,Cpu} from 'lucide-react'
import {useI18n} from './i18n'

export default function ThundersoftStats(){
  const {t} = useI18n()
  const stats=[
    {
      icon:Award,
      val:t('stats.temp_val', '-40°C ~ +105°C'),
      label:t('stats.temp_label', '车规与工业宽温标准'),
      desc:t('stats.temp_desc', '抗振防潮、严苛工况长期运行保障')
    },
    {
      icon:Zap,
      val:t('stats.speed_val', '2100 MB/s'),
      label:t('stats.speed_label', '高速连续读写性能'),
      desc:t('stats.speed_desc', 'UFS 3.1 协议零延迟吞吐与即时启动')
    },
    {
      icon:Cpu,
      val:t('stats.adapt_val', '100+ 款'),
      label:t('stats.adapt_label', '智能设备与方案适配'),
      desc:t('stats.adapt_desc', '覆盖主流芯片平台与定制开发生态')
    },
    {
      icon:ShieldCheck,
      val:t('stats.qa_val', '100% 全检'),
      label:t('stats.qa_label', '零缺陷出厂交付标准'),
      desc:t('stats.qa_desc', '自研固件与端到端数据完整性校验')
    }
  ]

  return (
    <div className="relative z-20 -mt-8 sm:-mt-10 mb-12 sm:mb-16 container max-w-7xl mx-auto px-4" id="stats">
      <div className="rounded-2xl bg-white/90 backdrop-blur-xl border border-gray-200/80 shadow-[0_12px_36px_rgba(7,24,45,0.08)] p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          {stats.map((s,i)=>(
            <div key={s.label} className={`flex items-start gap-4 ${i>0?'sm:pl-6 pt-4 sm:pt-0':''}`}>
              <div className="h-10 w-10 shrink-0 rounded-xl bg-red-500/10 text-[#E60012] flex items-center justify-center">
                <s.icon size={20}/>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-[#07182D] tracking-tight leading-none mb-1.5 font-mono">
                  {s.val}
                </div>
                <div className="text-xs sm:text-[13px] font-bold text-gray-800 mb-1">
                  {s.label}
                </div>
                <div className="text-[11px] text-gray-400 leading-relaxed">
                  {s.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
