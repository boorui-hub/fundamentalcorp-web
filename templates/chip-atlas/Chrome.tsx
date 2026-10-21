'use client'
import Link from 'next/link'
import type {SiteBuilder} from '@/payload-types'
import type {CatalogMenuData} from '../contracts'
import {NavigationItems} from '@/components/builder/NavigationItems'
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
  HardDrive,
  FileText,
  ShieldCheck,
  Wrench,
  BookOpen,
  Building2,
  Sparkles,
  Compass,
  DownloadCloud
} from 'lucide-react'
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
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null)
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
  const leaveTimerRef=useRef<NodeJS.Timeout | null>(null)

  // 5大一级菜单结构定义（支持从数据库 catalogMenu 动态渲染产品与方案）
  const dbSeriesItems: SubLink[] = catalogMenu?.series && catalogMenu.series.length > 0
    ? [
        ...catalogMenu.series.map(s => ({
          title: s.name,
          titleEn: s.name,
          titleVi: s.name,
          subtitle: s.description || (s.category === 'eMMC' ? '工业级/车规级 eMMC 5.1 / 4GB~256GB' : s.category === 'UFS' ? 'UFS 2.2 / 3.1 / 读写达 2100MB/s' : s.category === 'LPDDR' ? '低功耗 DRAM / 16~64Gbit' : '穿戴设备用 ePOP 集成存储'),
          subtitleEn: s.category === 'eMMC' ? 'AEC-Q100 / 4GB~256GB' : s.category === 'UFS' ? 'UFS 2.2 / 3.1 / High Speed' : s.category === 'LPDDR' ? 'LPDDR4x / LPDDR5' : 'ePOP SiP for wearables',
          href: `/products?category=${encodeURIComponent(s.slug || s.category)}`,
          badge: s.category === 'eMMC' ? '主流' : s.category === 'UFS' ? '高速' : s.category === 'LPDDR' ? '内存' : 'SiP'
        })),
      ].slice(0, 6)
    : [
        { title: 'eMMC', subtitle: '工业级/车规级 eMMC 5.1 / 4GB~256GB', subtitleEn: 'AEC-Q100 / 4GB~256GB', href: '/products?category=emmc', badge: '主流' },
        { title: 'UFS', subtitle: 'UFS 2.2 / 3.1 / 读写达 2100MB/s', subtitleEn: 'UFS 2.2 / 3.1 / High Speed', href: '/products?category=ufs', badge: '高速' },
        { title: 'eMCP', subtitle: 'LPDDR + eMMC 二合一微型封装', subtitleEn: 'LPDDR + eMMC 2-in-1', href: '/products?category=emcp' },
        { title: 'uMCP', subtitle: 'UFS + LPDDR4X 高性能高度集成', subtitleEn: 'UFS + LPDDR4X Combo', href: '/products?category=umcp' },
        { title: 'ePOP', subtitle: '贴片 CPU 上的超紧凑穿戴封装', subtitleEn: 'Ultra-compact Package', href: '/products?category=epop' }
      ]

  const dbAppItems: SubLink[] = catalogMenu?.applications && catalogMenu.applications.length > 0
    ? catalogMenu.applications.map(app => ({
        title: app.title,
        titleEn: app.eyebrow ? `${app.title} (${app.eyebrow})` : app.title,
        subtitle: app.headline || '高可靠嵌入式存储应用方案',
        subtitleEn: app.headline || 'Reliable Embedded Storage Architecture',
        href: `/applications/${app.slug}`,
        badge: app.industry ? app.industry.toUpperCase() : undefined
      }))
    : [
        { title: '汽车电子', titleEn: 'Automotive', subtitle: '智能座舱、ADAS、T-BOX 与行车记录仪', subtitleEn: 'Cockpit, ADAS & T-BOX', href: '/applications/smart-car', badge: 'AEC-Q100' },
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
            { title: 'LPDDR5', subtitle: '6400Mbps / 极低功耗旗舰首选', subtitleEn: '6400Mbps / Flagship LPDDR5', href: '/products?category=lpddr5', badge: '旗舰' },
            { title: 'LPDDR4X', subtitle: '能效极致平衡 / 智能座舱与终端', subtitleEn: 'High Energy Efficiency', href: '/products?category=lpddr4x' },
            { title: 'DDR4 / DDR3L', subtitle: '工业标准内存颗粒 / 宽温高可靠', subtitleEn: 'Industrial DDR Standard', href: '/products?category=ddr4' }
          ]
        },
        {
          category: 'NAND Flash',
          categoryEn: 'NAND Flash',
          categoryVi: 'NAND Flash',
          icon: HardDrive,
          items: [
            { title: 'SLC NAND', subtitle: '10万次长寿命 / 关键固件存储', subtitleEn: '100K Endurance Cycles', href: '/products?category=slc', badge: '高可靠' },
            { title: 'MLC NAND', subtitle: '工控级高可靠选型 / 均衡成本', subtitleEn: 'Industrial Durability', href: '/products?category=mlc' },
            { title: 'TLC NAND', subtitle: '高性价比 / 大容量数据存储', subtitleEn: 'High Density Storage', href: '/products?category=tlc' },
            { title: 'QLC NAND', subtitle: '超高集成度 / 边缘大容量归档', subtitleEn: 'Ultra-density Flash', href: '/products?category=qlc' }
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
            subtitle: '全系列官方 Datasheet 与封装引脚图纸',
            subtitleEn: 'Official Datasheets & Drawings',
            subtitleVi: 'Tài liệu thông số & bản vẽ đóng gói',
            href: '/products',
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
      href: '/#solutions',
      stageId: 'solutions',
      type: 'dropdown',
      dropdownItems: dbAppItems,
      quickLink: {
        label: '查看解决方案全景与选型建议',
        labelEn: 'Explore Full Industry Solutions',
        labelVi: 'Xem toàn bộ giải pháp ngành',
        href: '/#solutions',
        stageId: 'solutions'
      }
    },
    {
      id: 'tech_support',
      label: t('nav.tech_support', '技术与支持'),
      labelEn: 'Tech & Support',
      labelVi: 'Kỹ thuật & Hỗ trợ',
      href: '/#technology',
      stageId: 'technology',
      type: 'dropdown',
      dropdownItems: [
        { title: '选型指导', titleEn: 'Selection Guide', subtitle: '基于主控芯片平台与环境工况快速评估匹配', subtitleEn: 'SoC Platform & Temp Matching', href: '/#process', stageId: 'process' },
        { title: '硬件设计', titleEn: 'Hardware Design', subtitle: '封装走线阻抗匹配、电源滤波与信号完整性', subtitleEn: 'PCB Routing & Signal Integrity', href: '/#technology', stageId: 'technology' },
        { title: '驱动与固件支持', titleEn: 'Firmware & Drivers', subtitle: '自研 FTL 掉电保护、坏块平衡与主控固件优化', subtitleEn: 'Custom FTL & Power-loss Protection', href: '/#technology', stageId: 'technology' },
        { title: '兼容性测试', titleEn: 'Compatibility Testing', subtitle: '主流工业与车规芯片平台交叉验证与实测报告', subtitleEn: 'Cross-platform Validation', href: '/#process', stageId: 'process' },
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
      id: 'resources',
      label: t('nav.resources', '技术资源'),
      labelEn: 'Resources',
      labelVi: 'Tài nguyên',
      href: '/blog',
      type: 'dropdown',
      dropdownItems: [
        { title: '数据手册', titleEn: 'Datasheets', subtitle: '全系列官方芯片 Datasheet 与 PIN 引脚图', subtitleEn: 'Technical Specifications & Pinouts', href: '/products' },
        { title: '应用笔记', titleEn: 'Application Notes', subtitle: '硬件设计参考、走线建议与固件适配指南', subtitleEn: 'Reference Designs & Firmware Notes', href: '/blog' },
        { title: '技术白皮书', titleEn: 'Whitepapers', subtitle: '自研掉电保护技术架构与高低温耐久评测报告', subtitleEn: 'Power-Loss & Reliability Architecture', href: '/blog' },
        { title: '技术文章', titleEn: 'Technical Articles', subtitle: '嵌入式存储协议标准、寿命算法与选型实战分析', subtitleEn: 'Protocol Insights & Selection Guides', href: '/blog' },
        { title: '应用案例', titleEn: 'Case Studies', subtitle: '新能源汽车与工业物联标杆客户落地实测', subtitleEn: 'Customer Success & Field Validations', href: '/applications' }
      ],
      quickLink: {
        label: '访问芯存官方博客与深度洞察',
        labelEn: 'Visit IC Storage Blog & Insights',
        labelVi: 'Khám phá blog & bài viết chuyên sâu',
        href: '/blog'
      }
    },
    {
      id: 'about',
      label: t('nav.about', '关于我们'),
      labelEn: 'About Us',
      labelVi: 'Về chúng tôi',
      href: '/about',
      type: 'dropdown',
      dropdownItems: [
        { title: '公司简介', titleEn: 'Company Overview', subtitle: '专注高可靠嵌入式存储的创新研发与技术沉淀', subtitleEn: 'Mission, Milestones & Engineering Focus', href: '/about' },
        { title: '品牌与合作伙伴', titleEn: 'Partners & Ecosystem', subtitle: '携手全球主流主控厂商与工业链生态伙伴', subtitleEn: 'Tier-1 Silicon & Ecosystem Partners', href: '/about' },
        { title: '供应链与交付能力', titleEn: 'Supply Chain & Delivery', subtitle: '严选晶圆代工与封测伙伴，保障稳定长期供货', subtitleEn: 'Resilient Sourcing & Rapid Delivery', href: '/about' },
        { title: '质量管理', titleEn: 'Quality & Certifications', subtitle: 'AEC-Q100、ISO 9001 质量认证与零缺陷目标', subtitleEn: 'Zero-defect & Automotive Certifications', href: '/about' },
        { title: '联系方式', titleEn: 'Contact & Offices', subtitle: '北京、深圳研发中心与全球销售技术支持专线', subtitleEn: 'Global Support & Inquiry Desks', href: '/#cta', stageId: 'cta' }
      ],
      quickLink: {
        label: '提交产品咨询或预约工程技术交流',
        labelEn: 'Consult an FAE or Book a Tech Call',
        labelVi: 'Gửi yêu cầu tư vấn hoặc đặt hẹn FAE',
        href: '/inquiry'
      }
    }
  ]

  // 导航项与常用子项全语系映射表（确保中/英/越全端一致）
  const NAV_LABEL_MAP: Record<string, { en: string; vi: string }> = {
    '产品中心': { en: 'Products', vi: 'Sản phẩm' },
    '行业解决方案': { en: 'Solutions', vi: 'Giải pháp' },
    '技术与支持': { en: 'Tech & Support', vi: 'Kỹ thuật & Hỗ trợ' },
    '技术资源': { en: 'Resources', vi: 'Tài nguyên' },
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
        const stageId = href.startsWith('/#') ? href.replace('/#', '') : fallback?.stageId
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
    const dbProducts = catalogMenu?.featuredProducts || []

    // 1. 第一列：嵌入式存储系列（优先读取数据库中的系列）
    const seriesColItems = dbSeries.length > 0
      ? dbSeries.map(s => {
          let name = s.name
          if (locale === 'en') {
            name = s.category === 'eMMC' ? 'eMMC Flash Memory' : s.category === 'UFS' ? 'UFS High-Speed Flash' : `${s.name} Flash Storage`
          } else if (locale === 'vi') {
            name = s.category === 'eMMC' ? 'Bộ nhớ flash eMMC' : s.category === 'UFS' ? 'Bộ nhớ tốc độ cao UFS' : `Bộ nhớ flash ${s.name}`
          } else {
            name = s.category === 'eMMC' ? 'eMMC 闪存芯片' : s.category === 'UFS' ? 'UFS 高速存储芯片' : `${s.name} 存储芯片`
          }
          return { name, href: `/products?category=${encodeURIComponent(s.slug || s.category)}` }
        })
      : []

    const fallbackSeries = locale === 'en'
      ? [
          { name: 'eMCP Multi-Chip Package', href: '/products?category=emcp' },
          { name: 'uMCP High-Performance Combo', href: '/products?category=umcp' },
          { name: 'ePOP Wearable Storage', href: '/products?category=epop' }
        ]
      : locale === 'vi'
      ? [
          { name: 'Bộ nhớ kết hợp eMCP', href: '/products?category=emcp' },
          { name: 'Bộ nhớ hiệu năng cao uMCP', href: '/products?category=umcp' },
          { name: 'Bộ nhớ đeo thông minh ePOP', href: '/products?category=epop' }
        ]
      : [
          { name: 'eMCP 二合一微型存储', href: '/products?category=emcp' },
          { name: 'uMCP 高性能复合存储', href: '/products?category=umcp' },
          { name: 'ePOP 穿戴存储芯片', href: '/products?category=epop' }
        ]

    const col1Items = [...seriesColItems, ...fallbackSeries].slice(0, 5)

    // 2. 第二列：官方量产与车规料号（动态读取数据库中的真实产品型号）
    const col2Items = dbProducts.length > 0
      ? dbProducts.slice(0, 5).map(pr => {
          const mpn = pr.modelNumber || pr.name
          const cap = pr.capacity ? ` (${pr.capacity})` : ''
          const isAuto = pr.name.includes('车规') || pr.modelNumber?.includes('88A19') || pr.modelNumber?.includes('W2R')
          const tag = isAuto
            ? (locale === 'en' ? ' [Auto Grade 2]' : locale === 'vi' ? ' [Chuẩn xe hơi]' : ' [车规级]')
            : (locale === 'en' ? ' [Industrial]' : locale === 'vi' ? ' [Công nghiệp]' : ' [工业级]')
          return {
            name: `${mpn}${cap}${tag}`,
            href: `/products/${pr.slug}`
          }
        })
      : (locale === 'en'
          ? [
              { name: 'LPDDR5 Ultra-Low Power', href: '/products?category=lpddr5' },
              { name: 'LPDDR4X Energy-Efficient Series', href: '/products?category=lpddr4x' },
              { name: 'DDR4 / DDR3L Industrial Standard', href: '/products?category=ddr4' },
              { name: 'Wide-Temp DRAM ICs & Modules', href: '/products?category=ddr4' }
            ]
          : locale === 'vi'
          ? [
              { name: 'LPDDR5 Tiêu thụ điện cực thấp', href: '/products?category=lpddr5' },
              { name: 'Dòng LPDDR4X Tiết kiệm điện', href: '/products?category=lpddr4x' },
              { name: 'DDR4 / DDR3L Chuẩn công nghiệp', href: '/products?category=ddr4' },
              { name: 'Chip nhớ & Module dải nhiệt rộng', href: '/products?category=ddr4' }
            ]
          : [
              { name: 'LPDDR5 旗舰超低功耗内存', href: '/products?category=lpddr5' },
              { name: 'LPDDR4X 高能效比内存系列', href: '/products?category=lpddr4x' },
              { name: 'DDR4 / DDR3L 工业标准内存', href: '/products?category=ddr4' },
              { name: '工业宽温内存颗粒与模组', href: '/products?category=ddr4' }
            ]
        )

    const col2Title = dbProducts.length > 0
      ? (locale === 'en' ? 'Active Part Numbers (MPN)' : locale === 'vi' ? 'Mã sản phẩm thực tế (MPN)' : '官方量产与车规料号')
      : (locale === 'en' ? 'DRAM Memory' : locale === 'vi' ? 'Bộ nhớ DRAM' : 'DRAM 内存')

    // 3. 第三列：DRAM 与存储介质体系
    const col3Title = locale === 'en' ? 'Flash Media & DRAM' : locale === 'vi' ? 'Bộ nhớ DRAM & NAND' : 'DRAM 与存储介质'
    const col3Items = locale === 'en'
      ? [
          { name: 'LPDDR5 / LPDDR4X Low Power', href: '/products?category=lpddr5' },
          { name: 'SLC NAND 100K P/E Cycles', href: '/products?category=slc' },
          { name: 'MLC NAND Industrial Reliability', href: '/products?category=mlc' },
          { name: 'TLC NAND High Density Flash', href: '/products?category=tlc' },
          { name: 'QLC NAND Ultra-High Density', href: '/products?category=qlc' }
        ]
      : locale === 'vi'
      ? [
          { name: 'LPDDR5 / LPDDR4X Tiết kiệm điện', href: '/products?category=lpddr5' },
          { name: 'SLC NAND Độ bền 100K chu kỳ', href: '/products?category=slc' },
          { name: 'MLC NAND Tin cậy công nghiệp', href: '/products?category=mlc' },
          { name: 'TLC NAND Dung lượng lớn tối ưu', href: '/products?category=tlc' },
          { name: 'QLC NAND Mật độ siêu cao', href: '/products?category=qlc' }
        ]
      : [
          { name: 'LPDDR5 / LPDDR4X 超低功耗内存', href: '/products?category=lpddr5' },
          { name: 'SLC NAND 10万次长寿命闪存', href: '/products?category=slc' },
          { name: 'MLC NAND 工控高可靠闪存', href: '/products?category=mlc' },
          { name: 'TLC NAND 大容量高性价比闪存', href: '/products?category=tlc' },
          { name: 'QLC NAND 超高集成度闪存', href: '/products?category=qlc' }
        ]

    // 4. 第四列：选型与技术支持专区
    const col4Title = locale === 'en' ? 'Selection & Tech Support' : locale === 'vi' ? 'Lựa chọn & Hỗ trợ kỹ thuật' : '选型与技术支持'
    const col4Items = locale === 'en'
      ? [
          { name: 'Interactive Parametric Matrix ↗', href: '/#products', stageId: 'products' },
          { name: 'Official Datasheets (PDFs) ↗', href: '/products' },
          { name: 'Free Engineering Samples Request ↗', href: '/inquiry?topic=sample' },
          { name: 'Pinout & Package Drawings ↗', href: '/products' }
        ]
      : locale === 'vi'
      ? [
          { name: 'Ma trận chọn sản phẩm tương tác ↗', href: '/#products', stageId: 'products' },
          { name: 'Tài liệu thông số kỹ thuật (Datasheets) ↗', href: '/products' },
          { name: 'Đăng ký mẫu kỹ thuật miễn phí ↗', href: '/inquiry?topic=sample' },
          { name: 'Sơ đồ chân & Bản vẽ đóng gói ↗', href: '/products' }
        ]
      : [
          { name: '交互式产品选型矩阵 ↗', href: '/#products', stageId: 'products' },
          { name: '官方产品规格书 (Datasheets) ↗', href: '/products' },
          { name: '免费工程样品申请 ↗', href: '/inquiry?topic=sample' },
          { name: '芯片引脚定义与封装图纸 ↗', href: '/products' }
        ]

    const col1Title = locale === 'en' ? 'Embedded Storage' : locale === 'vi' ? 'Bộ nhớ nhúng' : '嵌入式存储'

    return {
      col1Title,
      col1Items,
      col2Title,
      col2Items,
      col3Title,
      col3Items,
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
          { name: 'Automotive Electronics (AEC-Q100)', href: '/applications/smart-car' },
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
          { name: 'Điện tử ô tô (AEC-Q100 Grade 2)', href: '/applications/smart-car' },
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
        { name: '汽车电子 (AEC-Q100 Grade 2)', href: '/applications/smart-car' },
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

  const getMegaResourcesData = () => {
    if (locale === 'en') {
      return {
        col1: [
          { name: 'Official Datasheets (PDFs)', href: '/products' },
          { name: 'Hardware Reference Designs & Notes', href: '/blog' },
          { name: 'Core Technology Whitepapers', href: '/blog' },
          { name: 'Package Drawings & Land Patterns', href: '/products' }
        ],
        col2: [
          { name: 'Industry Insights & Tech Articles', href: '/blog' },
          { name: 'Client Case Studies', href: '/applications' },
          { name: 'Storage Protocol Evolution Analysis', href: '/blog' },
          { name: 'Engineering Tech Blog', href: '/blog' }
        ],
        col3Title: 'Technical Resources Hub',
        col3: [
          { name: 'Visit Engineering Blog ↗', href: '/blog' },
          { name: 'Download Full Product Briefs ↗', href: '/products' },
          { name: 'Subscribe to Tech Newsletter ↗', href: '/blog' }
        ]
      }
    }
    if (locale === 'vi') {
      return {
        col1: [
          { name: 'Tài liệu thông số kỹ thuật (Datasheets)', href: '/products' },
          { name: 'Thiết kế tham chiếu & Ghi chú ứng dụng', href: '/blog' },
          { name: 'Sách trắng công nghệ cốt lõi', href: '/blog' },
          { name: 'Bản vẽ đóng gói & Khuyến nghị chân hàn', href: '/products' }
        ],
        col2: [
          { name: 'Bài viết kỹ thuật & Xu hướng ngành', href: '/blog' },
          { name: 'Các trường hợp ứng dụng thực tế', href: '/applications' },
          { name: 'Phân tích tiến trình chuẩn giao thức', href: '/blog' },
          { name: 'Chuyên mục Blog kỹ thuật chính thức', href: '/blog' }
        ],
        col3Title: 'Cổng tài nguyên kỹ thuật',
        col3: [
          { name: 'Truy cập Blog kỹ thuật chính thức ↗', href: '/blog' },
          { name: 'Tải toàn bộ tài liệu thông số ↗', href: '/products' },
          { name: 'Đăng ký nhận bản tin công nghệ ↗', href: '/blog' }
        ]
      }
    }
    return {
      col1: [
        { name: '数据手册 (Datasheets)', href: '/products' },
        { name: '硬件参考设计与应用笔记', href: '/blog' },
        { name: '核心技术白皮书 (Whitepapers)', href: '/blog' },
        { name: '封装图纸与焊盘推荐规范', href: '/products' }
      ],
      col2: [
        { name: '行业技术文章 (Tech Insights)', href: '/blog' },
        { name: '客户应用案例 (Case Studies)', href: '/applications' },
        { name: '嵌入式存储协议标准演进分析', href: '/blog' },
        { name: '官方技术博客专栏', href: '/blog' }
      ],
      col3Title: '技术资源通道',
      col3: [
        { name: '访问官方博客专栏 ↗', href: '/blog' },
        { name: '下载全系列官方规格书 ↗', href: '/products' },
        { name: '订阅芯存最新技术快讯 ↗', href: '/blog' }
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
    setActiveMenu(null)
  }, [path])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 15)
    update()
    window.addEventListener('scroll', update, {passive: true})
    return () => window.removeEventListener('scroll', update)
  }, [])

  // 鼠标移出防抖（避免菜单闪烁）
  const handleMouseEnter = (menuId: string) => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = null
    }
    setActiveMenu(menuId)
  }

  const handleMouseLeave = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current)
    leaveTimerRef.current = setTimeout(() => {
      setActiveMenu(null)
    }, 180)
  }

  // 点击外部和 ESC 关闭
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (search) {
          setSearch(false)
          searchButton.current?.focus()
        } else if (activeMenu) {
          setActiveMenu(null)
        } else if (open) {
          setOpen(false)
          menuButton.current?.focus()
        }
      }
    }
    const handleDocumentClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMenu(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('click', handleDocumentClick)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('click', handleDocumentClick)
    }
  }, [activeMenu, open, search])

  // 处理导航链接点击（支持首页单页 Stage 直达与多页路由）
  const handleLinkClick = (e: React.MouseEvent, targetHref: string, targetStageId?: string) => {
    setActiveMenu(null)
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
      onMouseLeave={handleMouseLeave}
      className="ts-header-wrap fixed left-0 right-0 top-0 z-50 bg-black/95 backdrop-blur-md border-b border-neutral-900 transition-colors"
      style={{ fontFamily: 'Arial, Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "WenQuanYi Micro Hei", sans-serif' }}
    >
      {/* 顶部主导航栏（纯黑底色、高质感无边框全宽，1:1 复刻 FPT 参考图片设计） */}
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
        
        {/* 左侧品牌 Logo */}
        <Link
          href="/"
          onClick={(e) => handleLinkClick(e, '/', 'hero')}
          className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          aria-label={`${displayBrand} 首页`}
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

        {/* 中间 5 个一级菜单 + 联系工程师（自适应屏幕宽度与字号，防止换行） */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-8 2xl:gap-10 shrink-0 whitespace-nowrap" aria-label="主导航">
          {effectiveNavItems.map((item) => {
            const isCurrentActive = isHome
              ? (item.stageId ? activeStageId === item.stageId : false)
              : (item.href !== '/' && path.startsWith(item.href))
            const isOpen = activeMenu === item.id

            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => handleMouseEnter(item.id)}
              >
                <button
                  type="button"
                  onClick={() => setActiveMenu(isOpen ? null : item.id)}
                  className={`flex items-center gap-1 py-2 text-[14px] xl:text-[16px] 2xl:text-[18px] font-normal leading-[24px] tracking-normal transition-colors focus:outline-none ${
                    isOpen || isCurrentActive
                      ? 'text-[#f37021]'
                      : 'text-white hover:text-[#f37021]'
                  }`}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                >
                  <span>{resolveNavLabel(item)}</span>
                  <ChevronDown
                    size={12}
                    strokeWidth={2}
                    className={`transition-transform duration-200 ${
                      isOpen
                        ? 'rotate-180 text-[#f37021]'
                        : isCurrentActive
                        ? 'text-[#f37021]'
                        : 'text-white/80'
                    }`}
                  />
                </button>
              </div>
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
              setActiveMenu(null)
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
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-controls="ts-mobile-navigation"
            aria-expanded={open}
            onClick={() => {
              setOpen(!open)
              setSearch(false)
              setActiveMenu(null)
            }}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 桌面端全宽纯黑下拉菜单面板（1:1 复刻参考图片多列粗体无边框文本设计） */}
      {/* ============================================================== */}
      {activeMenu && (
        <div
          className="hidden lg:block absolute left-0 right-0 top-full w-full bg-black border-b border-neutral-900 shadow-2xl z-50 animate-in fade-in duration-150"
          onMouseEnter={() => {
            if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current)
          }}
          onMouseLeave={handleMouseLeave}
        >
          <div className="max-w-[1440px] mx-auto px-8 lg:px-14 py-12">
            
            {/* 1. 关于我们 (1:1 对标用户参考图片中的 3 列纯文本布局与字体) */}
            {activeMenu === 'about' && (() => {
              const aboutData = getMegaAboutData()
              return (
                <div className="grid grid-cols-3 gap-16">
                  <div className="space-y-4">
                    {aboutData.col1.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {aboutData.col2.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <Link
                      href="/about"
                      onClick={(e) => handleLinkClick(e, '/about')}
                      className="flex items-center gap-1.5 text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                    >
                      <span>{aboutData.col3Title}</span>
                      <ChevronDown size={14} className="text-white/60" />
                    </Link>
                    {aboutData.col3.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* 2. 产品中心 Mega Menu（4 栏纯文本高雅排版） */}
            {activeMenu === 'products' && (() => {
              const productsData = getMegaProductsData()
              return (
                <div className="grid grid-cols-4 gap-12">
                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-white mb-2">
                      <span>{productsData.col1Title}</span>
                      <ChevronDown size={14} className="text-white/60" />
                    </div>
                    {productsData.col1Items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-white mb-2">
                      <span>{productsData.col2Title}</span>
                      <ChevronDown size={14} className="text-white/60" />
                    </div>
                    {productsData.col2Items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-white mb-2">
                      <span>{productsData.col3Title}</span>
                      <ChevronDown size={14} className="text-white/60" />
                    </div>
                    {productsData.col3Items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-[#f37021] mb-2">
                      <span>{productsData.col4Title}</span>
                      <ArrowRight size={14} />
                    </div>
                    {productsData.col4Items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* 3. 行业解决方案 */}
            {activeMenu === 'solutions' && (() => {
              const solutionsData = getMegaSolutionsData()
              return (
                <div className="grid grid-cols-3 gap-16">
                  <div className="space-y-4">
                    {solutionsData.col1.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {solutionsData.col2.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-[#f37021] mb-2">
                      <span>{solutionsData.col3Title}</span>
                      <ArrowRight size={14} />
                    </div>
                    {solutionsData.col3.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* 4. 技术与支持 */}
            {activeMenu === 'tech_support' && (() => {
              const techData = getMegaTechSupportData()
              return (
                <div className="grid grid-cols-3 gap-16">
                  <div className="space-y-4">
                    {techData.col1.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {techData.col2.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-[#f37021] mb-2">
                      <span>{techData.col3Title}</span>
                      <ArrowRight size={14} />
                    </div>
                    {techData.col3.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href, item.stageId)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* 5. 技术资源 */}
            {activeMenu === 'resources' && (() => {
              const resourcesData = getMegaResourcesData()
              return (
                <div className="grid grid-cols-3 gap-16">
                  <div className="space-y-4">
                    {resourcesData.col1.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {resourcesData.col2.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-1.5 text-[15.5px] font-semibold text-[#f37021] mb-2">
                      <span>{resourcesData.col3Title}</span>
                      <ArrowRight size={14} />
                    </div>
                    {resourcesData.col3.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="block text-[15.5px] font-medium text-white hover:text-[#f37021] transition-colors leading-relaxed"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })()}

          </div>
        </div>
      )}

      {/* 站内搜索弹出框（全宽深色系） */}
      {search && (
        <div className="w-full bg-black/98 border-b border-white/15 py-8 px-6 sm:px-12 animate-in fade-in duration-150">
          <form id="ts-site-search" role="search" action="/products" className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 border-b-2 border-white/30 focus-within:border-[#E60012] py-2 transition-colors">
              <Search size={22} className="text-white/50" />
              <input
                id="nav-product-search"
                name="q"
                placeholder={t('nav.search_placeholder', '搜索存储产品、接口或应用场景...')}
                autoFocus
                className="w-full bg-transparent border-none text-base sm:text-lg text-white placeholder-white/30 focus:outline-none"
              />
              <button
                type="submit"
                className="text-xs uppercase font-bold tracking-wider px-4 py-1.5 rounded bg-[#E60012] hover:bg-[#CC0010] text-white transition-colors"
              >
                {t('nav.search_btn', '搜索')}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/50">
              <span>{t('nav.hot_searches', '热门搜索：')}</span>
              {['eMMC 5.1', 'UFS 3.1', 'LPDDR5', '车规级存储', '工控机', 'AEC-Q100'].map((tag) => (
                <Link
                  key={tag}
                  href={`/products?q=${encodeURIComponent(tag)}`}
                  onClick={() => setSearch(false)}
                  className="text-white/70 hover:text-[#E60012] underline decoration-white/20 transition-colors"
                >
                  {tag}
                </Link>
              ))}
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

          <form action="/products" className="mb-5">
            <div className="flex items-center gap-2 border border-white/20 rounded-lg px-3 py-2 bg-white/5">
              <Search size={16} className="text-white/50" />
              <input
                name="q"
                placeholder={t('nav.search_placeholder', '搜索存储产品...')}
                className="w-full bg-transparent border-none text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>
          </form>

          {/* 移动端手风琴菜单 */}
          <div className="space-y-2">
            {effectiveNavItems.map((item) => {
              const isExpanded = mobileExpanded === item.id
              return (
                <div key={item.id} className="border-b border-white/10 pb-2">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(isExpanded ? null : item.id)}
                    className="w-full flex items-center justify-between py-2.5 text-left text-sm font-medium text-white/90 hover:text-[#E60012] transition-colors"
                  >
                    <span>{resolveNavLabel(item)}</span>
                    <ChevronDown
                      size={16}
                      className={`text-white/40 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#E60012]' : ''}`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="pt-2 pb-3 pl-3 space-y-2.5 text-xs text-white/70">
                      {item.id === 'products' ? (() => {
                        const pData = getMegaProductsData()
                        return (
                          <>
                            <div className="text-[11px] font-bold text-[#E60012] uppercase">{pData.col1Title}</div>
                            {pData.col1Items.map((sub) => (
                              <Link key={sub.name} href={sub.href} onClick={(e) => handleLinkClick(e, sub.href)} className="block py-1 hover:text-[#E60012]">
                                {sub.name}
                              </Link>
                            ))}
                            <div className="text-[11px] font-bold text-[#E60012] uppercase pt-2">{pData.col2Title}</div>
                            {pData.col2Items.map((sub) => (
                              <Link key={sub.name} href={sub.href} onClick={(e) => handleLinkClick(e, sub.href)} className="block py-1 hover:text-[#E60012]">
                                {sub.name}
                              </Link>
                            ))}
                            <div className="text-[11px] font-bold text-[#E60012] uppercase pt-2">{pData.col4Title}</div>
                            {pData.col4Items.map((sub) => (
                              <Link key={sub.name} href={sub.href} onClick={(e) => handleLinkClick(e, sub.href, sub.stageId)} className="block py-1 text-[#E60012]">
                                {sub.name}
                              </Link>
                            ))}
                          </>
                        )
                      })() : (
                        item.dropdownItems?.map((sub) => {
                          const displayTitle = locale === 'en' ? (sub.titleEn || sub.title) : locale === 'vi' ? (sub.titleVi || sub.title) : sub.title
                          const displaySubtitle = locale === 'en' ? (sub.subtitleEn || sub.subtitle) : locale === 'vi' ? (sub.subtitleVi || sub.subtitle) : sub.subtitle
                          return (
                            <Link
                              key={sub.title}
                              href={sub.href}
                              onClick={(e) => handleLinkClick(e, sub.href, sub.stageId)}
                              className="block py-1 hover:text-[#E60012] transition-colors"
                            >
                              <div className="text-white/90 font-medium">{displayTitle}</div>
                              {displaySubtitle && <div className="text-[10.5px] text-white/40 mt-0.5">{displaySubtitle}</div>}
                            </Link>
                          )
                        })
                      )}
                    </div>
                  )}
                </div>
              )
            })}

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
  email='biz@thundersoft.com',
  phone='(+86) 010-62662686',
  address='北京市海淀区中关村技术创新中心',
  compact=false,
  ctaBanner
}:{
  brand?:string
  tagline?:string
  email?:string|null
  phone?:string|null
  address?:string|null
  compact?:boolean
  ctaBanner?:React.ReactNode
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
    const tryPlay = () => {
      video.play().catch(()=>{})
    }
    tryPlay()
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        tryPlay()
      } else {
        video.pause()
      }
    }, { rootMargin: '200px' })
    observer.observe(video)

    const onUserInteract = () => {
      tryPlay()
      window.removeEventListener('scroll', onUserInteract)
      window.removeEventListener('click', onUserInteract)
      window.removeEventListener('touchstart', onUserInteract)
    }
    window.addEventListener('scroll', onUserInteract, { passive: true })
    window.addEventListener('click', onUserInteract, { passive: true })
    const handleStageActive = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail?.id === 'footer') {
        tryPlay()
      }
    }
    window.addEventListener('stage:active', handleStageActive)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onUserInteract)
      window.removeEventListener('click', onUserInteract)
      window.removeEventListener('touchstart', onUserInteract)
      window.removeEventListener('stage:active', handleStageActive)
    }
  },[])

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
        data-src="https://t-web.oss-cn-beijing.aliyuncs.com/ts-cn/thunderworld-2026/videos/footer-bg.mp4"
        poster="https://t-web.oss-cn-beijing.aliyuncs.com/ts-cn/thunderworld-2026/videos/footer-poster.webp"
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        src="/videos/footer-bg.mp4"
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

      {/* 液态玻璃主容器：整块 footer 内容浮在半透明玻璃卡片上 */}
      <div className={`relative container mx-auto px-4 sm:px-6 z-10 w-full ${compact ? 'py-2 max-w-7xl flex flex-col justify-center my-auto' : 'py-10 lg:py-20'}`}>
        {/* 如果传入了整合的 CTA 呼叫横幅，置于最顶层 */}
        {ctaBanner}

        <div className={`footer-glass relative rounded-2xl ${compact ? 'p-7 sm:p-8 lg:p-9 bg-[#0A1224]/90 border border-slate-700/60 backdrop-blur-xl shadow-2xl' : 'rounded-3xl px-5 py-8 sm:px-10 lg:px-14 lg:py-14'}`}>
          {/* Subtle slate rivets along top and bottom borders matching Image 1 */}
          {compact && (
            <>
              <div className="absolute -top-1 left-8 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />
              <div className="absolute -top-1 left-1/4 w-1.5 h-1.5 rounded-full bg-slate-600/40 border border-slate-500/30 pointer-events-none hidden sm:block" />
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />
              <div className="absolute -top-1 right-1/4 w-1.5 h-1.5 rounded-full bg-slate-600/40 border border-slate-500/30 pointer-events-none hidden sm:block" />
              <div className="absolute -top-1 right-8 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />

              <div className="absolute -bottom-1 left-8 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />
              <div className="absolute -bottom-1 left-1/4 w-1.5 h-1.5 rounded-full bg-slate-600/40 border border-slate-500/30 pointer-events-none hidden sm:block" />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />
              <div className="absolute -bottom-1 right-1/4 w-1.5 h-1.5 rounded-full bg-slate-600/40 border border-slate-500/30 pointer-events-none hidden sm:block" />
              <div className="absolute -bottom-1 right-8 w-1.5 h-1.5 rounded-full bg-slate-600/60 border border-slate-500/40 pointer-events-none" />
            </>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* 品牌与资质区 */}
            <div className="col-span-2 lg:col-span-3">
              <div className="flex items-center gap-3 mb-3">
                <span className="flex items-center justify-center font-black text-base w-10 h-10 rounded-full bg-[#E60012] text-white shadow-lg shadow-red-500/30 flex-shrink-0">
                  IC
                </span>
                <div>
                  <h3 className="text-xl font-bold tracking-wider leading-none text-white">{displayBrand}</h3>
                  <p className="text-[10px] tracking-widest text-white/50 uppercase font-semibold mt-1.5">EMBEDDED MEMORY SOLUTIONS</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-sm mb-4 mt-2">
                {displayTagline}
              </p>

              {/* 技术架构与车规资质徽章 */}
              <div className="inline-flex items-center gap-3.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 mb-4 whitespace-nowrap">
                <div>
                  <div className="text-[10px] text-white/40 uppercase tracking-wider whitespace-nowrap">{t('footer.cert_label')}</div>
                  <div className="text-xs font-bold text-[#E60012] tracking-wide whitespace-nowrap">ISO26262 / AEC-Q100</div>
                </div>
                <div className="h-6 w-px bg-white/10"/>
                <div>
                  <div className="text-[10px] text-white/40 uppercase tracking-wider whitespace-nowrap">{t('footer.qa_label')}</div>
                  <div className="text-xs font-bold text-white tracking-wide whitespace-nowrap">{t('footer.qa_val')}</div>
                </div>
              </div>

              {/* 社交账号汇总 */}
              <div className="flex items-center gap-2">
                {[
                  {name: locale === 'zh' ? '微信' : 'WeChat', icon:'💬'},
                  {name: 'LinkedIn', icon:'in'},
                  {name: 'Bilibili', icon:'📺'},
                  {name: locale === 'zh' ? '微博' : 'Weibo', icon:'🌐'}
                ].map((item)=>(
                  <Link
                    key={item.name}
                    href="/inquiry"
                    aria-label={item.name}
                    className="h-8 w-8 rounded-full border border-white/20 hover:border-[#E60012] hover:bg-[#E60012] text-white/80 hover:text-white flex items-center justify-center text-xs transition-all duration-200 backdrop-blur-sm"
                  >
                    <span>{item.icon}</span>
                  </Link>
                ))}
              </div>

              {!compact && (
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white transition-colors mt-3"
                >
                  <span>{t('footer.social_all')}</span>
                  <span>→</span>
                </Link>
              )}
            </div>

            {/* 导航列 1：产品中心 */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] lg:text-sm font-semibold tracking-wider text-white mb-3">
                <span className="inline-block h-3.5 w-[3px] rounded-full bg-[#E60012]" aria-hidden="true"/>
                {t('footer.col_products', '产品矩阵')}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/60">
                <li><Link href="/products?category=eMMC" className="hover:text-white transition-colors no-underline">{t('footer.prod_emmc')}</Link></li>
                <li><Link href="/products?category=UFS" className="hover:text-white transition-colors no-underline">{t('footer.prod_ufs')}</Link></li>
                <li><Link href="/products?category=epop" className="hover:text-white transition-colors no-underline">{t('footer.prod_epop')}</Link></li>
                <li><Link href="/products" className="hover:text-white transition-colors no-underline">{t('footer.prod_auto')}</Link></li>
                <li><Link href="/products" className="hover:text-white transition-colors no-underline">{t('footer.prod_ind')}</Link></li>
              </ul>
            </div>

            {/* 导航列 2：行业解决方案 */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] lg:text-sm font-semibold tracking-wider text-white mb-3">
                <span className="inline-block h-3.5 w-[3px] rounded-full bg-[#E60012]" aria-hidden="true"/>
                {t('footer.col_solutions', '行业方案')}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/60">
                <li><Link href="/applications/smart-car" className="hover:text-white transition-colors no-underline">{t('footer.sol_car')}</Link></li>
                <li><Link href="/applications/industrial-pc" className="hover:text-white transition-colors no-underline">{t('footer.sol_ipc')}</Link></li>
                <li><Link href="/applications/xr-ar" className="hover:text-white transition-colors no-underline">{t('footer.sol_xr')}</Link></li>
                <li><Link href="/applications" className="hover:text-white transition-colors no-underline">{t('footer.sol_edge')}</Link></li>
                <li><Link href="/applications" className="hover:text-white transition-colors no-underline">{t('footer.sol_net')}</Link></li>
              </ul>
            </div>

            {/* 导航列 3：联系工程师 */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] lg:text-sm font-semibold tracking-wider text-white mb-3">
                <span className="inline-block h-3.5 w-[3px] rounded-full bg-[#E60012]" aria-hidden="true"/>
                {t('footer.col_engineers', '联系工程师')}
              </h4>
              {compact ? (
                <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/60">
                  <li><Link href="/inquiry?topic=aftersales" className="hover:text-white transition-colors">{t('footer.eng_service', '售后')}</Link></li>
                  <li><Link href="/inquiry?topic=consult" className="hover:text-white transition-colors">{t('footer.eng_consult', '选型与技术咨询')}</Link></li>
                  <li><Link href="/inquiry?topic=sample" className="hover:text-white transition-colors">{t('footer.eng_sample', '工程样品申请')}</Link></li>
                  <li><Link href="/inquiry" className="hover:text-white transition-colors">{t('footer.eng_apply', '在线申请样品 →')}</Link></li>
                </ul>
              ) : (
                <div className="space-y-3 text-[13px] text-white/70">
                  <div>
                    <div className="text-[11px] text-white/40 mb-0.5">{t('footer.phone_label')}</div>
                    <div className="text-white/90 font-medium">{phone}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-white/40 mb-0.5">{t('footer.tech_consult')}</div>
                    <a href={`mailto:${email}`} className="text-white/85 hover:text-white transition-colors break-all">
                      {email}
                    </a>
                  </div>
                  <div>
                    <div className="text-[11px] text-white/40 mb-0.5">{t('footer.sample_support')}</div>
                    <Link href="/inquiry" className="text-white/85 hover:text-white transition-colors">
                      {t('footer.apply_sample')}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 导航列 4：订阅资讯 */}
            <div className="col-span-2 lg:col-span-3">
              <h4 className="flex items-center gap-2 text-[13px] lg:text-sm font-semibold tracking-wider text-white mb-3">
                <span className="inline-block h-3.5 w-[3px] rounded-full bg-[#E60012]" aria-hidden="true"/>
                {t('footer.sub_title', '订阅资讯')}
              </h4>
              <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed mb-3">
                {t('footer.sub_desc', '欢迎订阅芯存科技产品与技术资讯，获取最新的选型指南与白皮书。')}
              </p>
              <div className="space-y-2">
                <input
                  type="email"
                  placeholder={t('footer.email_ph', '请输入您的邮箱 *')}
                  className="w-full h-9 text-xs px-3 rounded-md border border-white/15 bg-white/[0.08] text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#E60012] transition-all"
                />
                <Link
                  href="/inquiry"
                  className="w-full h-9 text-xs bg-[#E60012] hover:bg-[#CC0010] text-white font-medium rounded-md flex items-center justify-center transition-colors shadow-lg shadow-red-500/25 active:scale-[0.99]"
                >
                  {t('footer.inquiry_btn', '在线选型咨询')}
                </Link>
              </div>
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
              <span>{locale === 'zh' ? '国际半导体制造与质量合规认证：' : 'International Semiconductor Standards & Certifications:'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] sm:text-[11px] text-white/70">
              <span className="hover:text-sky-300 transition-colors">✓ IATF 16949 Automotive Certified</span>
              <span className="hover:text-sky-300 transition-colors">✓ ISO 9001:2015 / ISO 14001</span>
              <span className="hover:text-sky-300 transition-colors">✓ AEC-Q100 Grade 2/3 Qualified</span>
              <span className="hover:text-sky-300 transition-colors">✓ RoHS & REACH Compliant</span>
              <span className="hover:text-sky-300 transition-colors">✓ JEDEC JESD84-B51 / JESD220 Standard</span>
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
            <Link href="/privacy" className="hover:text-white transition-colors">{t('footer.link_privacy')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/inquiry" className="hover:text-white transition-colors">{t('footer.link_spec')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/admin" className="hover:text-white transition-colors">{t('footer.link_admin')}</Link>
            <span className="text-white/20">|</span>
            <span className="text-white/40">{locale === 'zh' ? '京ICP备11027407号-1' : 'ICP No. 11027407-1'}</span>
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
  const [modal,setModal]=useState<'wechat'|'phone'|null>(null)

  useEffect(()=>{
    const onScroll=()=>setShowTop(window.scrollY>300)
    window.addEventListener('scroll',onScroll,{passive:true})
    return()=>window.removeEventListener('scroll',onScroll)
  },[])

  return (
    <>
      <aside className="fixed right-4 bottom-6 lg:right-6 lg:bottom-12 z-40 flex flex-col items-end gap-3" aria-label={t('tools.service_label', '快捷服务工具')}>
        {/* 微信咨询 */}
        <button
          type="button"
          onClick={()=>setModal('wechat')}
          aria-label={t('tools.wechat', '微信扫码咨询')}
          className="group relative h-11 w-11 rounded-full bg-[#07C160] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
        >
          <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
            {t('tools.wechat', '微信扫码咨询')}
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.5 4C5.36 4 2 6.91 2 10.5c0 2.05 1.13 3.86 2.88 5.04L4 18l2.62-1.4c.83.27 1.74.42 2.69.42.21 0 .42-.01.63-.02C9.83 16.42 10 15.73 10 15c0-3.31 2.91-6.07 6.7-6.43C15.69 5.94 12.91 4 9.5 4zM7 9.5a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2z"/>
            <path d="M22 15.5c0-2.93-2.91-5.5-6.5-5.5S9 12.57 9 15.5c0 2.93 2.91 5.5 6.5 5.5.71 0 1.39-.12 2.02-.32L20 22l-.7-1.96c1.69-.99 2.7-2.62 2.7-4.54zM13.5 15a.75.75 0 110-1.5.75.75 0 010 1.5zm4 0a.75.75 0 110-1.5.75.75 0 010 1.5z"/>
          </svg>
        </button>

        {/* 电话咨询 */}
        <button
          type="button"
          onClick={()=>setModal('phone')}
          aria-label={t('tools.phone', '专属顾问电话')}
          className="group relative h-11 w-11 rounded-full bg-[#E60012] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
        >
          <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
            {t('tools.phone', '专属顾问电话')}
          </span>
          <Phone size={19}/>
        </button>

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

      {/* 微信二维码弹窗 */}
      {modal==='wechat' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-xs w-full p-6 text-center text-gray-900">
            <button
              type="button"
              onClick={()=>setModal(null)}
              aria-label="Close"
              className="absolute top-3 right-3 h-8 w-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700"
            >
              <X size={18}/>
            </button>
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-[#07C160]/10 text-[#07C160] mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9.5 4C5.36 4 2 6.91 2 10.5c0 2.05 1.13 3.86 2.88 5.04L4 18l2.62-1.4c.83.27 1.74.42 2.69.42.21 0 .42-.01.63-.02C9.83 16.42 10 15.73 10 15c0-3.31 2.91-6.07 6.7-6.43C15.69 5.94 12.91 4 9.5 4zM7 9.5a1 1 0 110-2 1 1 0 010 2zm5 0a1 1 0 110-2 1 1 0 010 2z"/>
              </svg>
            </div>
            <h4 className="text-base font-bold text-gray-900 mb-1">{t('tools.wechat_title')}</h4>
            <p className="text-xs text-gray-500 mb-4">{t('tools.wechat_desc')}</p>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 mb-3 flex items-center justify-center">
              {/* 二维码示意 */}
              <div className="w-40 h-40 bg-white border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center p-2 text-center">
                <div className="grid grid-cols-5 gap-1.5 opacity-80 mb-2">
                  {Array.from({length:25}).map((_,i)=>(
                    <div key={i} className={`w-2 h-2 rounded-[2px] ${i%2===0||i%3===0?'bg-gray-800':'bg-transparent'}`}/>
                  ))}
                </div>
                <span className="text-[10px] text-gray-500">IC Storage QR</span>
              </div>
            </div>
            <p className="text-[11px] text-gray-400">{t('tools.service_time')}</p>
          </div>
        </div>
      )}

      {/* 电话咨询弹窗 */}
      {modal==='phone' && (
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
              <a href={`tel:${phone||'010-62662686'}`} className="text-xl sm:text-2xl font-bold text-[#07182D] hover:text-[#E60012] tracking-tight">
                {phone||'+86 010-62662686'}
              </a>
            </div>
            <a
              href={`tel:${phone||'010-62662686'}`}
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
