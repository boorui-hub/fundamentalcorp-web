import type {SiteLocale} from './locale'

export type StaticPageKey = 'about' | 'partnership' | 'applications' | 'inquiry' | 'blog' | 'privacy' | 'cookie-policy' | 'products' | 'catalog' | 'selection' | 'search' | 'documents' | 'standard-storage' | 'standard-storage-ssd' | 'standard-storage-dram' | 'standard-storage-tf-sd'

type Copy = {title: string; description: string}

const COPY: Record<StaticPageKey, {zh: Copy; en: Copy; vi?: Copy}> = {
  about: {
    zh: {title: '关于我们', description: 'FUNDAMENTAL 以香港为业务平台、依托深圳供应链资源的电子元器件分销与供应链服务商，专注 FORESEE 嵌入式存储与 H-FLASN 标准存储，提供选型、样品、批量采购与持续供货支持。'},
    en: {title: 'About Us', description: 'FUNDAMENTAL INNOVATION LIMITED is a Hong Kong-based electronic component distributor drawing on Shenzhen supply chain resources, focused on FORESEE embedded and H-FLASN standard storage, with selection, sample and volume supply support.'},
    vi: {title: 'Về chúng tôi', description: 'FUNDAMENTAL INNOVATION LIMITED là nhà phân phối linh kiện điện tử lấy Hồng Kông làm nền tảng, dựa trên chuỗi cung ứng Thâm Quyến, tập trung vào bộ nhớ nhúng FORESEE và bộ nhớ tiêu chuẩn H-FLASN, hỗ trợ chọn linh kiện, mẫu và cung ứng hàng loạt.'},
  },
  applications: {
    zh: {title: '应用领域', description: 'Fundamental 嵌入式存储的应用场景：智能汽车、AR 与扩展现实、工控机、智能平板、智能手表与智能机顶盒，按接口、负载与环境匹配存储方案。'},
    en: {title: 'Applications', description: 'Embedded storage use cases at Fundamental: smart automotive, AR and XR, industrial PCs, smart tablets, smartwatches and smart set-top boxes — matched by interface, workload and environment.'},
  },
  partnership: {
    zh: {title: '合作模式', description: 'FUNDAMENTAL 面向亚洲市场招募区域分销、电子元器件渠道与项目产业合作伙伴：以香港为业务平台、深圳为供应链基地，共同拓展嵌入式存储与半导体产品市场。'},
    en: {title: 'Partnership Models', description: 'FUNDAMENTAL partners with regional distributors, component channel traders and project-industry companies across Asia — Hong Kong as the business platform, Shenzhen as the supply-chain base — to grow the embedded storage and semiconductor market together.'},
  },
  inquiry: {
    zh: {title: '产品咨询与资料申请', description: '申请 Fundamental eMMC、UFS、SPI NAND 产品样品、规格书与技术资料，提交设备平台、容量与温度等级需求，获取工程师选型建议。'},
    en: {title: 'Product Inquiry & Document Request', description: 'Request Fundamental eMMC, UFS and SPI NAND samples, datasheets and technical documents; share your device platform, capacity and temperature grade to get selection advice from our engineers.'},
  },
  blog: {
    zh: {title: '博客与技术文章', description: 'Fundamental 博客与技术文章：嵌入式存储选型、样品验证与可靠性评估的技术洞察，以及应用笔记与公司动态。'},
    en: {title: 'Blog & Technical Articles', description: 'Fundamental blog and technical articles: embedded storage selection, sample validation and reliability assessment, plus application notes and company news.'},
  },
  privacy: {
    zh: {title: '隐私说明', description: 'Fundamental 隐私说明：说明本站收集的信息范围、用途与存储方式，以及 Cookie 与分析数据的使用情况和您的相关权利。'},
    en: {title: 'Privacy Notice', description: 'Fundamental privacy notice: what information this site collects, how it is used and stored, how cookies and analytics data are handled, and your related rights.'},
  },
  'cookie-policy': {
    zh: {title: 'Cookie 政策', description: 'Fundamental Cookie 政策：本站在浏览器里存了哪两条记录、什么时候才会加载 Google 的脚本、四项同意开关分别控制什么，以及如何随时改回你的选择。'},
    en: {title: 'Cookie Policy', description: 'Fundamental cookie policy: the two records this site keeps in your browser, when Google scripts are allowed to load, what each of the four consent switches controls, and how to change your choice.'},
    vi: {title: 'Chính sách cookie', description: 'Chính sách cookie của Fundamental: hai bản ghi website lưu trong trình duyệt, khi nào script của Google được tải, bốn công tắc đồng ý kiểm soát điều gì và cách đổi lựa chọn.'},
  },
  products: {
    zh: {title: '产品中心', description: '浏览 FORESEE eMMC、UFS、LPDDR 与 ePOP 产品系列，按系列查看官方参数、应用领域与兼容平台，并进入完整参数选型表。'},
    en: {title: 'Products', description: 'Explore FORESEE eMMC, UFS, LPDDR and ePOP product series; review official specifications, applications and compatible platforms by series, then open the full selection table.'},
  },
  catalog: {
    zh: {title: '参数选型表', description: '按系列、容量、温度与封装筛选 FORESEE 全型号参数表，勾选对比规格并导出 Excel，公开规格书直接下载。'},
    en: {title: 'Selection Table', description: 'Filter the full FORESEE model table by series, capacity, temperature and package; compare specifications and export to Excel, with public datasheets available for download.'},
  },
  selection: {
    zh: {title: '工程师选型中心', description: '输入 FORESEE、Samsung、Kioxia、Micron、SK hynix 等品牌型号，查询已核验的容量、接口、温度与封装参数；未收录型号可提交查询、上传 Datasheet 或申请 FAE 支持。'},
    en: {title: 'Engineer Selection Center', description: 'Look up FORESEE, Samsung, Kioxia, Micron, SK hynix and other part numbers for verified capacity, interface, temperature and package data; submit unlisted models, upload a datasheet or ask an FAE.'},
    vi: {title: 'Trung tâm tuyển chọn kỹ sư', description: 'Tra cứu mã FORESEE, Samsung, Kioxia, Micron, SK hynix và các hãng khác với thông số dung lượng, giao tiếp, nhiệt độ, đóng gói đã xác minh; gửi mã chưa có, tải Datasheet hoặc yêu cầu FAE.'},
  },
  search: {
    zh: {title: '站内搜索', description: '在 Fundamental 站内搜索存储型号、产品系列、应用场景与技术文章：按接口、容量、温度等级或设备场景检索参数与资料。'},
    en: {title: 'Site Search', description: 'Search Fundamental for memory models, product series, application scenarios and technical articles by interface, capacity, temperature grade or device use case.'},
  },
  documents: {
    zh: {title: '技术资料与规格书下载', description: '下载 FORESEE 官方公开的产品总览、选型指南与系列单页 PDF：按 eMMC、UFS、SPI NAND、LPDDR 等产品线归类，并可向 FAE 索取完整电气参数书。'},
    en: {title: 'Datasheets & Technical Documents', description: 'Download officially published FORESEE catalogues, selection guides and product flyers as PDF, grouped by eMMC, UFS, SPI NAND and LPDDR product lines, with FAE support for full electrical datasheets.'},
    vi: {title: 'Tải Datasheet & Tài liệu kỹ thuật', description: 'Tải về catalogue, hướng dẫn lựa chọn và tài liệu giới thiệu FORESEE do hãng công bố dưới dạng PDF, phân nhóm theo eMMC, UFS, SPI NAND và LPDDR; liên hệ FAE để nhận datasheet đầy đủ.'},
  },
  'standard-storage': {
    zh: {title: '标准存储', description: 'Fundamental H-FLASH 标准存储产品线：SSD（2.5-inch SATA / M.2 SATA / M.2 PCIe Gen3.0 / Gen4.0）、DDR3 / DDR4 / DDR5 内存条与 Micro SD / SD 存储卡，按容量、接口、速度等级与工作温度选型。'},
    en: {title: 'Standard Storage', description: 'Fundamental H-FLASH standard storage line: SSDs (2.5-inch SATA, M.2 SATA, M.2 PCIe Gen3.0 / Gen4.0), DDR3 / DDR4 / DDR5 memory modules and Micro SD / SD cards, selected by capacity, interface, speed class and operating temperature.'},
  },
  'standard-storage-ssd': {
    zh: {title: '固态硬盘 SSD', description: '标准存储 SSD 产品系列：2.5-inch SATA、M.2 SATA、M.2 PCIe Gen3.0 / Gen4.0，覆盖 128GB–2TB 容量与 500–7000MB/s 读取速度，适用于笔记本、台式机与一体机的存储升级。'},
    en: {title: 'SSD · Solid State Drives', description: 'Standard storage SSD series: 2.5-inch SATA, M.2 SATA and M.2 PCIe Gen3.0 / Gen4.0, with 128GB–2TB capacities and read speeds from 500 to 7000MB/s for notebook, desktop and all-in-one upgrades.'},
  },
  'standard-storage-dram': {
    zh: {title: 'DDR 内存条', description: '标准存储 DDR 内存条：DDR3 / DDR4 / DDR5，提供 SO-DIMM 与 U-DIMM 规格，覆盖 4GB–48GB 容量、1333MHz–6000MHz 频率与 1.1V–1.5V 工作电压。'},
    en: {title: 'DDR Memory Modules', description: 'Standard storage DDR memory modules: DDR3 / DDR4 / DDR5 in SO-DIMM and U-DIMM form factors, covering 4GB–48GB capacities, 1333MHz–6000MHz frequencies and 1.1V–1.5V operating voltages.'},
  },
  'standard-storage-tf-sd': {
    zh: {title: 'TF / SD 存储卡', description: '标准存储 TF / SD 存储卡：Micro SD 与 SD Card 系列，覆盖 Class 10 到 V90 速度等级，适合手机扩容、行车记录仪、运动相机、无人机与专业影像记录。'},
    en: {title: 'TF / SD Memory Cards', description: 'Standard storage TF / SD memory cards: Micro SD and SD Card series spanning Class 10 to V90 speed classes for phone expansion, dash cams, action cameras, drones and professional imaging.'},
  },
}

/* 越南语进第二批，未翻译的页面先用英文文案兜底。 */
export function pageCopy(key: StaticPageKey, locale: SiteLocale): Copy {
  const pair = COPY[key]
  if (locale === 'zh') return pair.zh
  if (locale === 'vi' && pair.vi) return pair.vi
  return pair.en
}

const NOT_FOUND = {
  application: {zh: '应用不存在', en: 'Application not found'},
  article: {zh: '内容不存在', en: 'Content not found'},
  product: {zh: '产品不存在', en: 'Product not found'},
  series: {zh: '产品系列不存在', en: 'Product series not found'},
}

export function notFoundTitle(kind: keyof typeof NOT_FOUND, locale: SiteLocale): string {
  return locale === 'zh' ? NOT_FOUND[kind].zh : NOT_FOUND[kind].en
}

export function seriesTitle(name: string, locale: SiteLocale): string {
  return locale === 'zh' ? `${name} 产品系列` : `${name} Series`
}

/* 面包屑一级文案：复用各列表页标题，避免导航改名后结构化数据与页面文字对不上。 */
const HOME_LABEL: Record<SiteLocale, string> = {zh: '首页', en: 'Home', vi: 'Trang chủ'}

export function breadcrumbLabels(locale: SiteLocale) {
  return {
    home: HOME_LABEL[locale],
    products: pageCopy('products', locale).title,
    applications: pageCopy('applications', locale).title,
    blog: pageCopy('blog', locale).title,
  }
}
