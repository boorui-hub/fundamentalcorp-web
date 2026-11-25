'use client'
import Link from 'next/link'
import type {SiteBuilder} from '@/payload-types'
import type {CatalogMenuData} from '../contracts'
import {NavigationItems} from '@/components/builder/NavigationItems'
import {consentCopy} from '@/lib/consent-copy'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
import {
  Menu,
  X,
  ArrowUpRight,
  Search,
  ArrowRight,
  Phone,
  Mail,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Cpu,
  Layers,
  FileText,
  ShieldCheck,
  Wrench,
  BookOpen,
  Building2,
  Sparkles,
  Compass,
  DownloadCloud
} from 'lucide-react'
import {HOT_SEARCHES} from '@/lib/search-shared'
import {useI18n} from './i18n'
import LanguageSwitcher from './LanguageSwitcher'

interface SubLink {
  title: string
  titleEn?: string
  titleVi?: string
  subtitle?: string
  subtitleEn?: string
  subtitleVi?: string
  href: string
  stageId?: string
  badge?: string
}

interface MegaCol {
  category: string
  categoryEn: string
  categoryVi: string
  icon: typeof Cpu
  items: SubLink[]
}

interface SpotlightCard {
  title: string
  titleEn: string
  titleVi: string
  subtitle: string
  subtitleEn: string
  subtitleVi: string
  href: string
  stageId?: string
  badge?: string
  icon: typeof Sparkles
}

interface NavItemDef {
  id: string
  label: string
  labelEn: string
  labelVi: string
  href: string
  stageId?: string
  type: 'mega' | 'dropdown'
  megaCols?: MegaCol[]
  spotlight?: {
    tag: string
    tagEn: string
    tagVi: string
    heading: string
    headingEn: string
    headingVi: string
    cards: SpotlightCard[]
  }
  dropdownItems?: SubLink[]
  quickLink?: {
    label: string
    labelEn: string
    labelVi: string
    href: string
    stageId?: string
  }
}

export function Header({
  brand='芯存科技',
  navigation:menuItems,
  catalogMenu
}:{
  brand?:string
  navigation?:SiteBuilder['navigation']
  catalogMenu?:CatalogMenuData
}){
  const {t, locale} = useI18n()
  const displayBrand = locale === 'zh' ? (brand || '芯存科技') : 'IC Storage'
  const [open,setOpen]=useState(false)
  const [search,setSearch]=useState(false)
  const [scrolled,setScrolled]=useState(false)
  const [tucked,setTucked]=useState(false)
  const path=usePathname()
  const isHome = path === '/'
  const [activeStageId, setActiveStageId] = useState('hero')
  const [stageMap, setStageMap] = useState<Record<string, number>>({
    hero: 0,
    products: 1,
    solutions: 2,
    technology: 3,
    process: 4,
    news: 5,
    cta: 6
  })
  const menuButton=useRef<HTMLButtonElement>(null)
  const searchButton=useRef<HTMLButtonElement>(null)
  const headerRef=useRef<HTMLElement>(null)

  // 一级菜单结构定义（支持从数据库 catalogMenu 动态渲染产品与方案）
  const dbSeriesItems: SubLink[] = catalogMenu?.series && catalogMenu.series.length > 0
    ? [
        ...catalogMenu.series.map(s => ({
          title: s.name,
          titleEn: s.name,
          titleVi: s.name,
          subtitle: s.description || (s.category === 'eMMC' ? '工业级/车规级 eMMC 5.1 / 4GB~256GB' : s.category === 'UFS' ? 'UFS 2.2 / 3.1 / 读写达 2100MB/s' : s.category === 'LPDDR' ? '低功耗 DRAM / 16~64Gbit' : '穿戴设备用 ePOP 集成存储'),
          subtitleEn: s.category === 'eMMC' ? 'eMMC 5.1 / 4GB~256GB' : s.category === 'UFS' ? 'UFS 2.2 / 3.1 / High Speed' : s.category === 'LPDDR' ? 'LPDDR4x / LPDDR5' : 'ePOP SiP for wearables',
          href: `/products?category=${encodeURIComponent(s.slug || s.category)}`,
          badge: s.category === 'eMMC' ? '主流' : s.category === 'UFS' ? '高速' : s.category === 'LPDDR' ? '内存' : 'SiP'
        })),
      ].slice(0, 6)
    : [
        { title: 'eMMC', subtitle: '工业级/车规级 eMMC 5.1 / 4GB~256GB', subtitleEn: 'eMMC 5.1 / 4GB~256GB', href: '/products?category=emmc', badge: '主流' },
        { title: 'UFS', subtitle: 'UFS 2.2 / 3.1 / 读写达 2100MB/s', subtitleEn: 'UFS 2.2 / 3.1 / High Speed', href: '/products?category=ufs', badge: '高速' },
        { title: 'ePOP', subtitle: '贴片 CPU 上的超紧凑穿戴封装', subtitleEn: 'Ultra-compact Package', href: '/products?category=epop' }
      ]

  /* 下拉只放勾选了「首页展示」的场景，其余靠 quickLink 进总览页看；
     全部应用场景已经十几条，铺满会把面板撑出视口。 */
  const dbAppItems: SubLink[] = catalogMenu?.applications && catalogMenu.applications.length > 0
    ? catalogMenu.applications.filter(app => app.featured).slice(0, 9).map(app => ({
        title: app.title,
        titleEn: app.eyebrow ? `${app.title} (${app.eyebrow})` : app.title,
        subtitle: app.headline || '高可靠嵌入式存储应用方案',
        subtitleEn: app.headline || 'Reliable Embedded Storage Architecture',
        href: `/applications/${app.slug}`,
        badge: app.industry ? app.industry.toUpperCase() : undefined
      }))
    : [
        { title: '汽车电子', titleEn: 'Automotive', subtitle: '智能座舱、ADAS、T-BOX 与行车记录仪', subtitleEn: 'Cockpit, ADAS & T-BOX', href: '/applications/smart-car', badge: '宽温' },
        { title: 'AI 与边缘计算', titleEn: 'AI & Edge Computing', subtitle: '边缘推理盒、机器视觉加速与边缘服务器', subtitleEn: 'Edge AI & Machine Vision', href: '/applications/industrial-pc' },
        { title: '工业控制', titleEn: 'Industrial Automation', subtitle: 'PLC、工控机、HMI 人机交互与电力监测', subtitleEn: 'PLC, IPC & Power Grid', href: '/applications/industrial-pc' },
        { title: '智能终端', titleEn: 'Smart Terminals', subtitle: '手持终端、移动扫码、智慧商显平板', subtitleEn: 'Handheld & Commercial Display', href: '/applications/tablet' },
        { title: '安防监控', titleEn: 'Security Surveillance', subtitle: '网络摄像机 IPC、持续多路视频存储写入', subtitleEn: 'IPC & Sustained Video Recording', href: '/applications' },
        { title: '网络通信', titleEn: 'Networking', subtitle: '5G 工业路由器、以太网交换机与边缘网关', subtitleEn: '5G Routers & Enterprise Switches', href: '/applications' },
        { title: '智能家居与穿戴', titleEn: 'Smart Wearables & Home', subtitle: 'AR/VR 智能眼镜、穿戴式设备与全屋中控', subtitleEn: 'AR/VR & Smart Wearables', href: '/applications/xr-ar' }
      ]

  const navItems: NavItemDef[] = [
    {
      id: 'products',
      label: t('nav.products', '产品中心'),
      labelEn: 'Products',
      labelVi: 'Sản phẩm',
      href: '/#products',
      stageId: 'products',
      type: 'mega',
      megaCols: [
        {
          category: '嵌入式存储',
          categoryEn: 'Embedded Memory',
          categoryVi: 'Bộ nhớ nhúng',
          icon: Cpu,
          items: dbSeriesItems
        },
        {
          category: 'DRAM',
          categoryEn: 'DRAM Memory',
          categoryVi: 'Bộ nhớ DRAM',
          icon: Layers,
          items: [
            { title: 'LPDDR', subtitle: '车规与工业宽温内存 / 16~64Gbit', subtitleEn: 'Automotive & Industrial DRAM', href: '/products?category=lpddr', badge: '内存' },
            { title: 'ePOP', subtitle: '穿戴设备用 ePOP 集成存储', subtitleEn: 'ePOP SiP for wearables', href: '/products?category=epop', badge: 'SiP' }
          ]
        }
      ],
      spotlight: {
        tag: '选型与服务专区',
        tagEn: 'Selection & Samples',
        tagVi: 'Chọn mẫu & Dịch vụ',
        heading: '工程落地与技术评估支持',
        headingEn: 'Engineering Validation & Support',
        headingVi: 'Hỗ trợ kỹ thuật & Kiểm định',
        cards: [
          {
            title: '产品选型矩阵',
            titleEn: 'Product Matrix',
            titleVi: 'Ma trận sản phẩm',
            subtitle: '交互式检视芯片引脚、宽温与性能参数',
            subtitleEn: 'Interactive PIN & Spec Comparison',
            subtitleVi: 'So sánh chân PIN & thông số kỹ thuật',
            href: '/#products',
            stageId: 'products',
            badge: '交互体验',
            icon: Compass
          },
          {
            title: '产品规格书下载',
            titleEn: 'Datasheet Center',
            titleVi: 'Tải Datasheet',
            subtitle: '官方产品手册、选型指南与系列单页 PDF',
            subtitleEn: 'Official catalogues, selection guides and product flyers',
            subtitleVi: 'Catalogue, hướng dẫn lựa chọn & tài liệu giới thiệu',
            href: '/documents',
            icon: DownloadCloud
          },
          {
            title: '免费样品申请',
            titleEn: 'Sample Request',
            titleVi: 'Đăng ký nhận mẫu',
            subtitle: '48小时内技术团队审核并发放工程样片',
            subtitleEn: 'Fast 48h Engineering Sample Review',
            subtitleVi: 'Đánh giá kỹ thuật và gửi mẫu trong 48h',
            href: '/inquiry?topic=sample',
            badge: '快速响应',
            icon: Sparkles
          }
        ]
      }
    },
    {
      id: 'solutions',
      label: t('nav.solutions', '行业解决方案'),
      labelEn: 'Solutions',
      labelVi: 'Giải pháp',
      href: '/applications',
      type: 'dropdown',
      dropdownItems: dbAppItems,
      quickLink: {
        label: '查看解决方案全景与选型建议',
        labelEn: 'Explore Full Industry Solutions',
        labelVi: 'Xem toàn bộ giải pháp ngành',
        href: '/applications'
      }
    },
    {
      id: 'tech_support',
      label: t('nav.tech_support', '技术支持'),
      labelEn: 'Tech Support',
      labelVi: 'Hỗ trợ kỹ thuật',
      href: '/#technology',
      stageId: 'technology',
      type: 'dropdown',
      dropdownItems: [
        { title: '选型指导', titleEn: 'Selection Guide', subtitle: '基于主控芯片平台与环境工况快速评估匹配', subtitleEn: 'SoC Platform & Temp Matching', href: '/#process', stageId: 'process' },
        { title: '规格书与技术资料', titleEn: 'Datasheets & Documents', subtitle: '官方产品总览、选型指南与系列单页 PDF 直接下载', subtitleEn: 'Official catalogues, selection guides and product flyers', href: '/documents' },
        { title: '硬件设计', titleEn: 'Hardware Design', subtitle: '封装走线阻抗匹配、电源滤波与信号完整性', subtitleEn: 'PCB Routing & Signal Integrity', href: '/#technology', stageId: 'technology' },
        { title: '驱动与固件支持', titleEn: 'Firmware & Drivers', subtitle: '自研 FTL 掉电保护、坏块平衡与主控固件优化', subtitleEn: 'Custom FTL & Power-loss Protection', href: '/#technology', stageId: 'technology' },
        { title: '兼容性测试', titleEn: 'Compatibility Testing', subtitle: '主流工业与车规芯片平台交叉验证与实测报告', subtitleEn: 'Cross-platform Validation', href: '/#process', stageId: 'process' },
        { title: '应用笔记与白皮书', titleEn: 'App Notes & Whitepapers', subtitle: '硬件设计参考、走线建议与掉电保护架构评测', subtitleEn: 'Reference Designs, Power-Loss & Reliability', href: '/blog' },
        { title: '技术文章与案例', titleEn: 'Articles & Case Studies', subtitle: '协议标准、寿命算法选型实战与标杆客户落地实测', subtitleEn: 'Protocol Insights & Field Validations', href: '/blog' },
        { title: '故障排查', titleEn: 'Troubleshooting', subtitle: '芯片失效分析、异常日志抓取与 FAE 现场排查', subtitleEn: 'Failure Analysis & Field Support', href: '/inquiry?topic=troubleshooting' },
        { title: 'RMA 服务', titleEn: 'RMA Services', subtitle: '原厂返修返检售后闭环与 8D 根本原因分析', subtitleEn: '8D Root-cause Analysis & RMA', href: '/inquiry?topic=rma' },
        { title: '常见问题与 FAQ', titleEn: 'Procurement FAQ', subtitle: '起订量 MOQ、样品申请、交期与原厂质保问答', subtitleEn: 'MOQ, Samples, Lead Times & Warranty', href: '/#faq', stageId: 'faq' }
      ],
      quickLink: {
        label: '了解芯存工程与全流程验证体系',
        labelEn: 'Explore Our Engineering Methodology',
        labelVi: 'Tìm hiểu quy trình kiểm thử kỹ thuật',
        href: '/#process',
        stageId: 'process'
      }
    },
    {
      id: 'about',
      label: '关于我们',
      labelEn: 'About Us',
      labelVi: 'Về chúng tôi',
      href: '/about',
      type: 'dropdown'
    }
  ]

  // 导航项与常用子项全语系映射表（确保中/英/越全端一致）
  const NAV_LABEL_MAP: Record<string, { en: string; vi: string }> = {
    '产品中心': { en: 'Products', vi: 'Sản phẩm' },
    '行业解决方案': { en: 'Solutions', vi: 'Giải pháp' },
    '技术支持': { en: 'Tech Support', vi: 'Hỗ trợ kỹ thuật' },
    '关于我们': { en: 'About Us', vi: 'Về chúng tôi' },
    '联系工程师': { en: 'Contact FAE', vi: 'Liên hệ FAE' },
    '搜索': { en: 'Search', vi: 'Tìm kiếm' }
  }

  const resolveNavLabel = (item: NavItemDef): string => {
    if (locale === 'en') {
      return item.labelEn || NAV_LABEL_MAP[item.label]?.en || NAV_LABEL_MAP[item.id]?.en || item.label
    }
    if (locale === 'vi') {
      return item.labelVi || NAV_LABEL_MAP[item.label]?.vi || NAV_LABEL_MAP[item.id]?.vi || item.label
    }
    return item.label
  }

  // 融合 CMS 自定义导航与默认体系，确保始终保持高雅黑色 FPT 半导体设计
  const effectiveNavItems: NavItemDef[] = (menuItems && menuItems.length > 0)
    ? menuItems.map((m, idx) => {
        const fallback = navItems[idx] || navItems.find((t) => t.label === m.label) || navItems.find((t) => t.id === m.label.toLowerCase())
        const id = fallback?.id || `menu_${idx}`
        const href = m.url || fallback?.href || '/'
        const stageId = href.startsWith('/#') ? href.replace('/#', '') : undefined
        const dropdownItems: SubLink[] = (m.children && m.children.length > 0)
          ? m.children.map((c) => ({
              title: c.label,
              href: c.url,
              stageId: c.url.startsWith('/#') ? c.url.replace('/#', '') : undefined
            }))
          : (fallback?.dropdownItems || [])

        return {
          id,
          label: m.label,
          labelEn: fallback?.labelEn || NAV_LABEL_MAP[m.label]?.en || m.label,
          labelVi: fallback?.labelVi || NAV_LABEL_MAP[m.label]?.vi || m.label,
          href,
          stageId,
          type: fallback?.type || 'dropdown',
          megaCols: fallback?.megaCols,
          spotlight: fallback?.spotlight,
          dropdownItems,
          quickLink: fallback?.quickLink
        }
      })
    : navItems

  const getMegaProductsData = () => {
    const dbSeries = catalogMenu?.series || []

    // 1. 第一列：产品系列 —— 完全依据 /products?category=<slug> 的真实分类生成（数据库 series 集合）。
    //    CMS 分类缺失时回退到规范的 7 个产品分类，保证菜单不出现与分类无关的冗余项。
    const fallbackCategories = locale === 'en'
      ? [
          { name: 'eMMC Embedded Storage', slug: 'emmc' },
          { name: 'UFS High-Speed Storage', slug: 'ufs' },
          { name: 'Automotive / Industrial eMMC', slug: 'automotive-industrial-emmc' },
          { name: 'Sub-size eMMC', slug: 'subsize-emmc' },
          { name: 'Automotive UFS', slug: 'automotive-ufs' },
          { name: 'LPDDR Memory', slug: 'lpddr' },
          { name: 'ePOP Wearable Storage', slug: 'epop' }
        ]
      : locale === 'vi'
      ? [
          { name: 'Bộ nhớ nhúng eMMC', slug: 'emmc' },
          { name: 'Lưu trữ tốc độ cao UFS', slug: 'ufs' },
          { name: 'eMMC ô tô & công nghiệp', slug: 'automotive-industrial-emmc' },
          { name: 'eMMC kích thước nhỏ', slug: 'subsize-emmc' },
          { name: 'UFS ô tô', slug: 'automotive-ufs' },
          { name: 'Bộ nhớ LPDDR', slug: 'lpddr' },
          { name: 'Bộ nhớ đeo ePOP', slug: 'epop' }
        ]
      : [
          { name: 'eMMC 嵌入式存储', slug: 'emmc' },
          { name: 'UFS 高速存储', slug: 'ufs' },
          { name: '车规 / 工业级 eMMC', slug: 'automotive-industrial-emmc' },
          { name: '小尺寸 eMMC', slug: 'subsize-emmc' },
          { name: '车规级 UFS', slug: 'automotive-ufs' },
          { name: 'LPDDR 内存', slug: 'lpddr' },
          { name: 'ePOP 穿戴存储', slug: 'epop' }
        ]

    const source = dbSeries.length > 0
      ? dbSeries.map(s => ({ name: s.name, slug: s.slug || s.category }))
      : fallbackCategories

    const col1Items = source.map(c => ({
      name: c.name,
      href: `/products?category=${encodeURIComponent(c.slug)}`
    }))

    const col1Title = locale === 'en' ? 'Product Lines' : locale === 'vi' ? 'Dòng sản phẩm' : '产品系列'

    // 2. 第二列：选型与技术支持专区
    const col4Title = locale === 'en' ? 'Selection & Tech Support' : locale === 'vi' ? 'Lựa chọn & Hỗ trợ kỹ thuật' : '选型与技术支持'
    const col4Items = locale === 'en'
      ? [
          { name: 'Interactive Parametric Matrix ↗', href: '/#products', stageId: 'products' },
          { name: 'Official Datasheets (PDFs) ↗', href: '/documents' },
          { name: 'Free Engineering Samples Request ↗', href: '/inquiry?topic=sample' },
          { name: 'Pinout & Package Drawings ↗', href: '/products' }
        ]
      : locale === 'vi'
      ? [
          { name: 'Ma trận chọn sản phẩm tương tác ↗', href: '/#products', stageId: 'products' },
          { name: 'Tài liệu thông số kỹ thuật (Datasheets) ↗', href: '/documents' },
          { name: 'Đăng ký mẫu kỹ thuật miễn phí ↗', href: '/inquiry?topic=sample' },
          { name: 'Sơ đồ chân & Bản vẽ đóng gói ↗', href: '/products' }
        ]
      : [
          { name: '交互式产品选型矩阵 ↗', href: '/#products', stageId: 'products' },
          { name: '官方产品规格书 (Datasheets) ↗', href: '/documents' },
          { name: '免费工程样品申请 ↗', href: '/inquiry?topic=sample' },
          { name: '芯片引脚定义与封装图纸 ↗', href: '/products' }
        ]

    return {
      col1Title,
      col1Items,
      col4Title,
      col4Items
    }
  }

  const getMegaSolutionsData = () => {
    const dbApps = catalogMenu?.applications || []

    if (dbApps.length > 0) {
      const half = Math.ceil(dbApps.length / 2)
      const col1Apps = dbApps.slice(0, half)
      const col2Apps = dbApps.slice(half)

      const mapApp = (app: typeof dbApps[0]) => {
        let name = app.title
        if (locale === 'en' && app.eyebrow) {
          name = `${app.title} (${app.eyebrow})`
        }
        return {
          name,
          href: `/applications/${app.slug}`
        }
      }

      return {
        col1: col1Apps.map(mapApp),
        col2: col2Apps.map(mapApp),
        col3Title: locale === 'en' ? 'Solutions Hub' : locale === 'vi' ? 'Trung tâm giải pháp' : '方案中心',
        col3: [
          {
            name: locale === 'en' ? 'Explore Full Architecture ↗' : locale === 'vi' ? 'Xem toàn bộ kiến trúc giải pháp ↗' : '查看解决方案全景架构 ↗',
            href: '/#solutions',
            stageId: 'solutions'
          },
          {
            name: locale === 'en' ? 'Consult Storage Specialists ↗' : locale === 'vi' ? 'Tư vấn chuyên gia lưu trữ ↗' : '咨询行业存储专家 ↗',
            href: '/inquiry'
          },
          {
            name: locale === 'en' ? 'Custom Storage Architecture RFQ ↗' : locale === 'vi' ? 'Đánh giá giải pháp tùy chỉnh ↗' : '定制化存储方案评估 ↗',
            href: '/inquiry'
          }
        ]
      }
    }

    if (locale === 'en') {
      return {
        col1: [
          { name: 'Automotive Electronics', href: '/applications/smart-car' },
          { name: 'Smart Cockpit & Advanced ADAS', href: '/applications/smart-car' },
          { name: 'AI & Edge Computing Servers', href: '/applications/industrial-pc' },
          { name: 'Machine Vision & Industrial AI', href: '/applications/industrial-pc' },
          { name: 'Power Grid & Rail Transit Systems', href: '/applications/industrial-pc' }
        ],
        col2: [
          { name: 'Industrial Automation & PLC/HMI', href: '/applications/industrial-pc' },
          { name: 'Smart Handhelds & Digital Signage', href: '/applications/tablet' },
          { name: 'Surveillance & Multi-stream Recording', href: '/applications' },
          { name: 'Networking & 5G Industrial Gateways', href: '/applications' },
          { name: 'Smart Home & AR/VR Wearables', href: '/applications/xr-ar' }
        ],
        col3Title: 'Solutions Hub',
        col3: [
          { name: 'Explore Full Architecture ↗', href: '/#solutions', stageId: 'solutions' },
          { name: 'Consult Storage Specialists ↗', href: '/inquiry' },
          { name: 'Custom Storage Architecture RFQ ↗', href: '/inquiry' }
        ]
      }
    }
    if (locale === 'vi') {
      return {
        col1: [
          { name: 'Điện tử ô tô', href: '/applications/smart-car' },
          { name: 'Khoang lái thông minh & ADAS cao cấp', href: '/applications/smart-car' },
          { name: 'Máy chủ AI & Điện toán biên', href: '/applications/industrial-pc' },
          { name: 'Thị giác máy & Tăng tốc AI công nghiệp', href: '/applications/industrial-pc' },
          { name: 'Lưới điện & Điều khiển đường sắt', href: '/applications/industrial-pc' }
        ],
        col2: [
          { name: 'Tự động hóa công nghiệp & PLC/HMI', href: '/applications/industrial-pc' },
          { name: 'Thiết bị cầm tay & Màn hình thương mại', href: '/applications/tablet' },
          { name: 'Giám sát an ninh & Ghi liên tục đa luồng', href: '/applications' },
          { name: 'Truyền thông mạng & Gateway 5G', href: '/applications' },
          { name: 'Nhà thông minh & Thiết bị AR/VR', href: '/applications/xr-ar' }
        ],
        col3Title: 'Trung tâm giải pháp',
        col3: [
          { name: 'Xem toàn bộ kiến trúc giải pháp ↗', href: '/#solutions', stageId: 'solutions' },
          { name: 'Tư vấn chuyên gia lưu trữ ↗', href: '/inquiry' },
          { name: 'Đánh giá giải pháp tùy chỉnh ↗', href: '/inquiry' }
        ]
      }
    }
    return {
      col1: [
        { name: '汽车电子', href: '/applications/smart-car' },
        { name: '智能座舱与高阶 ADAS 方案', href: '/applications/smart-car' },
        { name: 'AI 与边缘计算服务器', href: '/applications/industrial-pc' },
        { name: '机器视觉与工业推理加速', href: '/applications/industrial-pc' },
        { name: '电力电网与轨道交通控制', href: '/applications/industrial-pc' }
      ],
      col2: [
        { name: '工业控制与 PLC 人机交互', href: '/applications/industrial-pc' },
        { name: '智能移动终端与智慧商显', href: '/applications/tablet' },
        { name: '安防监控多路高清持续写入', href: '/applications' },
        { name: '网络通信与 5G 工业网关', href: '/applications' },
        { name: '智能家居与 AR/VR 穿戴设备', href: '/applications/xr-ar' }
      ],
      col3Title: '方案中心',
      col3: [
        { name: '查看解决方案全景架构 ↗', href: '/#solutions', stageId: 'solutions' },
        { name: '咨询行业存储专家 ↗', href: '/inquiry' },
        { name: '定制化存储方案评估 ↗', href: '/inquiry' }
      ]
    }
  }

  const getMegaTechSupportData = () => {
    if (locale === 'en') {
      return {
        col1: [
          { name: 'Selection Guide & Platform Matching', href: '/#process', stageId: 'process' },
          { name: 'Hardware Design & Signal Integrity', href: '/#technology', stageId: 'technology' },
          { name: 'Proprietary Firmware & Power-Loss FTL', href: '/#technology', stageId: 'technology' },
          { name: 'Power-Fail & Wide-Temp Simulation', href: '/#technology', stageId: 'technology' }
        ],
        col2: [
          { name: 'Cross-Platform Compatibility Testing', href: '/#process', stageId: 'process' },
          { name: 'Failure Analysis & On-site Support', href: '/inquiry?topic=troubleshooting' },
          { name: 'Factory RMA Inspection & Service', href: '/inquiry?topic=rma' },
          { name: '8D Root-Cause Analysis Reports', href: '/inquiry?topic=rma' }
        ],
        col3Title: 'Technical Support Hub',
        col3: [
          { name: 'Closed-Loop Engineering Validation ↗', href: '/#process', stageId: 'process' },
          { name: 'Submit Support Ticket / RFQ ↗', href: '/inquiry' },
          { name: '48-Hour Rapid Engineering SLA ↗', href: '/inquiry' }
        ]
      }
    }
    if (locale === 'vi') {
      return {
        col1: [
          { name: 'Hướng dẫn chọn mẫu & Nền tảng', href: '/#process', stageId: 'process' },
          { name: 'Thiết kế phần cứng & Toàn vẹn tín hiệu', href: '/#technology', stageId: 'technology' },
          { name: 'Firmware tự phát triển & Bảo vệ mất nguồn FTL', href: '/#technology', stageId: 'technology' },
          { name: 'Đánh giá mất nguồn bất ngờ & Nhiệt độ rộng', href: '/#technology', stageId: 'technology' }
        ],
        col2: [
          { name: 'Kiểm thử tương thích nền tảng chip', href: '/#process', stageId: 'process' },
          { name: 'Phân tích lỗi chip & Hỗ trợ tại chỗ', href: '/inquiry?topic=troubleshooting' },
          { name: 'Dịch vụ bảo hành & Kiểm tra RMA', href: '/inquiry?topic=rma' },
          { name: 'Phản hồi báo cáo nguyên nhân gốc 8D', href: '/inquiry?topic=rma' }
        ],
        col3Title: 'Hỗ trợ kỹ thuật trực tiếp',
        col3: [
          { name: 'Xác thực kỹ thuật khép kín ↗', href: '/#process', stageId: 'process' },
          { name: 'Gửi yêu cầu hỗ trợ kỹ thuật ↗', href: '/inquiry' },
          { name: 'Phản hồi kỹ thuật trong 48 giờ ↗', href: '/inquiry' }
        ]
      }
    }
    return {
      col1: [
        { name: '选型指导与平台匹配', href: '/#process', stageId: 'process' },
        { name: '硬件设计与信号完整性指导', href: '/#technology', stageId: 'technology' },
        { name: '自研固件算法与 FTL 掉电保护', href: '/#technology', stageId: 'technology' },
        { name: '异常掉电与宽温仿真评测', href: '/#technology', stageId: 'technology' }
      ],
      col2: [
        { name: '主流芯片平台兼容性跑机测试', href: '/#process', stageId: 'process' },
        { name: '芯片失效分析与现场技术排查', href: '/inquiry?topic=troubleshooting' },
        { name: '原厂 RMA 返修返检闭环服务', href: '/inquiry?topic=rma' },
        { name: '8D 根本原因分析报告响应', href: '/inquiry?topic=rma' }
      ],
      col3Title: '技术支持响应',
      col3: [
        { name: '全流程工程闭环验证 ↗', href: '/#process', stageId: 'process' },
        { name: '提交技术支持工单 ↗', href: '/inquiry' },
        { name: '48小时快速工程响应 ↗', href: '/inquiry' }
      ]
    }
  }

  const getMegaAboutData = () => {
    if (locale === 'en') {
      return {
        col1: [
          { name: 'About IC Storage', href: '/about' },
          { name: 'Automotive & Industrial Innovation', href: '/about' },
          { name: 'Executive & Quality Research', href: '/about' },
          { name: 'Developer & Industry Events', href: '/about' },
          { name: 'Ecosystem Partners & Alliance', href: '/about' }
        ],
        col2: [
          { name: 'R&D Leadership & Engineering Team', href: '/about' },
          { name: 'Milestones & Corporate History', href: '/about' },
          { name: 'ESG & Environmental Commitment', href: '/about' },
          { name: 'Blog & Technical Articles', href: '/blog' },
          { name: 'Global Footprint & Supply Chain', href: '/about' }
        ],
        col3Title: 'Resource Center',
        col3: [
          { name: 'Customer Testimonials & Recognition', href: '/about' },
          { name: 'Industry Case Studies', href: '/applications' },
          { name: 'Technical Whitepapers', href: '/blog' },
          { name: 'IC Technology Blog', href: '/blog' }
        ]
      }
    }
    if (locale === 'vi') {
      return {
        col1: [
          { name: 'Về IC Storage', href: '/about' },
          { name: 'Đổi mới lưu trữ ô tô & công nghiệp', href: '/about' },
          { name: 'Lãnh đạo & Nghiên cứu chất lượng', href: '/about' },
          { name: 'Sự kiện ngành & Dành cho nhà phát triển', href: '/about' },
          { name: 'Đối tác & Liên minh sinh thái', href: '/about' }
        ],
        col2: [
          { name: 'Đội ngũ lãnh đạo R&D', href: '/about' },
          { name: 'Lịch sử & Cột mốc phát triển', href: '/about' },
          { name: 'Phát triển bền vững & Môi trường', href: '/about' },
          { name: 'Blog & Bài viết kỹ thuật', href: '/blog' },
          { name: 'Mạng lưới cung ứng & Hiện diện toàn cầu', href: '/about' }
        ],
        col3Title: 'Trung tâm tài nguyên',
        col3: [
          { name: 'Đánh giá & Sự công nhận từ khách hàng', href: '/about' },
          { name: 'Nghiên cứu ứng dụng ngành', href: '/applications' },
          { name: 'Sách trắng công nghệ', href: '/blog' },
          { name: 'Blog công nghệ IC', href: '/blog' }
        ]
      }
    }
    return {
      col1: [
        { name: '关于我们', href: '/about' },
        { name: '车规与工业存储创新', href: '/about' },
        { name: '企业与车规高管研究', href: '/about' },
        { name: '开发者与行业活动', href: '/about' },
        { name: '合作伙伴和生态联盟', href: '/about' }
      ],
      col2: [
        { name: '我们的研发领导人', href: '/about' },
        { name: '芯存历史与里程碑', href: '/about' },
        { name: '可持续性与环境承诺', href: '/about' },
        { name: '博客与技术文章', href: '/blog' },
        { name: '全球交付与影响力', href: '/about' }
      ],
      col3Title: '资源中心',
      col3: [
        { name: '客户评价与认可', href: '/about' },
        { name: '行业案例研究', href: '/applications' },
        { name: '核心技术白皮书', href: '/blog' },
        { name: '芯存科技博客', href: '/blog' }
      ]
    }
  }

  type CompactLink = { name: string; href: string; stageId?: string }
  type CompactGroup = { title?: string; items: CompactLink[] }
  const COMPACT_CAP = 4
  const compactLabel = (sub: SubLink): string =>
    locale === 'en' ? (sub.titleEn || sub.title) : locale === 'vi' ? (sub.titleVi || sub.title) : sub.title
  const toCompactLink = (sub: SubLink): CompactLink => ({ name: compactLabel(sub), href: sub.href, stageId: sub.stageId })
  const capLinks = (items: CompactLink[] = []): CompactLink[] => items.slice(0, COMPACT_CAP)
  const moreLink = (zh: string, en: string, vi: string, href: string, stageId?: string): CompactLink => ({
    name: locale === 'en' ? en : locale === 'vi' ? vi : zh,
    href,
    stageId
  })

  // 紧凑下拉卡片数据：每个分组最多 4 条，其余通过底部“查看全部”入口承接
  const getCompactMenu = (item: NavItemDef): { groups: CompactGroup[]; more?: CompactLink } => {
    if (item.id === 'products') {
      const d = getMegaProductsData()
      return {
        groups: [
          { title: d.col1Title, items: d.col1Items },
          { title: d.col4Title, items: capLinks(d.col4Items) }
        ],
        more: moreLink('查看全部产品与料号 →', 'Browse all products & part numbers →', 'Xem toàn bộ sản phẩm →', '/products')
      }
    }
    if (item.id === 'solutions') {
      const d = getMegaSolutionsData()
      return {
        groups: [{ items: capLinks(d.col1) }, { items: capLinks(d.col2) }],
        more: moreLink('浏览全部行业方案 →', 'Browse all solutions →', 'Xem toàn bộ giải pháp →', '/applications')
      }
    }
    if (item.id === 'tech_support') {
      const d = getMegaTechSupportData()
      return {
        groups: [{ items: capLinks(d.col1) }, { items: capLinks(d.col2) }],
        more: moreLink('提交技术支持工单 →', 'Open a support ticket →', 'Gửi yêu cầu hỗ trợ →', '/inquiry')
      }
    }
    if (item.id === 'about') {
      const d = getMegaAboutData()
      return {
        groups: [{ items: capLinks(d.col1) }, { items: capLinks(d.col2) }],
        more: moreLink('访问公司主页 →', 'Visit company overview →', 'Xem giới thiệu công ty →', '/about')
      }
    }
    const fallback = capLinks((item.dropdownItems || []).map(toCompactLink))
    const quick = item.quickLink
    const quickName = quick ? (locale === 'en' ? quick.labelEn : locale === 'vi' ? quick.labelVi : quick.label) : ''
    return {
      groups: fallback.length > 0 ? [{ items: fallback }] : [],
      more: quick ? { name: quickName, href: quick.href, stageId: quick.stageId } : undefined
    }
  }

  // 单页 Stage 监听与事件
  useEffect(() => {
    const onStageInit = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (Array.isArray(detail?.panels)) {
        const nextMap: Record<string, number> = {}
        detail.panels.forEach((p: { id: string; index: number }) => {
          nextMap[p.id] = p.index
          if (p.id === 'applications') nextMap['solutions'] = p.index
        })
        setStageMap(nextMap)
      }
    }
    const onStageActive = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (typeof detail?.id === 'string') {
        setActiveStageId(detail.id === 'applications' ? 'solutions' : detail.id)
      }
    }
    window.addEventListener('stage:init', onStageInit)
    window.addEventListener('stage:active', onStageActive)
    return () => {
      window.removeEventListener('stage:init', onStageInit)
      window.removeEventListener('stage:active', onStageActive)
    }
  }, [])

  useEffect(() => {
    setOpen(false)
    setSearch(false)
  }, [path])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 15)
    update()
    window.addEventListener('scroll', update, {passive: true})
    return () => window.removeEventListener('scroll', update)
  }, [])

  /* 头部是覆盖在内容之上的固定栏。横幅只有 320px，往下滚一点统计数字就会卡在头部下面被切成半行，
     所以向下滚动时把头部收起、向上滚动时立刻放回。面板展开或焦点还在头部里时不收起，否则下拉菜单会跟着飞走。 */
  useEffect(() => {
    const LOCK_ABOVE = 90
    const Deltas = 6
    let lastY = window.scrollY

    const update = () => {
      const y = window.scrollY
      const delta = y - lastY
      if (Math.abs(delta) < Deltas) return

      const panelOpen = open || search
      const focusInside = Boolean(headerRef.current && document.activeElement && headerRef.current.contains(document.activeElement))
      const next = !panelOpen && !focusInside && y > lastY && y > LOCK_ABOVE

      lastY = y
      setTucked((current) => (current === next ? current : next))
    }

    update()
    window.addEventListener('scroll', update, {passive: true})
    return () => window.removeEventListener('scroll', update)
  }, [open, search])

  useEffect(() => {
    const root = document.documentElement
    if (tucked) root.setAttribute('data-header-tucked', '1')
    else root.removeAttribute('data-header-tucked')
    return () => root.removeAttribute('data-header-tucked')
  }, [tucked])

  // ESC 关闭搜索或移动端抽屉
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (search) {
        setSearch(false)
        searchButton.current?.focus()
      } else if (open) {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, search])

  // 处理导航链接点击（支持首页单页 Stage 直达与多页路由）
  const handleLinkClick = (e: React.MouseEvent, targetHref: string, targetStageId?: string) => {
    setOpen(false)

    const stageId = targetStageId || (targetHref.startsWith('/#') ? targetHref.replace('/#', '') : undefined)

    if (isHome && stageId) {
      e.preventDefault()
      const normalizedId = stageId === 'solutions' ? 'applications' : stageId
      window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: normalizedId } }))
      setActiveStageId(stageId)
    }
  }

  return (
    <header
      ref={headerRef}
      className="ts-header-wrap fixed left-0 right-0 top-0 z-50 bg-black/95 backdrop-blur-md border-b border-neutral-900 transition-colors"
      style={{
        fontFamily: 'Arial, Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "WenQuanYi Micro Hei", sans-serif',
        transform: tucked ? 'translateY(-100%)' : 'none',
        transition: 'transform .28s ease, background-color .25s, color .25s',
        pointerEvents: tucked ? 'none' : undefined,
      }}
    >
      {/* 顶部主导航栏（纯黑底色、高质感无边框全宽，1:1 复刻 FPT 参考图片设计） */}
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
        
        {/* 左侧品牌 Logo */}
        <Link
          href="/"
          onClick={(e) => handleLinkClick(e, '/', 'hero')}
          className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          aria-label={`${displayBrand} ${t('nav.home')}`}
        >
          <span className="flex items-center justify-center font-black text-sm tracking-tight bg-[#E60012] text-white px-2 py-0.5 rounded shadow-sm group-hover:scale-105 transition-transform duration-200">
            IC
          </span>
          <span className="flex flex-col">
            <span className="text-[16px] lg:text-[17px] font-bold text-white tracking-wide leading-none group-hover:text-[#f37021] transition-colors">
              {displayBrand}
            </span>
            <span className="text-[8px] lg:text-[8.5px] tracking-widest text-white/50 font-semibold uppercase leading-tight mt-0.5">
              EMBEDDED MEMORY
            </span>
          </span>
        </Link>

        {/* 一级菜单直达：只保留菜单入口，不展开任何子菜单 */}
        <nav className="hidden lg:flex relative items-center gap-4 xl:gap-8 2xl:gap-10 shrink-0 whitespace-nowrap" aria-label={t('nav.main_label')}>
          {effectiveNavItems.map((item) => {
            const isCurrentActive = isHome
              ? (item.stageId ? activeStageId === item.stageId : false)
              : (item.href !== '/' && path.startsWith(item.href))

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                aria-current={isCurrentActive ? 'page' : undefined}
                className={`py-2 text-[14px] xl:text-[16px] 2xl:text-[18px] font-normal leading-[24px] tracking-normal transition-colors focus:outline-none ${
                  isCurrentActive ? 'text-[#f37021]' : 'text-white hover:text-[#f37021]'
                }`}
              >
                {resolveNavLabel(item)}
              </Link>
            )
          })}

          {/* 右侧直接入口：联系工程师 */}
          <Link
            href={isHome ? '/#cta' : '/inquiry'}
            onClick={(e) => handleLinkClick(e, '/#cta', 'cta')}
            className="text-[14px] xl:text-[16px] 2xl:text-[18px] font-normal leading-[24px] text-white hover:text-[#f37021] transition-colors"
          >
            {locale === 'en' ? 'Contact FAE' : locale === 'vi' ? 'Liên hệ FAE' : t('nav.contact', '联系工程师')}
          </Link>
        </nav>

        {/* 右侧工具区（搜索与多语言，仿图样式） */}
        <div className="flex items-center gap-5 sm:gap-7 shrink-0">
          {/* 搜索入口 */}
          <button
            ref={searchButton}
            type="button"
            aria-label={search ? (locale === 'en' ? 'Close Search' : locale === 'vi' ? 'Đóng tìm kiếm' : '关闭搜索') : (locale === 'en' ? 'Search Products & Tech' : locale === 'vi' ? 'Tìm kiếm sản phẩm' : '搜索产品与技术')}
            aria-controls="ts-site-search"
            aria-expanded={search}
            onClick={() => {
              setSearch(!search)
              setOpen(false)
            }}
            className="flex items-center gap-2 text-[15px] font-normal text-white hover:text-[#f37021] transition-colors focus:outline-none"
          >
            <Search size={16} strokeWidth={2} />
            <span className="hidden sm:inline">
              {locale === 'en' ? 'Search' : locale === 'vi' ? 'Tìm kiếm' : '搜索'}
            </span>
          </button>

          {/* 多语言切换（与图片 🌐 EN ˇ 保持一致） */}
          <LanguageSwitcher variant="dark" />

          {/* 移动端汉堡菜单 */}
          <button
            ref={menuButton}
            type="button"
            className="lg:hidden text-white/90 hover:text-white p-1 focus:outline-none"
            aria-label={open ? t('nav.menu_close') : t('nav.menu_open')}
            aria-controls="ts-mobile-navigation"
            aria-expanded={open}
            onClick={() => {
              setOpen(!open)
              setSearch(false)
            }}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* 站内搜索弹出框（全宽深色系）：整行一个圆角控件，聚焦只换边框色。 */}
      {search && (
        <div className="w-full bg-black/98 border-b border-white/15 py-7 px-6 sm:px-12 animate-in fade-in duration-150">
          <form id="ts-site-search" role="search" action="/search" className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 rounded-full border border-white/25 bg-white/5 py-1.5 pl-5 pr-1.5 transition-colors focus-within:border-[#E60012]">
              <Search size={20} className="shrink-0 text-white/45" aria-hidden />
              <label htmlFor="nav-product-search" className="sr-only">{t('nav.search_label', '搜索产品与技术')}</label>
              <input
                id="nav-product-search"
                name="q"
                type="search"
                autoFocus
                placeholder={t('nav.search_placeholder', '搜索存储产品、接口或应用场景...')}
                className="w-full min-w-0 bg-transparent border-none text-base sm:text-lg text-white placeholder-white/30 focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
              />
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap rounded-full bg-[#E60012] hover:bg-[#CC0010] text-white text-sm font-bold tracking-wider px-6 py-2.5 transition-colors"
              >
                {t('nav.search_btn', '搜索')}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2.5">
              <span className="text-xs text-white/45 mr-1">{t('nav.hot_searches', '热门搜索：')}</span>
              {HOT_SEARCHES[locale].map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  onClick={() => setSearch(false)}
                  className="text-xs text-white/75 border border-white/20 rounded-full px-3 py-1 transition-colors hover:border-[#E60012] hover:text-[#E60012]"
                >
                  {tag}
                </Link>
              ))}
              <span className="ml-auto hidden sm:inline text-[11px] text-white/35">{t('nav.search_esc', '按 ESC 关闭')}</span>
            </div>
          </form>
        </div>
      )}

      {/* 移动端抽屉（暗黑极简） */}
      {open && (
        <div
          id="ts-mobile-navigation"
          className="lg:hidden w-full bg-black/98 border-b border-white/15 p-6 max-h-[85vh] overflow-y-auto animate-in fade-in duration-150"
        >
          {/* 语言选择与搜索 */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
            <span className="text-xs text-white/50 uppercase tracking-wider">{t('nav.lang_switch', '切换语言')}</span>
            <LanguageSwitcher variant="dark" />
          </div>

          <form role="search" action="/search" className="mb-5">
            <div className="flex items-center gap-2 border border-white/20 rounded-full px-4 py-1.5 bg-white/5 focus-within:border-[#E60012] transition-colors">
              <Search size={16} className="shrink-0 text-white/50" aria-hidden />
              <input
                name="q"
                type="search"
                aria-label={t('nav.search_label', '搜索产品与技术')}
                placeholder={t('nav.search_placeholder', '搜索存储产品...')}
                className="ts-search-drawer-input w-full min-w-0 bg-transparent border-none text-sm text-white placeholder-white/30 focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
              />
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap rounded-full bg-[#E60012] px-3.5 py-1.5 text-xs font-bold text-white"
              >
                {t('nav.search_btn', '搜索')}
              </button>
            </div>
          </form>
          <div className="mb-5 flex flex-wrap gap-x-2 gap-y-2">
            {HOT_SEARCHES[locale].map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                onClick={() => setOpen(false)}
                className="text-xs text-white/70 border border-white/15 rounded-full px-2.5 py-1"
              >
                {tag}
              </Link>
            ))}
          </div>

          {/* 移动端一级菜单：直达链接，不展开子菜单 */}
          <div className="space-y-1">
            {effectiveNavItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                className="block border-b border-white/10 py-3 text-sm font-medium text-white/90 hover:text-[#E60012] transition-colors"
              >
                {resolveNavLabel(item)}
              </Link>
            ))}

            <div className="pt-4">
              <Link
                href={isHome ? '/#cta' : '/inquiry'}
                onClick={(e) => handleLinkClick(e, '/#cta', 'cta')}
                className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-[#E60012] hover:bg-[#CC0010] text-white font-medium text-sm transition-all"
              >
                <span>{locale === 'en' ? 'Contact FAE' : locale === 'vi' ? 'Liên hệ FAE' : t('nav.contact', '联系工程师')}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export function Footer({
  brand='芯存科技',
  tagline='面向智能汽车、工业控制与智能终端的高可靠嵌入式存储架构。',
  email,
  phone,
  address,
  compact=false,
  ctaBanner,
  catalogMenu
}:{
  brand?:string
  tagline?:string
  email?:string|null
  phone?:string|null
  address?:string|null
  compact?:boolean
  ctaBanner?:React.ReactNode
  catalogMenu?:CatalogMenuData
}){
  const {t, locale} = useI18n()
  const displayBrand = locale === 'zh' ? (brand || '芯存科技') : 'IC Storage'
  const displayTagline = locale === 'zh' ? (tagline || t('footer.tagline')) : t('footer.tagline')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(()=>{
    const video = videoRef.current
    if(!video) return
    video.muted = true
    video.defaultMuted = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    let loaded = false
    const syncPlayback = () => {
      const saveData = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData
      if (!inView || reducedMotion.matches || saveData) {
        video.pause()
        return
      }
      if (!loaded && video.dataset.src) {
        video.src = video.dataset.src
        video.load()
        loaded = true
      }
      video.play().catch(()=>{})
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncPlayback()
    }, {rootMargin: '0px', threshold: 0.01})
    observer.observe(video)
    reducedMotion.addEventListener('change', syncPlayback)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncPlayback)
      video.pause()
    }
  },[])

  const colTitle = (label: React.ReactNode) => (
    <h4 className="mb-5 flex items-center gap-2 text-[15px] font-semibold tracking-normal text-white">
      {label}
    </h4>
  )

  /* 页脚类目跟随后台真实产品系列/应用场景：新增会补进来，取消发布或删除会自动消失。
     固定顺序保证运营调整后台顺序时页脚仍保持截图里的信息层级。 */
  const seriesBySlug = new Map((catalogMenu?.series || []).map(item => [item.slug, item]))
  const appBySlug = new Map((catalogMenu?.applications || []).map(item => [item.slug, item]))
  const productLinks = ([
    ['footer.prod_emmc', 'emmc'],
    ['footer.prod_ufs', 'ufs'],
    ['footer.prod_epop', 'epop'],
    ['footer.prod_auto', 'automotive-ufs'],
    ['footer.prod_ind', 'automotive-industrial-emmc']
  ] as const).flatMap(([key, slug]) => {
    const series = seriesBySlug.get(slug)
    return series ? [{label: t(key), href: `/products/series/${series.slug}`}] : []
  })
  const productNav = productLinks.length ? productLinks : [
    {label: t('footer.prod_emmc'), href: '/products/series/emmc'},
    {label: t('footer.prod_ufs'), href: '/products/series/ufs'},
    {label: t('footer.prod_epop'), href: '/products/series/epop'},
    {label: t('footer.prod_auto'), href: '/products/series/automotive-ufs'},
    {label: t('footer.prod_ind'), href: '/products/series/automotive-industrial-emmc'}
  ]
  const solutionLinks = ([
    ['footer.sol_car', 'smart-car'],
    ['footer.sol_ipc', 'industrial-pc'],
    ['footer.sol_xr', 'xr-ar'],
    ['footer.sol_edge', 'ai-edge'],
    ['footer.sol_net', 'networking']
  ] as const).flatMap(([key, slug]) => {
    const app = appBySlug.get(slug)
    return app ? [{label: t(key), href: `/applications/${app.slug}`}] : []
  })
  const solutionNav = solutionLinks.length ? solutionLinks : [
    {label: t('footer.sol_car'), href: '/applications/smart-car'},
    {label: t('footer.sol_ipc'), href: '/applications/industrial-pc'},
    {label: t('footer.sol_xr'), href: '/applications/xr-ar'},
    {label: t('footer.sol_edge'), href: '/applications/ai-edge'},
    {label: t('footer.sol_net'), href: '/applications/networking'}
  ]
  const supportLinks = [
    {label: t('footer.doc_download', '规格书下载'), href: '/documents'},
    {label: t('footer.eng_service', '售后'), href: '/inquiry?topic=aftersales'},
    {label: t('footer.eng_consult', '选型与技术咨询'), href: '/inquiry?topic=consult'},
    {label: t('footer.eng_sample', '工程样品申请'), href: '/inquiry?topic=sample'},
    {label: t('footer.eng_apply', '在线申请样品 →'), href: '/inquiry'}
  ]

  return (
    /* 深色大气页脚：地球仪动态背景 + 海军蓝渐变兜底 + 品牌红顶线 */
    <footer className={`ts-site-footer relative bg-gradient-to-br from-[#0A1F44] via-[#0A1F44] to-[#061A3D] text-white overflow-hidden ${compact ? 'w-full h-full flex flex-col justify-between items-center' : ''}`}>
      {/* 品牌红顶线 */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#E60012] via-[#E60012]/40 to-transparent" aria-hidden="true"/>

      {/* 地球仪视频背景（静音循环；加载失败时退回海军蓝渐变兜底） */}
      <video
        ref={videoRef}
        id="footer-bg-video"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        data-src="/videos/footer-bg.mp4"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* 暗色遮罩：保证视频之上文字对比度 */}
      <div className="absolute inset-0 bg-[#061A3D]/70 pointer-events-none" aria-hidden="true"/>

      {/* 细微网格 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '44px 44px'
        }}
      />

      {/* CTA（仅首页传入）：整幅铺开，底部一条极细分隔线 */}
      {ctaBanner && (
        <div className="relative z-10 w-full border-b border-white/[0.08]">
          <div className="container mx-auto px-4 sm:px-6 max-w-7xl py-16 lg:py-20">{ctaBanner}</div>
        </div>
      )}

      {/* 页脚主体：全站统一扁平排版，直接铺在地球仪背景上 */}
      <div className="relative container mx-auto px-4 sm:px-6 z-10 w-full py-12 lg:py-14 max-w-7xl">
        <div className="relative">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* 品牌与资质区 */}
            <div className="col-span-2 lg:col-span-3">
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-[#E60012] text-base font-black text-white"
                >
                  IC
                </span>
                <div>
                  <h3 className="leading-none text-[22px] font-semibold tracking-normal text-white">
                    {displayBrand}
                  </h3>
                  <p className="text-[10px] tracking-widest text-white/50 uppercase font-semibold mt-1.5">EMBEDDED MEMORY SOLUTIONS</p>
                </div>
              </div>

              <p className="mt-4 mb-8 max-w-sm text-[15px] leading-relaxed text-white/70">
                {displayTagline}
              </p>

              {/* 联系方式只在后台真的填了值时才出现；审核与用户都需要能验证的有效联系渠道，
                  所以绝不用示例号码或别人的号码占位。 */}
              {(email || phone || address) && (
                <address className="mb-7 flex flex-col gap-2 text-[15px] not-italic leading-relaxed text-white/70">
                  {email && (
                    <a href={`mailto:${email}`} className="hover:text-white transition-colors">{email}</a>
                  )}
                  {phone && (
                    <a href={`tel:${phone}`} className="hover:text-white transition-colors">{phone}</a>
                  )}
                  {address && <span>{address}</span>}
                </address>
              )}

              {/* 只写可由公开标准核对的接口规范；体系认证类声明需运营主体提供证书后再补 */}
              <div className="mb-7 flex flex-col items-start gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider whitespace-nowrap text-cyan-400">{t('footer.spec_label')}</div>
                  <div className="mt-1 whitespace-nowrap text-sm font-medium text-white/75">JEDEC JESD84-B51 / JESD220 / JESD209</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider whitespace-nowrap text-cyan-400">{t('footer.temp_label')}</div>
                  <div className="mt-1 whitespace-nowrap text-sm font-medium text-white/75">-40°C ~ +85°C / +105°C</div>
                </div>
              </div>
            </div>

            {/* 导航列 1：产品中心 */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_products', '产品矩阵'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {productNav.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors no-underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 导航列 2：行业解决方案 */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_solutions', '行业方案'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {solutionNav.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors no-underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 导航列 3：技术支持（规格书下载 + 工程师服务入口） */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_support', '技术支持'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {supportLinks.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-3">
              {colTitle(t('footer.col_contact', '联系与询盘'))}
              <p className="mb-5 text-[15px] leading-relaxed text-white/55">
                {t('footer.contact_desc', '告诉我们您的应用场景、接口与容量需求，工程师将协助完成器件初选。')}
              </p>
              <Link
                href="/inquiry"
                className="w-full h-11 text-sm bg-[#E60012] hover:bg-[#CC0010] text-white font-medium rounded-md flex items-center justify-center transition-colors active:scale-[0.99]"
              >
                {t('footer.inquiry_btn', '在线选型咨询')}
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* 全局 E-E-A-T 权威合规背书栏 (Googlebot 信任信号与海外工程采购核心资质) */}
      <div className={`relative border-t border-white/10 bg-white/[0.02] w-full ${compact ? 'mt-auto' : ''}`}>
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-y-1.5 gap-x-6 text-[10px] sm:text-xs text-white/60">
            <div className="flex items-center gap-2 text-white/90 font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('footer.spec_bar', '接口遵循的 JEDEC 标准：')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] sm:text-[11px] text-white/70">
              {['eMMC 5.1 · JESD84-B51', 'UFS 3.1 · JESD220E', 'LPDDR4X · JESD209-4'].map(item => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 w-full">
        <div className={`container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-1 ${compact ? 'py-3 sm:py-3.5' : 'py-5 lg:py-7'}`}>
          <p className="text-[11px] lg:text-xs text-white/40 text-center md:text-left">
            {t('footer.rights', `Copyright © 2008-${new Date().getFullYear()} ${displayBrand} (IC Storage)`)}
          </p>
          <div className="flex items-center gap-4 text-[11px] lg:text-xs text-white/40">
            <Link href="/about" className="hover:text-white transition-colors">{t('footer.link_about')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/inquiry" className="hover:text-white transition-colors">{t('footer.link_contact')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/privacy" className="hover:text-white transition-colors">{t('footer.link_privacy')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/cookie-policy" className="hover:text-white transition-colors">{consentCopy(locale).policy}</Link>
            <span className="text-white/20">|</span>
            {/* 按钮不是链接：模板里未分层的 button{color:inherit} 会盖掉 Tailwind 的文字色，颜色交给 .footer-consent-button。 */}
            <button type="button" className="footer-consent-button" onClick={()=>window.dispatchEvent(new CustomEvent('ic:consent-open'))}>
              {consentCopy(locale).settings}
            </button>
            <span className="text-white/20">|</span>
            <Link href="/inquiry" className="hover:text-white transition-colors">{t('footer.link_spec')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/admin" className="hover:text-white transition-colors">{t('footer.link_admin')}</Link>
          </div>
        </div>
      </div>

      {/* 悬浮侧边工具条 (Floating Quick Tools) */}
      <QuickTools phone={phone}/>
    </footer>
  )
}

function QuickTools({phone}:{phone?:string|null}){
  const {t} = useI18n()
  const [showTop,setShowTop]=useState(false)
  const [modal,setModal]=useState<'phone'|null>(null)

  useEffect(()=>{
    const onScroll=()=>setShowTop(window.scrollY>300)
    window.addEventListener('scroll',onScroll,{passive:true})
    return()=>window.removeEventListener('scroll',onScroll)
  },[])

  return (
    <>
      <aside className="fixed right-4 bottom-6 lg:right-6 lg:bottom-12 z-40 flex flex-col items-end gap-3" aria-label={t('tools.service_label', '快捷服务工具')}>
        {/* WhatsApp 咨询：只在后台真的填了电话时才出现。没有号码就不显示按钮，
            更不能拿一个别人的号码当本站联系方式。 */}
        {phone && (
          <button
            type="button"
            onClick={()=>setModal('phone')}
            aria-label={t('tools.whatsapp', 'WhatsApp 在线咨询')}
            className="group relative h-11 w-11 rounded-full bg-[#25D366] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
          >
            <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
              {t('tools.whatsapp', 'WhatsApp 在线咨询')}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
          </button>
        )}

        {/* 回到顶部 */}
        {showTop && (
          <button
            type="button"
            onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
            aria-label={t('tools.top', '回到顶部')}
            className="group relative h-11 w-11 rounded-full bg-white border border-gray-200 text-gray-700 shadow-md hover:border-[#E60012] hover:text-[#E60012] hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
          >
            <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
              {t('tools.top', '回到顶部')}
            </span>
            <ArrowUp size={18}/>
          </button>
        )}
      </aside>

      {/* 电话咨询弹窗 */}
      {modal==='phone' && phone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-7 text-center text-gray-900">
            <button
              type="button"
              onClick={()=>setModal(null)}
              aria-label="Close"
              className="absolute top-3 right-3 h-8 w-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700"
            >
              <X size={18}/>
            </button>
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-50 text-[#E60012] mb-3">
              <Phone size={24}/>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">{t('tools.phone_title')}</h4>
            <p className="text-xs text-gray-500 mb-5">{t('tools.phone_desc')}</p>
            <div className="py-3 px-4 bg-gray-50 rounded-xl border border-gray-200 mb-5">
              <span className="text-xs text-gray-400 block mb-1">{t('tools.phone_hotline')}</span>
              <a href={`tel:${phone}`} className="text-xl sm:text-2xl font-bold text-[#07182D] hover:text-[#E60012] tracking-tight">
                {phone}
              </a>
            </div>
            <a
              href={`tel:${phone}`}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-full bg-[#E60012] hover:bg-[#CC0010] text-white font-semibold text-sm shadow-md shadow-red-500/25 transition-all"
            >
              <Phone size={16}/>
              <span>{t('tools.phone_call')}</span>
            </a>
          </div>
        </div>
      )}
    </>
  )
}
