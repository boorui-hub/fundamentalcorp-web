'use client'
import {ShieldCheck,Zap,Award,Cpu} from 'lucide-react'
import {useI18n} from './i18n'

export default function ThundersoftStats(){
  const {t} = useI18n()
  const stats=[
    {
      icon:Award,
      val:t('stats.temp_val', '-40°C ~ +105°C'),
      label:t('stats.temp_label', '工业与车规宽温覆盖'),
      desc:t('stats.temp_desc', '型号页标注的工作温度范围，含 -25°C ~ +85°C 通用级')
    },
    {
      icon:Zap,
      val:t('stats.speed_val', 'HS400 / 200MHz'),
      label:t('stats.speed_label', 'eMMC 5.1 并行总线'),
      desc:t('stats.speed_desc', 'JEDEC JESD84-B51 定义的接口模式与时钟上限')
    },
    {
      icon:Cpu,
      val:t('stats.adapt_val', 'Gear 4 · 2 Lane'),
      label:t('stats.adapt_label', 'UFS 3.1 串行双通道'),
      desc:t('stats.adapt_desc', 'JEDEC JESD220E 全双工接口，支持命令队列')
    },
    {
      icon:ShieldCheck,
      val:t('stats.qa_val', 'x1 / x2 / x4'),
      label:t('stats.qa_label', 'SPI NAND 串行闪存'),
      desc:t('stats.qa_desc', '引脚精简方案，容量与封装见对应型号页')
    }
  ]

  return (
    <div className="relative z-20 -mt-8 sm:-mt-10 mb-12 sm:mb-16 container max-w-7xl mx-auto px-4" id="stats">
      <div className="rounded-2xl bg-white/90 backdrop-blur-xl border border-gray-200/80 shadow-[0_12px_36px_rgba(7,24,45,0.08)] p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          {stats.map((s,i)=>(
            <div key={s.label} className={`flex items-start gap-4 ${i>0?'sm:pl-6 pt-4 sm:pt-0':''}`}>
              <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-500/10 text-[#0066FF] flex items-center justify-center">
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
