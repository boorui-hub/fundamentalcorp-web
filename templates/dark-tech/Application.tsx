'use client'

import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import {notFound} from 'next/navigation'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {applicationImage} from '@/lib/application-content'
import {useI18n} from './i18n'

function getScenarioDetails(slug: string, locale: string) {
  if (locale === 'zh') return null
  const mapping: Record<string, { en: { title: string; desc: string; eyebrow: string; needs: Array<{ title: string; description: string }> }; vi: { title: string; desc: string; eyebrow: string; needs: Array<{ title: string; description: string }> } }> = {
    'smart-car': {
      en: {
        title: 'Smart Cockpit & In-Vehicle Infotainment',
        desc: 'Wide-temperature UFS and eMMC storage for instrument clusters, navigation and infotainment systems, with the operating temperature range stated per ordering code.',
        eyebrow: 'AUTOMOTIVE',
        needs: [
          { title: 'Temperature grades', description: 'Automotive codes are listed with their confirmed operating range, up to -40°C ~ +105°C; qualification documents are provided per model on request.' },
          { title: 'Power-Loss Immunity', description: 'Hardware-level protection preventing data corruption during engine cranks.' },
          { title: 'High Read Throughput', description: 'Up to 2100 MB/s sequential read for instant OS boot-up.' }
        ]
      },
      vi: {
        title: 'Buồng lái thông minh & Giải trí ô tô',
        desc: 'Bộ nhớ UFS và eMMC dải nhiệt rộng cho bảng điều khiển, điều hướng và hệ thống giải trí, dải nhiệt độ ghi rõ theo từng mã hàng.',
        eyebrow: 'CHUẨN Ô TÔ',
        needs: [
          { title: 'Cấp nhiệt độ', description: 'Mã hàng ô tô ghi rõ dải nhiệt hoạt động đã xác nhận, tới -40°C ~ +105°C; tài liệu kiểm định cung cấp theo yêu cầu.' },
          { title: 'Bảo vệ mất điện', description: 'Bảo vệ cấp phần cứng chống hỏng dữ liệu khi khởi động xe.' },
          { title: 'Tốc độ đọc cao', description: 'Tốc độ đọc tuần tự lên đến 2100 MB/s cho khởi động tức thì.' }
        ]
      }
    },
    'industrial-pc': {
      en: {
        title: 'Industrial PC & Automation',
        desc: 'Ruggedized storage with hardware PLP and wide operating temperatures (-40°C to +105°C) for 24/7 mission-critical operations.',
        eyebrow: 'INDUSTRIAL',
        needs: [
          { title: 'Continuous Reliability', description: '3000+ P/E cycles with pSLC mode support for high endurance.' },
          { title: 'Harsh Environment Tolerant', description: 'Anti-sulfuration and vibration-resistant BGA packaging.' },
          { title: 'Predictable Longevity', description: 'Extended supply lifecycle and strict firmware change lock.' }
        ]
      },
      vi: {
        title: 'Máy tính công nghiệp & Tự động hóa',
        desc: 'Bộ nhớ bền bỉ với bảo vệ mất điện phần cứng PLP và nhiệt độ hoạt động rộng (-40°C đến +105°C).',
        eyebrow: 'CÔNG NGHIỆP',
        needs: [
          { title: 'Độ tin cậy liên tục', description: 'Chu kỳ ghi xóa 3000+ P/E với chế độ pSLC cho độ bền cao.' },
          { title: 'Chịu môi trường khắc nghiệt', description: 'Đóng gói BGA chống rung lắc và chống lưu huỳnh hóa.' },
          { title: 'Vòng đời dài hạn', description: 'Hỗ trợ cung ứng lâu dài và khóa phiên bản firmware nghiêm ngặt.' }
        ]
      }
    },
    'xr-ar': {
      en: {
        title: 'XR / AR Spatial Computing',
        desc: 'Ultra-compact BGA packages delivering high sequential burst throughput with ultra-low standby power.',
        eyebrow: 'SPATIAL COMPUTING',
        needs: [
          { title: 'Ultra-compact Form Factor', description: 'Sub-size BGA footprints conserving valuable PCB real estate.' },
          { title: 'Low Power Consumption', description: 'Deep sleep modes extending wearable battery runtime.' },
          { title: 'Burst Read Performance', description: 'Instant asset rendering for low-latency visual immersion.' }
        ]
      },
      vi: {
        title: 'Thiết bị đeo XR / AR & Điện toán không gian',
        desc: 'Đóng gói BGA siêu nhỏ gọn mang lại tốc độ truy xuất cao với mức tiêu thụ điện chờ cực thấp.',
        eyebrow: 'ĐIỆN TOÁN KHÔNG GIAN',
        needs: [
          { title: 'Kích thước siêu nhỏ', description: 'Đóng gói BGA tiết kiệm tối đa diện tích bo mạch.' },
          { title: 'Tiết kiệm năng lượng', description: 'Chế độ ngủ sâu kéo dài thời lượng pin thiết bị đeo.' },
          { title: 'Tốc độ tức thời', description: 'Tải tài nguyên hình ảnh độ trễ thấp cho trải nghiệm chân thực.' }
        ]
      }
    }
  }
  return mapping[slug] ? (locale === 'vi' ? mapping[slug].vi : mapping[slug].en) : null
}

export default function Application({d,slug,products=[]}:ComponentProps<TemplatePages['Application']>){
  const {t, locale} = useI18n()
  if(!d)notFound()
  const media=applicationImage(d,true)
  const localized = getScenarioDetails(slug, locale)
  const title = localized?.title || d.title
  const desc = localized?.desc || d.description
  const headline = localized?.desc || d.headline || d.description
  const eyebrow = localized?.eyebrow || d.eyebrow || 'APPLICATION'
  const needs = localized?.needs || d.needs || [{title: locale === 'zh' ? '系统适配' : 'System Compatibility', description: locale === 'zh' ? '确认接口、容量、负载与运行条件。' : 'Confirm interface, capacity, workload and operating conditions.'}]

  const sampleNote = locale === 'zh' ? '参考配置 · 具体参数以规格书为准' : (locale === 'vi' ? 'Cấu hình tham khảo · thông số cuối căn cứ datasheet' : 'Reference configuration · final parameters per datasheet')
  const sysVerifyNote = locale === 'zh' ? '具体适配需结合系统验证' : (locale === 'vi' ? 'Cần xác minh hệ thống thực tế' : 'Requires system verification')

  return (
    <>
      <section className="application-detail-hero">
        <Image src={media.src} alt={media.alt} fill priority sizes="100vw"/>
        <div className="application-stage-shade"/>
        <div>
          <Link className="detail-back" href="/applications">
            {t('apps.back', '← 应用领域')}
          </Link>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{headline}</p>
          <Link className="industry-button" href={'/inquiry?application='+slug}>
            {t('apps.discuss', '讨论应用需求')} <ArrowUpRight size={18}/>
          </Link>
        </div>
        {media.illustration && <small className="scene-caption">{t('apps.illustration', '应用场景示意')}</small>}
      </section>

      <section className="industry-section">
        <div className="industry-heading">
          <div>
            <span className="eyebrow">DESIGNED AROUND YOUR SYSTEM</span>
            <h2>{t('apps.conditions_title', '选型，从运行条件开始。')}</h2>
          </div>
          <p>{desc}</p>
        </div>
        <div className="application-needs">
          {needs.map(({title:needTitle,description:needDesc},i)=>(
            <div key={needTitle}>
              <span>0{i+1}</span>
              <h3>{needTitle}</h3>
              <p>{needDesc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="industry-section application-related">
        <div className="industry-heading">
          <div>
            <span className="eyebrow">RELATED PRODUCTS</span>
            <h2>{t('apps.related_title', '相关产品与系列')}</h2>
          </div>
          <Link className="text-link" href={'/products?application='+slug}>
            {t('apps.related_filter', '筛选与对比')} <ArrowUpRight size={18}/>
          </Link>
        </div>
        <div className="related-product-list">
          {products.map(p=>(
            <Link key={p.id} href={'/products/'+p.slug}>
              <span>{p.category}</span>
              <div>
                <h3>{p.name}</h3>
                {!![p.interface, p.capacity].filter(Boolean).length && (
                  <p>{[p.interface, p.capacity].filter(Boolean).join(' · ')}</p>
                )}
                <small>{p.isSample ? sampleNote : sysVerifyNote}</small>
              </div>
              <ArrowUpRight/>
            </Link>
          ))}
          {!products.length && (
            <div className="empty-state">
              {locale === 'zh' ? '暂无已关联产品，' : (locale === 'vi' ? 'Chưa có sản phẩm liên kết, ' : 'No related products yet, ')}
              <Link href={'/inquiry?application='+slug}>
                {locale === 'zh' ? '联系工程师确认适配' : (locale === 'vi' ? 'liên hệ kỹ sư để xác nhận' : 'contact an engineer')}
              </Link>{locale === 'zh' ? '。' : '.'}
            </div>
          )}
        </div>
      </section>

      <section className="catalog-help detail-help">
        <div>
          <h2>{t('apps.checklist_title', '为您的项目准备一份选型清单。')}</h2>
          <p>{t('apps.checklist_desc', '主控平台、目标容量、工作温度、读写负载与样品需求。')}</p>
        </div>
        <Link className="industry-button" href={'/inquiry?application='+slug}>
          {t('apps.submit_proj', '提交项目需求')} <ArrowUpRight size={18}/>
        </Link>
      </section>
    </>
  )
}
