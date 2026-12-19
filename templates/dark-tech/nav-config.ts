/* Global navigation information architecture for the dark-tech template.
   Six top-level menus plus a separate quote CTA. Every link below targets an
   existing route; product categories without published records route to the
   existing standard-storage / selection pages instead of fabricated catalogs. */

export type NavLocale = 'zh' | 'en' | 'vi'

type SeedText = { zh: string; en: string; vi: string }
const text = (zh: string, en: string, vi: string = en): SeedText => ({ zh, en, vi })

export type NavLink = {
  label: string
  desc?: string
  href: string
  stageId?: string
}

export type NavGroup = {
  id: string
  heading: string
  links: NavLink[]
}

export type NavItem = {
  id: string
  label: string
  href: string
  groups: NavGroup[]
  footer?: { label: string; href: string }
  note?: string
}

type LinkSeed = { title: SeedText; desc?: SeedText; href: string }
type GroupSeed = { heading: SeedText; links: LinkSeed[] }
type ItemSeed = {
  id: string
  label: SeedText
  href: string
  groups: GroupSeed[]
  footer?: { label: SeedText; href: string }
  note?: SeedText
}

export const NAV_UI = {
  expandSubmenu: text('展开子菜单', 'Expand submenu', 'Mở menu con'),
  collapseSubmenu: text('收起子菜单', 'Collapse submenu', 'Thu gọn menu con'),
  requestQuote: text('提交询价', 'Request a Quote', 'Yêu cầu báo giá'),
  menuSections: text('导航分组', 'Menu sections', 'Các mục menu'),
}

export const HEADER_NAV_SEED: ItemSeed[] = [
  {
    id: 'products',
    label: text('产品中心', 'Products', 'Sản phẩm'),
    href: '/products',
    groups: [
      {
        heading: text('嵌入式存储', 'Embedded Storage', 'Bộ nhớ nhúng'),
        links: [
          {
            title: text('嵌入式存储', 'Embedded Storage', 'Bộ nhớ nhúng'),
            desc: text('eMMC / UFS / SPI NAND / LPDDR / ePOP 产品线总览', 'Overview of eMMC, UFS, SPI NAND, LPDDR and ePOP lines', 'Tổng quan các dòng eMMC, UFS, SPI NAND, LPDDR và ePOP'),
            href: '/products',
          },
          {
            title: text('eMMC', 'eMMC', 'eMMC'),
            desc: text('工业级与车规级 eMMC 5.1 产品线', 'Industrial and automotive eMMC 5.1 product line', 'Dòng sản phẩm eMMC 5.1 chuẩn công nghiệp và ô tô'),
            href: '/products?category=emmc',
          },
          {
            title: text('UFS', 'UFS', 'UFS'),
            desc: text('UFS 2.2 / 3.1 高速存储产品线', 'UFS 2.2 / 3.1 high-speed storage line', 'Dòng lưu trữ tốc độ cao UFS 2.2 / 3.1'),
            href: '/products?category=ufs',
          },
          {
            title: text('SPI NAND', 'SPI NAND', 'SPI NAND'),
            desc: text('SPI NAND 串行闪存产品线', 'SPI NAND serial flash product line', 'Dòng flash nối tiếp SPI NAND'),
            href: '/products?category=spi-nand',
          },
          {
            title: text('LPDDR', 'LPDDR', 'LPDDR'),
            desc: text('LPDDR4X / LPDDR5 低功耗内存产品线', 'LPDDR4X / LPDDR5 low-power DRAM line', 'Dòng DRAM tiết kiệm điện LPDDR4X / LPDDR5'),
            href: '/products?category=lpddr',
          },
          {
            title: text('ePOP / eMCP / uMCP', 'ePOP / eMCP / uMCP', 'ePOP / eMCP / uMCP'),
            desc: text('ePOP 产品线与集成封装型号检索', 'ePOP line and integrated-package model lookup', 'Dòng ePOP và tra cứu mã đóng gói tích hợp'),
            href: '/products/selection',
          },
        ],
      },
      {
        heading: text('标准存储', 'Standard Storage', 'Bộ nhớ tiêu chuẩn'),
        links: [
          {
            title: text('标准存储', 'Standard Storage', 'Bộ nhớ tiêu chuẩn'),
            desc: text('标准存储供货范围与产品体系说明', 'Standard storage scope and product system', 'Phạm vi cung cấp và hệ thống sản phẩm bộ nhớ tiêu chuẩn'),
            href: '/standard-storage',
          },
          {
            title: text('SSD', 'SSD', 'SSD'),
            desc: text('2.5-inch SATA / M.2 / PCIe SSD 供货范围', '2.5-inch SATA / M.2 / PCIe SSD scope', 'Phạm vi cung cấp SSD 2.5-inch SATA / M.2 / PCIe'),
            href: '/standard-storage/ssd',
          },
          {
            title: text('DRAM Modules', 'DRAM Modules', 'Thanh RAM'),
            desc: text('DDR3 / DDR4 / DDR5 SO-DIMM / UDIMM 内存条', 'DDR3 / DDR4 / DDR5 SO-DIMM / UDIMM modules', 'Thanh bộ nhớ DDR3 / DDR4 / DDR5 SO-DIMM / UDIMM'),
            href: '/standard-storage/dram',
          },
          {
            title: text('TF / SD Cards', 'TF / SD Cards', 'Thẻ TF / SD'),
            desc: text('TF（microSD）/ SD 存储卡供货范围', 'TF (microSD) / SD card scope', 'Phạm vi cung cấp thẻ nhớ TF (microSD) / SD'),
            href: '/standard-storage/tf-sd',
          },
        ],
      },
      {
        heading: text('选型与支持', 'Selection & Support', 'Chọn mã & Hỗ trợ'),
        links: [
          {
            title: text('产品选型中心', 'Product Selection', 'Chọn sản phẩm'),
            desc: text('多品牌型号检索与参数选型', 'Multi-brand model lookup and parametric selection', 'Tra cứu mã đa thương hiệu và chọn theo thông số'),
            href: '/products/selection',
          },
          {
            title: text('全部参数选型表', 'Full Specification Catalog', 'Bảng thông số đầy đủ'),
            desc: text('产品系列总览与规格参数表', 'Product series overview and specification table', 'Tổng quan dòng sản phẩm và bảng thông số kỹ thuật'),
            href: '/products/catalog',
          },
          {
            title: text('国产替代查询', 'Cross Reference', 'Tra cứu thay thế'),
            desc: text('按竞品料号查询公开候选参考', 'Search public candidate references by competitor part number', 'Tra cứu tài liệu tham khảo công khai theo mã đối thủ'),
            href: '/alternatives',
          },
          {
            title: text('申请样品', 'Request Samples', 'Yêu cầu mẫu'),
            desc: text('按项目申请样品与规格资料', 'Request samples and documentation for your project', 'Đăng ký mẫu và tài liệu thông số theo dự án'),
            href: '/inquiry?intent=sample',
          },
        ],
      },
    ],
    footer: { label: text('查看全部产品', 'View all products', 'Xem tất cả sản phẩm'), href: '/products' },
  },
  {
    id: 'solutions',
    label: text('行业应用', 'Solutions', 'Giải pháp'),
    href: '/applications',
    groups: [
      {
        heading: text('汽车与工业', 'Automotive & Industrial', 'Ô tô & Công nghiệp'),
        links: [
          {
            title: text('汽车电子', 'Automotive', 'Ô tô'),
            desc: text('车载电子与智能座舱存储方案', 'Automotive electronics and cockpit storage', 'Điện tử ô tô và lưu trữ buồng lái thông minh'),
            href: '/applications/automotive',
          },
          {
            title: text('工业与工控机', 'Industrial & IPC', 'Công nghiệp & IPC'),
            desc: text('工业控制、工控机与现场设备', 'Industrial control, IPC and field devices', 'Điều khiển công nghiệp, máy tính công nghiệp và thiết bị hiện trường'),
            href: '/applications/industrial-pc',
          },
        ],
      },
      {
        heading: text('计算与通信', 'Computing & Communications', 'Tính toán & Truyền thông'),
        links: [
          {
            title: text('AI 与边缘计算', 'AI & Edge Computing', 'AI & Điện toán biên'),
            desc: text('边缘计算、机器视觉与边缘服务器', 'Edge computing, machine vision and edge servers', 'Điện toán biên, thị giác máy và máy chủ biên'),
            href: '/applications/ai-edge',
          },
          {
            title: text('网络与通信', 'Networking & Communications', 'Mạng & Truyền thông'),
            desc: text('路由器、交换机与通信设备', 'Routers, switches and communication equipment', 'Router, switch và thiết bị truyền thông'),
            href: '/applications/networking',
          },
          {
            title: text('智能家居与物联网', 'Smart Home & IoT', 'Nhà thông minh & IoT'),
            desc: text('智能家居、网关与物联网终端', 'Smart home, gateways and IoT terminals', 'Nhà thông minh, gateway và thiết bị đầu cuối IoT'),
            href: '/applications/smart-home',
          },
        ],
      },
      {
        heading: text('终端与行业', 'Devices & Applications', 'Thiết bị & Ứng dụng'),
        links: [
          {
            title: text('移动与可穿戴', 'Mobile & Wearables', 'Di động & Thiết bị đeo'),
            desc: text('智能手表与可穿戴设备', 'Smartwatch and wearable devices', 'Đồng hồ thông minh và thiết bị đeo'),
            href: '/applications/watch',
          },
          {
            title: text('安防与监控', 'Security & Surveillance', 'An ninh & Giám sát'),
            desc: text('网络摄像机与安防监控', 'IP cameras and security surveillance', 'Camera IP và giám sát an ninh'),
            href: '/applications/security',
          },
          {
            title: text('消费电子', 'Consumer Electronics', 'Điện tử tiêu dùng'),
            desc: text('消费电子与智能终端', 'Consumer electronics and smart terminals', 'Điện tử tiêu dùng và thiết bị đầu cuối thông minh'),
            href: '/applications/consumer',
          },
          {
            title: text('医疗电子', 'Medical Electronics', 'Điện tử y tế'),
            desc: text('医疗设备与健康终端', 'Medical devices and healthcare terminals', 'Thiết bị y tế và thiết bị chăm sóc sức khỏe'),
            href: '/applications/medical',
          },
        ],
      },
    ],
    footer: { label: text('浏览全部行业应用', 'View all solutions', 'Xem tất cả giải pháp'), href: '/applications' },
  },
  {
    id: 'cross_reference',
    label: text('国产替代', 'Cross Reference', 'Tra cứu thay thế'),
    href: '/alternatives',
    groups: [
      {
        heading: text('竞品料号查询', 'Competitor Part Lookup', 'Tra cứu mã đối thủ'),
        links: [
          {
            title: text('Samsung 料号查询', 'Samsung Part Number Lookup', 'Tra cứu mã Samsung'),
            desc: text('按 Samsung 料号查询公开候选记录', 'Look up public candidate records by Samsung part number', 'Tra cứu bản ghi tham khảo công khai theo mã linh kiện Samsung'),
            href: '/alternatives?brand=Samsung',
          },
          {
            title: text('SK hynix 料号查询', 'SK hynix Part Number Lookup', 'Tra cứu mã SK hynix'),
            desc: text('按 SK hynix 料号查询公开候选记录', 'Look up public candidate records by SK hynix part number', 'Tra cứu bản ghi tham khảo công khai theo mã linh kiện SK hynix'),
            href: '/alternatives?brand=SK%20hynix',
          },
          {
            title: text('Micron 料号查询', 'Micron Part Number Lookup', 'Tra cứu mã Micron'),
            desc: text('按 Micron 料号查询公开候选记录', 'Look up public candidate records by Micron part number', 'Tra cứu bản ghi tham khảo công khai theo mã linh kiện Micron'),
            href: '/alternatives?brand=Micron',
          },
        ],
      },
      {
        heading: text('替代与对比', 'Alternatives & Comparison', 'Thay thế & So sánh'),
        links: [
          {
            title: text('FORESEE 替代方案', 'FORESEE Alternatives', 'Phương án thay thế FORESEE'),
            desc: text('竞品料号对应的 FORESEE / 江波龙候选参考', 'FORESEE / Longsys candidate references for competitor part numbers', 'Tham khảo FORESEE / Longsys cho mã linh kiện đối thủ'),
            href: '/alternatives',
          },
          {
            title: text('H-FLASH 替代方案', 'H-FLASH Alternatives', 'Phương án thay thế H-FLASH'),
            desc: text('H-FLASH 标准存储产品线与选型说明', 'H-FLASH standard storage line and selection overview', 'Dòng bộ nhớ tiêu chuẩn H-FLASH và hướng dẫn chọn mã'),
            href: '/standard-storage',
          },
          {
            title: text('参数对比', 'Parameter Comparison', 'So sánh thông số'),
            desc: text('逐字段对比两个已发布型号的规格', 'Field-by-field comparison of two published models', 'So sánh từng trường thông số giữa hai mã đã phát hành'),
            href: '/compare',
          },
          {
            title: text('兼容性评估', 'Compatibility Assessment', 'Đánh giá tương thích'),
            desc: text('查看候选型号的参数差异与未知项', 'Review parameter differences and unknown fields for candidates', 'Xem khác biệt thông số và các mục chưa rõ của mã ứng viên'),
            href: '/alternatives',
          },
        ],
      },
      {
        heading: text('工具与支持', 'Tools & Support', 'Công cụ & Hỗ trợ'),
        links: [
          {
            title: text('料号检索', 'Part Number Search', 'Tra cứu mã linh kiện'),
            desc: text('输入完整料号开始检索', 'Search by full ordering part number', 'Nhập đầy đủ mã đặt hàng để bắt đầu tra cứu'),
            href: '/alternatives',
          },
          {
            title: text('产品选型中心', 'Model Selection Center', 'Trung tâm chọn mã'),
            desc: text('自有型号与跨品牌资料检索', 'Search own models and cross-brand data', 'Tra cứu mã nội bộ và dữ liệu đa thương hiệu'),
            href: '/products/selection',
          },
          {
            title: text('申请样品', 'Request Sample', 'Yêu cầu mẫu'),
            desc: text('针对候选型号申请样品验证', 'Request samples for candidate verification', 'Đăng ký mẫu xác minh cho mã ứng viên'),
            href: '/inquiry?intent=sample',
          },
          {
            title: text('技术咨询', 'Technical Consultation', 'Tư vấn kỹ thuật'),
            desc: text('替代选型与验证问题咨询 FAE', 'Discuss alternatives and validation with FAE', 'Trao đổi với FAE về phương án thay thế và xác minh'),
            href: '/inquiry?intent=consult',
          },
        ],
      },
    ],
    note: text(
      '候选匹配 ≠ 参数已验证 ≠ 可以直接替代；本系统仅提供选型参考，使用前请索样测试。',
      'Candidate match ≠ verified parameters ≠ direct replacement. Reference only; verify with samples before use.',
      'Mã ứng viên khớp ≠ thông số đã xác minh ≠ thay thế trực tiếp. Hệ thống chỉ cung cấp tham khảo chọn mã; hãy yêu cầu mẫu kiểm tra trước khi sử dụng.',
    ),
    footer: { label: text('打开国产替代查询', 'Open Cross-Reference search', 'Mở tra cứu thay thế'), href: '/alternatives' },
  },
  {
    id: 'engineering',
    label: text('工程与技术支持', 'Engineering', 'Kỹ thuật'),
    href: '/products/selection',
    groups: [
      {
        heading: text('选型与资料', 'Selection & Documentation', 'Chọn mã & Tài liệu'),
        links: [
          {
            title: text('产品选型', 'Product Selection', 'Chọn sản phẩm'),
            desc: text('自有型号、跨品牌资料与参数检索', 'Own models, cross-brand data and parameter search', 'Tra cứu mã nội bộ, dữ liệu đa thương hiệu và thông số'),
            href: '/products/selection',
          },
          {
            title: text('规格书与参数', 'Datasheets & Specifications', 'Datasheet & Thông số'),
            desc: text('公开规格书、系列单页与选型指南', 'Public datasheets, series flyers and selection guides', 'Datasheet công khai, tờ giới thiệu dòng sản phẩm và hướng dẫn chọn mã'),
            href: '/documents',
          },
          {
            title: text('应用笔记', 'Application Notes', 'Ghi chú ứng dụng'),
            desc: text('应用笔记、硬件设计与验证参考', 'Application notes, hardware design and validation references', 'Ghi chú ứng dụng, thiết kế phần cứng và tài liệu xác minh'),
            href: '/blog',
          },
        ],
      },
      {
        heading: text('验证与质量', 'Validation & Quality', 'Xác minh & Chất lượng'),
        links: [
          {
            title: text('样品与验证', 'Sample & Validation', 'Mẫu & Xác minh'),
            desc: text('样品申请与项目验证支持', 'Sample requests and project validation support', 'Đăng ký mẫu và hỗ trợ xác minh dự án'),
            href: '/inquiry?intent=sample',
          },
          {
            title: text('质量与追溯', 'Quality & Traceability', 'Chất lượng & Truy xuất nguồn gốc'),
            desc: text('来料检查、批次留档与品质管理', 'Incoming inspection, lot records and quality management', 'Kiểm tra đầu vào, lưu hồ sơ lô và quản lý chất lượng'),
            href: '/about#quality',
          },
        ],
      },
      {
        heading: text('技术支持', 'Support', 'Hỗ trợ kỹ thuật'),
        links: [
          {
            title: text('技术咨询', 'Technical Consultation', 'Tư vấn kỹ thuật'),
            desc: text('选型、替代与验证问题咨询 FAE', 'Consult FAE on selection, alternatives and validation', 'Tư vấn FAE về chọn mã, thay thế và xác minh'),
            href: '/inquiry?intent=consult',
          },
          {
            title: text('常见问题', 'FAQ', 'Câu hỏi thường gặp'),
            desc: text('常见问题与采购问答', 'Frequently asked questions and procurement FAQ', 'Câu hỏi thường gặp và hỏi đáp mua hàng'),
            href: '/#faq',
          },
        ],
      },
    ],
    footer: { label: text('进入选型中心', 'Open selection center', 'Vào trung tâm chọn mã'), href: '/products/selection' },
  },
  {
    id: 'resources',
    label: text('技术资源', 'Resources', 'Tài nguyên'),
    href: '/documents',
    groups: [
      {
        heading: text('技术内容', 'Technical Content', 'Nội dung kỹ thuật'),
        links: [
          {
            title: text('技术洞察', 'Technical Insights', 'Góc nhìn kỹ thuật'),
            desc: text('技术洞察与工程实践文章', 'Technical insights and engineering articles', 'Bài viết chuyên sâu về công nghệ và thực hành kỹ thuật'),
            href: '/blog',
          },
          {
            title: text('应用文章', 'Application Articles', 'Bài viết ứng dụng'),
            desc: text('按应用场景整理的技术文章', 'Articles organized by application scenario', 'Bài viết kỹ thuật sắp xếp theo kịch bản ứng dụng'),
            href: '/blog',
          },
          {
            title: text('存储知识库', 'Memory Knowledge Base', 'Cơ sở kiến thức bộ nhớ'),
            desc: text('接口标准、架构与选型知识', 'Interface standards, architecture and selection knowledge', 'Kiến thức về chuẩn giao tiếp, kiến trúc và chọn mã'),
            href: '/#technology',
          },
        ],
      },
      {
        heading: text('产品文档', 'Documentation', 'Tài liệu'),
        links: [
          {
            title: text('产品文档', 'Product Documentation', 'Tài liệu sản phẩm'),
            desc: text('产品规格书与系列资料库', 'Product datasheets and series documentation', 'Datasheet sản phẩm và thư viện tài liệu dòng sản phẩm'),
            href: '/documents',
          },
          {
            title: text('资料下载', 'Downloads', 'Tải tài liệu'),
            desc: text('可下载的公开资料与选型指南', 'Downloadable public documents and selection guides', 'Tài liệu công khai có thể tải và hướng dẫn chọn mã'),
            href: '/documents',
          },
        ],
      },
      {
        heading: text('快捷入口', 'Quick Access', 'Truy cập nhanh'),
        links: [
          {
            title: text('常见问题', 'FAQ', 'Câu hỏi thường gặp'),
            desc: text('常见问题快捷入口（与 Engineering 同一页面）', 'FAQ shortcut (same page as Engineering)', 'Lối tắt câu hỏi thường gặp (cùng trang với Kỹ thuật)'),
            href: '/#faq',
          },
          {
            title: text('联系工程师', 'Contact Engineering', 'Liên hệ kỹ sư'),
            desc: text('提交需求，由工程师跟进', 'Submit requirements for engineering follow-up', 'Gửi yêu cầu để kỹ sư theo dõi'),
            href: '/inquiry?intent=consult',
          },
        ],
      },
    ],
    footer: { label: text('打开资料中心', 'Open document library', 'Mở thư viện tài liệu'), href: '/documents' },
  },
  {
    id: 'company',
    label: text('企业与合作', 'Company', 'Công ty'),
    href: '/about',
    groups: [
      {
        heading: text('公司信息', 'Company', 'Công ty'),
        links: [
          {
            title: text('关于 Fundamental', 'About Fundamental', 'Về Fundamental'),
            desc: text('公司定位、产品体系与供应链能力', 'Company profile, product system and supply chain', 'Định vị công ty, hệ thống sản phẩm và năng lực chuỗi cung ứng'),
            href: '/about',
          },
          {
            title: text('供应链网络', 'Supply Chain Network', 'Mạng lưới chuỗi cung ứng'),
            desc: text('香港总部、深圳供应链协同与仓储网络', 'Hong Kong HQ, Shenzhen supply-chain collaboration and warehouses', 'Trụ sở Hồng Kông, phối hợp chuỗi cung ứng Thâm Quyến và mạng lưới kho'),
            href: '/about#warehouses',
          },
          {
            title: text('质量管理', 'Quality Management', 'Quản lý chất lượng'),
            desc: text('品质管理、来料检查与批次追溯', 'Quality management, incoming inspection and lot traceability', 'Quản lý chất lượng, kiểm tra đầu vào và truy xuất lô'),
            href: '/about#quality',
          },
        ],
      },
      {
        heading: text('合作与联系', 'Partner & Contact', 'Hợp tác & Liên hệ'),
        links: [
          {
            title: text('合作伙伴计划', 'Partner Program', 'Chương trình đối tác'),
            desc: text('合作伙伴模式与协作方式', 'Partner program and collaboration model', 'Mô hình đối tác và cách thức hợp tác'),
            href: '/partnership',
          },
          {
            title: text('联系我们', 'Contact Us', 'Liên hệ'),
            desc: text('提交项目需求与联系方式', 'Submit project requirements and contact details', 'Gửi yêu cầu dự án và thông tin liên hệ'),
            href: '/inquiry',
          },
        ],
      },
    ],
    footer: { label: text('访问公司主页', 'Visit company overview', 'Truy cập trang công ty'), href: '/about' },
  },
]

export function navText(value: SeedText | undefined, locale: NavLocale): string {
  if (!value) return ''
  return value[locale] || value.en
}

export function uiText(value: SeedText, locale: NavLocale): string {
  return value[locale] || value.en
}

const stageIdOf = (href: string): string | undefined =>
  href.startsWith('/#') ? href.slice(2) : undefined

function localizeItem(seed: ItemSeed, locale: NavLocale): NavItem {
  return {
    id: seed.id,
    label: navText(seed.label, locale),
    href: seed.href,
    groups: seed.groups.map((group, groupIndex) => ({
      id: `${seed.id}-g${groupIndex}`,
      heading: navText(group.heading, locale),
      links: group.links.map((link) => ({
        label: navText(link.title, locale),
        desc: link.desc ? navText(link.desc, locale) : undefined,
        href: link.href,
        stageId: stageIdOf(link.href),
      })),
    })),
    footer: seed.footer ? { label: navText(seed.footer.label, locale), href: seed.footer.href } : undefined,
    note: seed.note ? navText(seed.note, locale) : undefined,
  }
}

const canonicalByHref = new Map(HEADER_NAV_SEED.map((seed) => [seed.href, seed]))

export type CmsNavItem = { label?: string | null; url?: string | null }

/* CMS navigation is honoured when it matches the six canonical menu URLs
   (any order). Before the CMS data is migrated, or with a partial custom
   navigation, the canonical six-menu structure is rendered instead. */
export function resolveHeaderNav(
  menuItems: CmsNavItem[] | null | undefined,
  locale: NavLocale,
): NavItem[] {
  const items = (menuItems || []).filter((item): item is { label?: string | null; url: string } =>
    typeof item.url === 'string' && item.url.length > 0,
  )
  if (items.length === HEADER_NAV_SEED.length) {
    const seen = new Set<string>()
    const valid = items.every((item) => {
      if (!canonicalByHref.has(item.url) || seen.has(item.url)) return false
      seen.add(item.url)
      return true
    })
    if (valid && seen.size === HEADER_NAV_SEED.length) {
      return items.map((item) => {
        const seed = canonicalByHref.get(item.url)!
        const localized = localizeItem(seed, locale)
        const custom = item.label?.trim()
        // Payload 的 vi / zh 标签缺失时会回落英文。若 CMS 标签仍是默认英文种子
        // （常见于后台只填了 zh / en 两列），改用该语种的本地化标签，避免越南语顶部菜单整体显示英文。
        const label = custom && !(locale !== 'en' && custom === seed.label.en) ? custom : localized.label
        return { ...localized, label, href: item.url }
      })
    }
  }
  return HEADER_NAV_SEED.map((seed) => localizeItem(seed, locale))
}

export const REQUEST_QUOTE_HREF = '/inquiry'
