'use client'

import type { SiteSetting } from '@/payload-types'
import Image from 'next/image'
import { useI18n } from './i18n'

export default function Technology({ settings }: { enabled?: boolean; settings?: SiteSetting }) {
  const { t, locale } = useI18n()

  const posterUrl =
    typeof settings?.technologyPoster === 'object' && settings.technologyPoster?.url
      ? settings.technologyPoster.url
      : '/images/tech-chip-exploded.png'

  const heading =
    locale === 'zh'
      ? settings?.technologyHeading || t('tech.heading', '可靠，源于每一层芯片架构')
      : t('tech.heading', 'Reliability Built into Every Silicon Layer')

  const layers = [
    {
      num: '01',
      name: t('tech.layer1_name', 'Substrate Packaging'),
      desc: t(
        'tech.layer1_desc',
        'High-density multi-layer substrate routing with controlled impedance for high-speed signal integrity.'
      ),
    },
    {
      num: '02',
      name: t('tech.layer2_name', 'Intelligent Memory Controller'),
      desc: t(
        'tech.layer2_desc',
        'Proprietary multi-core firmware, hardware ECC engines, and millisecond bad block management.'
      ),
    },
    {
      num: '03',
      name: t('tech.layer3_name', '3D NAND Flash Array'),
      desc: t(
        'tech.layer3_desc',
        'Multi-tier precision stacked silicon delivering massive storage density and long-term data retention.'
      ),
    },
    {
      num: '04',
      name: t('tech.layer4_name', 'Industrial Protection Molding'),
      desc: t(
        'tech.layer4_desc',
        'Resistant to high humidity and temperature cycling shock from -40°C to +105°C.'
      ),
    },
  ]

  return (
    <section
      className="technology-section w-full h-full flex flex-col justify-center items-start px-4 bg-[#020617] text-white relative overflow-hidden select-none"
      id="technology"
    >
      <div className="container max-w-7xl mx-auto px-4 relative z-10 w-full">
        <div className="max-w-4xl mb-10 lg:mb-14">
          <span className="inline-block text-cyan-400 font-mono font-bold tracking-[0.18em] text-[11px] sm:text-xs uppercase mb-3">
            {t('tech.eyebrow', '03 / ENGINEERED FROM THE INSIDE OUT')}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
            {heading}
          </h2>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* 左侧：芯片蓝图面板 */}
          <div className="lg:col-span-6">
            <div className="border border-sky-500/20 rounded-xl sm:rounded-2xl overflow-hidden bg-slate-950/40 h-full flex flex-col">
              <div className="relative flex-grow min-h-[320px] sm:min-h-[380px] lg:min-h-[420px] flex items-center justify-center p-6 sm:p-8">
                <Image
                  src={posterUrl}
                  alt={t('tech.blueprint', 'IC CHIP // ARCHITECTURAL BLUEPRINT')}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>

              {/* 底部蓝图数据条 */}
              <div className="w-full px-5 py-4 border-t border-sky-900/40 flex justify-between items-center font-mono text-[10px] sm:text-xs uppercase tracking-[0.16em] bg-slate-950/60">
                <span className="text-cyan-400 font-semibold">
                  {t('tech.blueprint', 'IC CHIP // ARCHITECTURAL BLUEPRINT')}
                </span>
                <span className="text-slate-400">
                  {t('tech.layer_count', '04 FUNCTIONAL LAYERS')}
                </span>
              </div>
            </div>
          </div>

          {/* 右侧：分层列表 */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="divide-y divide-sky-900/40">
              {layers.map((layer) => (
                <div
                  key={layer.num}
                  className="py-6 sm:py-7 flex items-start gap-4 sm:gap-5 group"
                >
                  <span className="flex-shrink-0 text-cyan-400 font-mono font-bold text-sm sm:text-base mt-0.5">
                    {layer.num}
                  </span>
                  <div>
                    <h3 className="text-white group-hover:text-cyan-300 transition-colors font-semibold text-base sm:text-lg mb-1">
                      {layer.name}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{layer.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
