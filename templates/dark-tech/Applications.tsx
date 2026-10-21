'use client'

import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {applicationImage} from '@/lib/application-content'
import {useI18n} from './i18n'

function getScenarioDetails(slug: string, locale: string) {
  if (locale === 'zh') return null
  const mapping: Record<string, { en: { title: string; desc: string; eyebrow: string }; vi: { title: string; desc: string; eyebrow: string } }> = {
    'smart-car': {
      en: { title: 'Smart Cockpit & In-Vehicle Infotainment', desc: 'AEC-Q100 Grade 2 certified UFS & eMMC storage engineered for instrument clusters and infotainment systems.', eyebrow: 'AUTOMOTIVE' },
      vi: { title: 'Buồng lái thông minh & Hệ thống giải trí', desc: 'Bộ nhớ UFS và eMMC đạt chuẩn AEC-Q100 Grade 2 cho cụm đồng hồ kỹ thuật số và hệ thống giải trí.', eyebrow: 'CHUẨN Ô TÔ' }
    },
    'industrial-pc': {
      en: { title: 'Industrial PC & Automation', desc: 'Ruggedized storage with hardware PLP and wide operating temperatures (-40°C to +105°C) for 24/7 mission-critical operations.', eyebrow: 'INDUSTRIAL' },
      vi: { title: 'Máy tính công nghiệp & Tự động hóa', desc: 'Bộ nhớ bền bỉ với bảo vệ mất điện phần cứng PLP và nhiệt độ hoạt động rộng (-40°C đến +105°C).', eyebrow: 'CÔNG NGHIỆP' }
    },
    'xr-ar': {
      en: { title: 'XR / AR Spatial Computing', desc: 'Ultra-compact BGA packages delivering high sequential burst throughput with ultra-low standby power.', eyebrow: 'SPATIAL COMPUTING' },
      vi: { title: 'Thiết bị đeo XR / AR & Điện toán không gian', desc: 'Đóng gói BGA siêu nhỏ gọn mang lại tốc độ truy xuất cao với mức tiêu thụ điện chờ cực thấp.', eyebrow: 'ĐIỆN TOÁN KHÔNG GIAN' }
    }
  }
  return mapping[slug] ? (locale === 'vi' ? mapping[slug].vi : mapping[slug].en) : null
}

export default function Applications({docs}:ComponentProps<TemplatePages['Applications']>){
  const {t, locale} = useI18n()
  const lede = t('apps.banner_lede', '覆盖 {count} 个行业方向，从具体设备出发，让接口、容量与可靠性要求相互匹配。').replace('{count}', String(docs.length))

  return (
    <>
      <section className="applications-banner">
        <Image src="/images/industry/applications-banner.png" alt="" fill sizes="100vw" priority/>
        <div className="applications-banner-copy">
          <nav className="applications-crumb" aria-label={t('apps.crumb_aria', '面包屑导航')}>
            <Link href="/">{t('apps.crumb_home', '首页')}</Link>
            <i aria-hidden="true"/>
            <span>{t('apps.crumb_self', '行业应用')}</span>
          </nav>
          <span className="eyebrow">{t('apps.intro_eyebrow', 'APPLICATIONS / 应用领域')}</span>
          <h1>{t('apps.intro_title', '存储，走进每一种现场。')}</h1>
          <p>{lede}</p>
        </div>
      </section>
      <section className="industry-section applications-gallery">
        {docs.map(d=>{
          const localized = getScenarioDetails(d.slug, locale)
          const title = localized?.title || d.title
          const desc = localized?.desc || d.description
          const eyebrow = localized?.eyebrow || d.eyebrow
          const needCount = d.needs?.length ?? 0

          return (
            <Link href={'/applications/'+d.slug} key={d.slug}>
              <div className="application-gallery-image">
                <Image src={applicationImage(d).src} alt={applicationImage(d).alt} fill sizes="(max-width:760px) 90vw, (max-width:1023px) 45vw, 30vw"/>
                {applicationImage(d).illustration && <small>{t('apps.illustration', '应用场景示意')}</small>}
              </div>
              <div className="gallery-caption">
                <div>
                  <span className="eyebrow">{eyebrow}</span>
                  <h2>{title}</h2>
                  <p>{desc}</p>
                  {!!needCount && <small className="gallery-meta">{t('apps.card_needs', '{count} 项选型关注点').replace('{count}', String(needCount))}</small>}
                </div>
                <ArrowUpRight size={25}/>
              </div>
            </Link>
          )
        })}
      </section>
    </>
  )
}
