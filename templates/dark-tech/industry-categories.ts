import type { Locale } from './i18n'

export interface LocalizedCopy {
  zh: string
  en: string
  vi: string
}

export interface IndustryCategory {
  id: string
  slug: string
  label: LocalizedCopy
  solution: LocalizedCopy
  description?: LocalizedCopy
  image: string
  imageAlt?: LocalizedCopy
  /* CMS 配图缺失时的兜底说明；三语齐全，避免英文站回落到中文 alt。 */
  fallbackAlt?: LocalizedCopy
  /* 与 CMS 应用共用 slug、但需要独立配图时置为 true。 */
  useOwnImage?: boolean
  /* 通栏横幅（如 3.6:1）在卡片框内必然横向裁切：指定保留哪一侧画面。 */
  imagePosition?: 'left' | 'center' | 'right'
  /* 覆盖 next/image 的 sizes：cover 会把宽幅图放大到框宽的 2.7 倍，默认值会让优化器交付过小的图。 */
  sizes?: string
}

/* 类目取自行业分类清单，按展示顺序排列；slug 指向已有应用详情页。 */
export const INDUSTRY_CATEGORIES: IndustryCategory[] = [
  {
    id: 'mobile-devices',
    slug: 'tablet',
    label: { zh: '移动终端', en: 'Mobile Devices', vi: 'Thiết bị di động' },
    solution: {
      zh: '移动终端嵌入式存储方案',
      en: 'Embedded Storage for Mobile Devices',
      vi: 'Giải pháp lưu trữ nhúng cho thiết bị di động'
    },
    description: {
      zh: '面向智能手机、平板与便携终端，在系统启动、应用加载与多媒体读写之间平衡容量、功耗与封装尺寸。',
      en: 'For smartphones, tablets and portable terminals, balancing capacity, power and package size across boot, app loading and multimedia workloads.',
      vi: 'Dành cho điện thoại thông minh, máy tính bảng và thiết bị di động, cân bằng dung lượng, điện năng và kích thước đóng gói giữa khởi động, tải ứng dụng và đọc ghi đa phương tiện.'
    },
    image: '/images/industry/tablet.png'
  },
  {
    id: 'feature-devices',
    slug: 'consumer',
    label: { zh: '功能设备', en: 'Feature Devices', vi: 'Thiết bị chức năng' },
    solution: {
      zh: '低功耗功能设备存储方案',
      en: 'Low-Power Storage for Feature Devices',
      vi: 'Lưu trữ tiết kiệm điện cho thiết bị chức năng'
    },
    description: {
      zh: '面向功能手机、POS、便携音频与低功耗嵌入式终端，以 SPI NAND / eMMC 支撑快速启动、配置保存与长期稳定运行。',
      en: 'For feature phones, POS terminals, portable audio and low-power embedded devices, SPI NAND / eMMC support fast boot, configuration storage and long-term reliability.',
      vi: 'Dành cho điện thoại phổ thông, POS, thiết bị âm thanh di động và thiết bị nhúng tiêu thụ điện thấp; SPI NAND / eMMC đáp ứng khởi động nhanh, lưu cấu hình và vận hành ổn định lâu dài.'
    },
    image: '/images/industry/circuit.jpg',
    fallbackAlt: {
      zh: 'POS 收银终端与手持数据采集器围绕 SPI NAND 芯片组网',
      en: 'POS terminals and handheld collectors built around SPI NAND',
      vi: 'Máy POS và thiết bị cầm tay dùng chip SPI NAND'
    }
  },
  {
    id: 'smart-home',
    slug: 'smart-home',
    label: { zh: '智能家居', en: 'Smart Home', vi: 'Nhà thông minh' },
    solution: {
      zh: '智能家居与家庭中控存储方案',
      en: 'Storage for Smart Home & Control Hubs',
      vi: 'Lưu trữ cho nhà thông minh & trung tâm điều khiển'
    },
    image: '/images/industry/smart-home.jpg'
  },
  {
    id: 'wearables',
    slug: 'watch',
    label: { zh: '智能穿戴', en: 'Wearables', vi: 'Thiết bị đeo' },
    solution: {
      zh: '超薄穿戴与智能手表存储方案',
      en: 'Storage for Ultra-Slim Wearables & Smartwatches',
      vi: 'Lưu trữ cho thiết bị đeo siêu mỏng & đồng hồ thông minh'
    },
    image: '/images/industry/watch.png'
  },
  {
    id: 'networking',
    slug: 'networking',
    label: { zh: '网通设备', en: 'Networking', vi: 'Thiết bị mạng' },
    solution: {
      zh: '网通设备与边缘网关存储方案',
      en: 'Storage for Networking & Edge Gateways',
      vi: 'Lưu trữ cho thiết bị mạng & gateway biên'
    },
    image: '/images/industry/networking.jpg'
  },
  {
    id: 'commercial-electronics',
    slug: 'tablet',
    label: { zh: '商业电子', en: 'Commercial Electronics', vi: 'Điện tử thương mại' },
    solution: {
      zh: '商用显示与自助终端存储方案',
      en: 'Storage for Commercial Displays & Terminals',
      vi: 'Lưu trữ cho màn hình thương mại & thiết bị tự phục vụ'
    },
    description: {
      zh: '面向商用显示、POS、自助终端与数字标牌，兼顾多应用并发、长时间运行与远程维护需求。',
      en: 'For commercial displays, POS, self-service terminals and digital signage, balancing multitasking, long runtime and remote maintenance.',
      vi: 'Dành cho màn hình thương mại, POS, thiết bị tự phục vụ và biển hiệu số, cân bằng đa tác vụ, vận hành lâu dài và bảo trì từ xa.'
    },
    image: '/images/industry/commercial-terminal-kiosk.jpg',
    imageAlt: {
      zh: '便利店自助收银终端与顾客结账场景，背景为电子菜单与叫号屏',
      en: 'Self-checkout terminal in a convenience store, with a digital menu and call board behind it',
      vi: 'Máy tự thanh toán trong cửa hàng tiện lợi, phía sau là menu điện tử và bảng số thứ tự'
    },
    useOwnImage: true
  },
  {
    id: 'smart-terminals',
    slug: 'set-top-box',
    label: { zh: '智慧终端', en: 'Smart Terminals', vi: 'Thiết bị đầu cuối thông minh' },
    solution: {
      zh: '智慧终端与智能机顶盒存储方案',
      en: 'Storage for Smart Terminals & Set-Top Boxes',
      vi: 'Lưu trữ cho thiết bị đầu cuối & set-top box'
    },
    image: '/images/industry/set-top-box.png',
    /* CMS 配图是 2.36:1 原图直出，卡片框约 1.3:1，object-cover 按高铺满后只用到画面中段。
       默认 680px 会让优化器交付约 768px 的图，可见竖条被放大 1.5 倍发虚，故按框高×比例×dpr 放宽。 */
    sizes: '(max-width: 1023px) 300vw, 1180px'
  },
  {
    id: 'industrial-control',
    slug: 'industrial-pc',
    label: { zh: '工业控制', en: 'Industrial Control', vi: 'Điều khiển công nghiệp' },
    solution: {
      zh: '工业自动化与工控机存储方案',
      en: 'Storage for Industrial Automation & IPC',
      vi: 'Lưu trữ cho tự động hóa công nghiệp & IPC'
    },
    image: '/images/industry/industrial-pc.png'
  },
  {
    id: 'security',
    slug: 'security',
    label: { zh: '安防监控', en: 'Security & Surveillance', vi: 'An ninh & giám sát' },
    solution: {
      zh: '智能安防与边缘 IPC 存储方案',
      en: 'Storage for Security & Edge IPC',
      vi: 'Lưu trữ cho an ninh & IPC biên'
    },
    image: '/images/industry/circuit.jpg',
    /* 用户提供 3904 × 1088 通栏原图，枪机与 FORESEE 标签在画面右侧，裁切必须靠右对齐。 */
    imagePosition: 'right',
    sizes: '(max-width: 1023px) 280vw, 1920px',
    fallbackAlt: {
      zh: '厂区走廊枪机监控与 FORESEE eMMC / MicroSD 存储卡',
      en: 'Factory-corridor bullet camera with FORESEE eMMC / MicroSD storage',
      vi: 'Camera hành lang nhà máy với thẻ FORESEE eMMC / MicroSD'
    }
  },
  {
    id: 'automotive',
    slug: 'smart-car',
    label: { zh: '车载应用', en: 'Automotive', vi: 'Ô tô' },
    solution: {
      zh: '智能座舱与车载终端存储方案',
      en: 'Storage for Smart Cockpits & In-Vehicle Terminals',
      vi: 'Lưu trữ cho buồng lái thông minh & thiết bị trên xe'
    },
    image: '/images/industry/smart-car.png',
    fallbackAlt: {
      zh: '智能座舱仪表台、中控屏与车载内存芯片',
      en: 'Smart cockpit dashboard, centre display and an in-vehicle memory chip',
      vi: 'Bảng điều khiển buồng lái thông minh, màn hình trung tâm và chip bộ nhớ trên xe'
    }
  },
  {
    id: 'ai',
    slug: 'ai-edge',
    label: { zh: '人工智能', en: 'Artificial Intelligence', vi: 'Trí tuệ nhân tạo' },
    solution: {
      zh: '边缘 AI 与智能计算存储方案',
      en: 'Storage for Edge AI & Intelligent Computing',
      vi: 'Lưu trữ cho AI biên & tính toán thông minh'
    },
    image: '/images/industry/ai-edge.jpg',
    fallbackAlt: {
      zh: '人形机器人与四足机器人在实验车间协同调试',
      en: 'Humanoid and quadruped robots cooperating in a robotics lab',
      vi: 'Robot hình người và robot bốn chân phối hợp trong phòng thí nghiệm'
    }
  }
]

export const INDUSTRY_SECTION_COPY: Record<Locale, {
  tag: string
  title: string
  view: string
  all: string
  prev: string
  next: string
  carousel: string
  dot: string
}> = {
  zh: {
    tag: 'SOLUTIONS',
    title: '行业解决方案',
    view: '了解详情',
    all: '查看全部行业应用',
    prev: '上一个行业方案',
    next: '下一个行业方案',
    carousel: '行业解决方案轮播',
    dot: '查看行业方案'
  },
  en: {
    tag: 'SOLUTIONS',
    title: 'Industry Solutions',
    view: 'Explore Solution',
    all: 'View All Applications',
    prev: 'Previous industry solution',
    next: 'Next industry solution',
    carousel: 'Industry solutions carousel',
    dot: 'View industry solution'
  },
  vi: {
    tag: 'SOLUTIONS',
    title: 'Giải pháp theo ngành',
    view: 'Xem chi tiết',
    all: 'Xem tất cả ứng dụng',
    prev: 'Giải pháp ngành trước',
    next: 'Giải pháp ngành tiếp theo',
    carousel: 'Băng chuyền giải pháp ngành',
    dot: 'Xem giải pháp ngành'
  }
}
