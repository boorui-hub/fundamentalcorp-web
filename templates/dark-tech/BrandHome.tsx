'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, FileText, Headphones, Search } from 'lucide-react'
import type { Application, Media, Post, Product, SiteSetting } from '@/payload-types'
import type { TemplatePages } from '../contracts'
import { useI18n } from './i18n'

type Props = ComponentProps<TemplatePages['Home']>
type Locale = 'zh' | 'en' | 'vi'

const COPY = {
  zh: {
    eyebrow: 'EMBEDDED MEMORY · ENGINEERED FOR RELIABILITY',
    title: '让每一台设备，\n都拥有可靠的记忆。',
    intro: '面向工业、汽车与智能终端的嵌入式存储。从芯片选型、平台适配到样品验证，帮助工程团队把设计稳步推向量产。',
    primary: '按需求选型', secondary: '咨询工程师',
    search: '输入料号、容量或接口', searchButton: '查找产品',
    productTag: 'PRODUCT PORTFOLIO', productTitle: '从系统需求出发，找到合适的存储。',
    productIntro: '围绕接口、容量、封装与工作环境组织产品，让选型有据可依。',
    allProducts: '查看全部产品', selection: '进入参数选型',
    families: [
      { name: 'eMMC', category: 'eMMC', text: '成熟稳定的嵌入式系统存储', spec: 'eMMC 5.1 · HS400' },
      { name: 'UFS', category: 'UFS', text: '为高负载与快速启动提供带宽', spec: 'UFS 2.2 / 3.1' },
      { name: 'LPDDR / ePOP', category: 'LPDDR', text: '低功耗内存与高集成封装', spec: 'LPDDR4x / LPDDR5 · ePOP' },
    ],
    solutionTag: 'APPLICATIONS', solutionTitle: '存储的价值，要在真实场景中验证。',
    solutionIntro: '从宽温工业设备到智能座舱，围绕设备任务选择合适的接口、等级与验证方式。',
    explore: '了解场景方案', allSolutions: '查看全部应用',
    supportTag: 'ENGINEERING SUPPORT', supportTitle: '不止提供芯片，也支持下一步设计。',
    supportIntro: '把规格核对、资料获取与工程评估放在同一条路径上。',
    support: [
      { title: '技术资料与规格书', text: '按产品系列查找公开资料，申请所需文件。', href: '/documents', cta: '获取技术资料' },
      { title: '平台适配与选型', text: '结合主控平台、接口和环境缩小候选范围。', href: '/products/selection', cta: '开始参数选型' },
      { title: '工程样品与验证', text: '提交项目需求，与工程团队确认评估路径。', href: '/inquiry?topic=sample', cta: '申请工程样品' },
    ],
    insightTag: 'INSIGHTS', insightTitle: '把工程经验，整理成可用的知识。',
    allInsights: '全部技术文章', read: '阅读文章',
    ctaTag: 'LET’S BUILD WHAT’S NEXT', ctaTitle: '下一款设备，从一次工程对话开始。',
    ctaText: '告诉我们主控平台、容量需求与运行环境，一起梳理合适的存储方案。',
    ctaButton: '提交项目需求',
  },
  en: {
    eyebrow: 'EMBEDDED MEMORY · ENGINEERED FOR RELIABILITY',
    title: 'Reliable memory for\nevery device you build.',
    intro: 'Embedded storage for industrial, automotive and intelligent systems. From part selection and platform fit to sample validation, we help engineering teams move toward production with confidence.',
    primary: 'Find your storage', secondary: 'Talk to an engineer',
    search: 'Part number, capacity or interface', searchButton: 'Search',
    productTag: 'PRODUCT PORTFOLIO', productTitle: 'The right storage starts with your system requirements.',
    productIntro: 'Explore products by interface, capacity, package and operating environment.',
    allProducts: 'View all products', selection: 'Open selection tool',
    families: [
      { name: 'eMMC', category: 'eMMC', text: 'Proven embedded system storage', spec: 'eMMC 5.1 · HS400' },
      { name: 'UFS', category: 'UFS', text: 'Bandwidth for demanding workloads', spec: 'UFS 2.2 / 3.1' },
      { name: 'LPDDR / ePOP', category: 'LPDDR', text: 'Low-power memory and integrated packages', spec: 'LPDDR4x / LPDDR5 · ePOP' },
    ],
    solutionTag: 'APPLICATIONS', solutionTitle: 'Storage proves itself in the real world.',
    solutionIntro: 'From wide-temperature industrial systems to intelligent cockpits, match interface, grade and validation to the task.',
    explore: 'Explore solution', allSolutions: 'All applications',
    supportTag: 'ENGINEERING SUPPORT', supportTitle: 'More than components. Support for your next design step.',
    supportIntro: 'Specification review, documentation and engineering evaluation in one clear path.',
    support: [
      { title: 'Documents & datasheets', text: 'Find public resources and request the documents you need.', href: '/documents', cta: 'Get documentation' },
      { title: 'Platform fit & selection', text: 'Narrow the options around your host platform, interface and environment.', href: '/products/selection', cta: 'Start selection' },
      { title: 'Samples & validation', text: 'Share project requirements and define an evaluation path with our team.', href: '/inquiry?topic=sample', cta: 'Request samples' },
    ],
    insightTag: 'INSIGHTS', insightTitle: 'Engineering knowledge, made practical.',
    allInsights: 'All insights', read: 'Read article',
    ctaTag: 'LET’S BUILD WHAT’S NEXT', ctaTitle: 'Your next device starts with an engineering conversation.',
    ctaText: 'Tell us your host platform, capacity and operating environment. Let’s define the right storage approach together.',
    ctaButton: 'Tell us about your project',
  },
  vi: {
    eyebrow: 'EMBEDDED MEMORY · ENGINEERED FOR RELIABILITY',
    title: 'Bộ nhớ đáng tin cậy\ncho mọi thiết bị.',
    intro: 'Bộ nhớ nhúng cho hệ thống công nghiệp, ô tô và thiết bị thông minh. Từ chọn linh kiện, đánh giá nền tảng đến kiểm định mẫu, chúng tôi đồng hành cùng đội kỹ thuật trên hành trình tiến đến sản xuất.',
    primary: 'Tìm bộ nhớ phù hợp', secondary: 'Trao đổi với kỹ sư',
    search: 'Mã linh kiện, dung lượng hoặc giao tiếp', searchButton: 'Tìm kiếm',
    productTag: 'PRODUCT PORTFOLIO', productTitle: 'Bắt đầu từ yêu cầu hệ thống để chọn đúng bộ nhớ.',
    productIntro: 'Khám phá sản phẩm theo giao tiếp, dung lượng, đóng gói và môi trường hoạt động.',
    allProducts: 'Tất cả sản phẩm', selection: 'Công cụ tuyển chọn',
    families: [
      { name: 'eMMC', category: 'eMMC', text: 'Bộ nhớ hệ thống nhúng đã được kiểm chứng', spec: 'eMMC 5.1 · HS400' },
      { name: 'UFS', category: 'UFS', text: 'Băng thông cho khối lượng công việc cao', spec: 'UFS 2.2 / 3.1' },
      { name: 'LPDDR / ePOP', category: 'LPDDR', text: 'Bộ nhớ tiết kiệm điện và gói tích hợp', spec: 'LPDDR4x / LPDDR5 · ePOP' },
    ],
    solutionTag: 'APPLICATIONS', solutionTitle: 'Giá trị bộ nhớ được kiểm chứng trong thực tế.',
    solutionIntro: 'Từ hệ thống công nghiệp nhiệt độ rộng đến buồng lái thông minh, chọn giao tiếp, cấp độ và cách kiểm định phù hợp.',
    explore: 'Tìm hiểu giải pháp', allSolutions: 'Tất cả ứng dụng',
    supportTag: 'ENGINEERING SUPPORT', supportTitle: 'Không chỉ cung cấp chip, còn hỗ trợ bước thiết kế tiếp theo.',
    supportIntro: 'Rà soát thông số, tài liệu và đánh giá kỹ thuật trong một quy trình rõ ràng.',
    support: [
      { title: 'Tài liệu & Datasheet', text: 'Tra cứu tài liệu công khai và yêu cầu tệp cần thiết.', href: '/documents', cta: 'Nhận tài liệu' },
      { title: 'Nền tảng & tuyển chọn', text: 'Thu hẹp lựa chọn theo nền tảng, giao tiếp và môi trường.', href: '/products/selection', cta: 'Bắt đầu tuyển chọn' },
      { title: 'Mẫu & kiểm định', text: 'Chia sẻ yêu cầu dự án để xác định lộ trình đánh giá.', href: '/inquiry?topic=sample', cta: 'Yêu cầu mẫu' },
    ],
    insightTag: 'INSIGHTS', insightTitle: 'Kiến thức kỹ thuật được hệ thống hóa để ứng dụng.',
    allInsights: 'Tất cả bài viết', read: 'Đọc bài',
    ctaTag: 'LET’S BUILD WHAT’S NEXT', ctaTitle: 'Thiết bị tiếp theo bắt đầu từ một cuộc trao đổi kỹ thuật.',
    ctaText: 'Hãy cho chúng tôi biết nền tảng, dung lượng và môi trường hoạt động để cùng xác định giải pháp bộ nhớ phù hợp.',
    ctaButton: 'Gửi yêu cầu dự án',
  },
} as const

const SCENES = [
  { slug: 'industrial-pc', zh: '工业控制', en: 'Industrial systems', vi: 'Hệ thống công nghiệp', image: '/images/industry/industrial-pc.png', note: { zh: '宽温运行 · 持续写入 · 断电保护', en: 'Wide temperature · Sustained writes · Power-loss protection', vi: 'Nhiệt độ rộng · Ghi liên tục · Bảo vệ mất điện' } },
  { slug: 'smart-car', zh: '智能汽车', en: 'Automotive', vi: 'Ô tô thông minh', image: '/images/industry/smart-car.png', note: { zh: '智能座舱 · 车载终端 · 高可靠性', en: 'Smart cockpit · Vehicle terminals · High reliability', vi: 'Buồng lái thông minh · Thiết bị xe · Độ tin cậy cao' } },
  { slug: 'tablet', zh: '智能终端', en: 'Intelligent devices', vi: 'Thiết bị thông minh', image: '/images/industry/tablet.png', note: { zh: '工业平板 · 手持设备 · 商显终端', en: 'Industrial tablets · Handhelds · Digital signage', vi: 'Máy tính bảng công nghiệp · Thiết bị cầm tay · Bảng quảng cáo' } },
] as const

function mediaURL(value: number | Media | null | undefined): string | null {
  return value && typeof value === 'object' ? value.url || null : null
}

function postImage(post: Post): string | null {
  return post.image && typeof post.image === 'object' ? post.image.url || null : null
}

function applicationMatches(app: Application, slug: string): boolean {
  return app.slug === slug || Boolean(app.fallbackImage?.includes(slug))
}

export default function BrandHome({ settings, products = [], applications = [], news }: Props) {
  const { locale } = useI18n()
  const copy = COPY[locale as Locale] || COPY.en
  const hero = mediaURL(settings.heroPoster) || '/api/media/file/hero-industrial-tablet.jpg'
  const heroMobile = mediaURL(settings.heroMobilePoster) || hero
  const families = copy.families.map((family) => ({
    ...family,
    count: products.filter((product: Product) => family.category === 'LPDDR'
      ? ['LPDDR', 'ePOP'].includes(product.category)
      : product.category === family.category).length,
  }))

  return (
    <div className="ic-brand-home">
      <section className="ic-brand-hero" id="hero">
        <div className="ic-brand-shell ic-brand-hero-grid">
          <div className="ic-brand-hero-copy">
            <p className="ic-brand-eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
            <p className="ic-brand-lead">{copy.intro}</p>
            <div className="ic-brand-actions">
              <Link className="ic-brand-button" href="/products/selection">{copy.primary}<ArrowRight size={18} /></Link>
              <Link className="ic-brand-quiet" href="/inquiry">{copy.secondary}<ArrowUpRight size={17} /></Link>
            </div>
            <form className="ic-brand-search" action="/products" role="search">
              <Search size={19} aria-hidden="true" />
              <label className="ic-brand-sr" htmlFor="brand-product-search">{copy.search}</label>
              <input id="brand-product-search" name="q" placeholder={copy.search} autoComplete="off" />
              <button type="submit">{copy.searchButton}<ArrowRight size={16} /></button>
            </form>
          </div>
          <div className="ic-brand-hero-visual">
            <picture>
              <source media="(max-width: 760px)" srcSet={heroMobile} />
              <Image src={hero} alt="工业平板嵌入式存储应用" fill priority sizes="(max-width: 900px) 100vw, 52vw" />
            </picture>
            <div className="ic-brand-hero-caption">
              <span>INDUSTRIAL COMPUTING</span>
              <strong>{locale === 'zh' ? '为严苛环境而设计' : locale === 'vi' ? 'Thiết kế cho môi trường khắc nghiệt' : 'Designed for demanding environments'}</strong>
            </div>
          </div>
        </div>
        <div className="ic-brand-family-strip">
          <div className="ic-brand-shell ic-brand-family-strip-inner">
            {families.map((family) => (
              <Link href={`/products?category=${encodeURIComponent(family.category)}`} key={family.name}>
                <strong>{family.name}</strong><span>{family.spec}</span><ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ic-brand-section ic-brand-products" id="products">
        <div className="ic-brand-shell">
          <div className="ic-brand-section-head">
            <div><p className="ic-brand-eyebrow">{copy.productTag}</p><h2>{copy.productTitle}</h2></div>
            <p>{copy.productIntro}</p>
          </div>
          <div className="ic-brand-product-grid">
            {families.map((family, index) => (
              <Link className="ic-brand-product-card" href={`/products?category=${encodeURIComponent(family.category)}`} key={family.name}>
                <div className="ic-brand-product-index">0{index + 1}</div>
                <div className={`ic-brand-chip ic-brand-chip-${index}`} aria-hidden="true"><span>IC</span></div>
                <h3>{family.name}</h3>
                <p>{family.text}</p>
                <div className="ic-brand-product-meta"><span>{family.spec}</span>{family.count > 0 && <small>{family.count} {locale === 'zh' ? '款已发布型号' : locale === 'vi' ? 'mã đã phát hành' : 'published models'}</small>}</div>
                <span className="ic-brand-card-link">{copy.explore}<ArrowRight size={17} /></span>
              </Link>
            ))}
          </div>
          <div className="ic-brand-section-actions">
            <Link className="ic-brand-quiet" href="/products">{copy.allProducts}<ArrowRight size={17} /></Link>
            <Link className="ic-brand-text-link" href="/products/selection">{copy.selection}<ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="ic-brand-section ic-brand-solutions" id="solutions">
        <div className="ic-brand-shell">
          <div className="ic-brand-section-head">
            <div><p className="ic-brand-eyebrow">{copy.solutionTag}</p><h2>{copy.solutionTitle}</h2></div>
            <div><p>{copy.solutionIntro}</p><Link className="ic-brand-text-link" href="/applications">{copy.allSolutions}<ArrowRight size={16} /></Link></div>
          </div>
          <div className="ic-brand-scene-grid">
            {SCENES.map((scene) => {
              const app = applications.find((item) => applicationMatches(item, scene.slug))
              return (
                <Link href={`/applications/${scene.slug}`} className="ic-brand-scene" key={scene.slug}>
                  <Image src={app ? mediaURL(app.image) || app.fallbackImage || scene.image : scene.image} alt={scene[locale as Locale]} fill sizes="(max-width: 760px) 100vw, 33vw" />
                  <div className="ic-brand-scene-shade" />
                  <div className="ic-brand-scene-copy"><h3>{scene[locale as Locale]}</h3><p>{scene.note[locale as Locale]}</p><span>{copy.explore}<ArrowUpRight size={17} /></span></div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="ic-brand-section ic-brand-support" id="process">
        <div className="ic-brand-shell ic-brand-support-grid">
          <div className="ic-brand-support-intro">
            <p className="ic-brand-eyebrow">{copy.supportTag}</p>
            <h2>{copy.supportTitle}</h2>
            <p>{copy.supportIntro}</p>
            <div className="ic-brand-support-image"><Image src="/images/about/lab.jpg" alt="工程验证实验室" fill sizes="(max-width: 900px) 100vw, 42vw" /></div>
          </div>
          <div className="ic-brand-support-list">
            {copy.support.map((item, index) => {
              const Icon = [FileText, Search, Headphones][index]
              return <Link href={item.href} key={item.href}><span className="ic-brand-support-icon"><Icon size={22} /></span><div><h3>{item.title}</h3><p>{item.text}</p><small>{item.cta}<ArrowRight size={15} /></small></div></Link>
            })}
          </div>
        </div>
      </section>

      <section className="ic-brand-section ic-brand-insights" id="news">
        <div className="ic-brand-shell">
          <div className="ic-brand-section-head"><div><p className="ic-brand-eyebrow">{copy.insightTag}</p><h2>{copy.insightTitle}</h2></div><Link className="ic-brand-text-link" href="/blog">{copy.allInsights}<ArrowRight size={16} /></Link></div>
          <div className="ic-brand-news-grid">
            {news.slice(0, 3).map((post) => (
              <Link href={`/blog/${post.slug}`} className="ic-brand-news-card" key={post.id}>
                <div className="ic-brand-news-image">{postImage(post) ? <Image src={postImage(post)!} alt={post.title} fill sizes="(max-width: 760px) 100vw, 33vw" /> : <BookOpen size={32} />}</div>
                <time>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(locale === 'zh' ? 'zh-CN' : locale === 'vi' ? 'vi-VN' : 'en-US') : ''}</time>
                <h3>{post.title}</h3><p>{post.summary}</p><span>{copy.read}<ArrowUpRight size={16} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ic-brand-cta" id="cta">
        <div className="ic-brand-shell ic-brand-cta-inner"><div><p className="ic-brand-eyebrow">{copy.ctaTag}</p><h2>{copy.ctaTitle}</h2><p>{copy.ctaText}</p></div><Link className="ic-brand-button ic-brand-button-light" href="/inquiry">{copy.ctaButton}<ArrowRight size={18} /></Link></div>
      </section>
    </div>
  )
}
