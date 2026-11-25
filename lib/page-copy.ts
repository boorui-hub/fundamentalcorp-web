import type {SiteLocale} from './locale'

export type StaticPageKey = 'about' | 'applications' | 'inquiry' | 'blog' | 'privacy' | 'cookie-policy' | 'products' | 'catalog' | 'selection' | 'search' | 'documents'

type Copy = {title: string; description: string}

const COPY: Record<StaticPageKey, {zh: Copy; en: Copy; vi?: Copy}> = {
  about: {
    zh: {title: '关于我们', description: '芯存科技立足深圳，专注电子元器件分销；依托深圳保税区物流中心仓与香港神铭仓双枢纽、全流程数字化品控与全天候 FAE 支持，为中国与亚太客户提供正品保障与高效交付。'},
    en: {title: 'About Us', description: 'IC Storage is a Shenzhen-based electronic component distributor with bonded-zone and Hong Kong logistics hubs, end-to-end digital quality control, round-the-clock FAE support and genuine in-stock inventory across China and the Asia-Pacific.'},
    vi: {title: 'Về chúng tôi', description: 'IC Storage là nhà phân phối linh kiện điện tử tại Thâm Quyến, kết hợp kho bảo thuế và kho Hồng Kông, kiểm soát chất lượng số hóa toàn quy trình, hỗ trợ FAE 24/7 và hàng chính hãng có sẵn cho Trung Quốc và châu Á - Thái Bình Dương.'},
  },
  applications: {
    zh: {title: '应用领域', description: 'IC 芯存科技嵌入式存储的应用场景：智能汽车、AR 与扩展现实、工控机、智能平板、智能手表与智能机顶盒，按接口、负载与环境匹配存储方案。'},
    en: {title: 'Applications', description: 'Embedded storage use cases at IC Storage: smart automotive, AR and XR, industrial PCs, smart tablets, smartwatches and smart set-top boxes — matched by interface, workload and environment.'},
  },
  inquiry: {
    zh: {title: '产品咨询与资料申请', description: '申请 IC 芯存科技 eMMC、UFS、SPI NAND 产品样品、规格书与技术资料，提交设备平台、容量与温度等级需求，获取工程师选型建议。'},
    en: {title: 'Product Inquiry & Document Request', description: 'Request IC Storage eMMC, UFS and SPI NAND samples, datasheets and technical documents; share your device platform, capacity and temperature grade to get selection advice from our engineers.'},
  },
  blog: {
    zh: {title: '博客与技术文章', description: 'IC 芯存科技博客与技术文章：嵌入式存储选型、样品验证与可靠性评估的技术洞察，以及应用笔记与公司动态。'},
    en: {title: 'Blog & Technical Articles', description: 'IC Storage blog and technical articles: embedded storage selection, sample validation and reliability assessment, plus application notes and company news.'},
  },
  privacy: {
    zh: {title: '隐私说明', description: 'IC 芯存科技隐私说明：说明本站收集的信息范围、用途与存储方式，以及 Cookie 与分析数据的使用情况和您的相关权利。'},
    en: {title: 'Privacy Notice', description: 'IC Storage privacy notice: what information this site collects, how it is used and stored, how cookies and analytics data are handled, and your related rights.'},
  },
  'cookie-policy': {
    zh: {title: 'Cookie 政策', description: 'IC 芯存科技 Cookie 政策：本站在浏览器里存了哪两条记录、什么时候才会加载 Google 的脚本、四项同意开关分别控制什么，以及如何随时改回你的选择。'},
    en: {title: 'Cookie Policy', description: 'IC Storage cookie policy: the two records this site keeps in your browser, when Google scripts are allowed to load, what each of the four consent switches controls, and how to change your choice.'},
    vi: {title: 'Chính sách cookie', description: 'Chính sách cookie của IC Storage: hai bản ghi website lưu trong trình duyệt, khi nào script của Google được tải, bốn công tắc đồng ý kiểm soát điều gì và cách đổi lựa chọn.'},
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
    zh: {title: '站内搜索', description: '在芯存科技站内搜索存储型号、产品系列、应用场景与技术文章：按接口、容量、温度等级或设备场景检索参数与资料。'},
    en: {title: 'Site Search', description: 'Search IC Storage for memory models, product series, application scenarios and technical articles by interface, capacity, temperature grade or device use case.'},
  },
  documents: {
    zh: {title: '技术资料与规格书下载', description: '下载 FORESEE 官方公开的产品总览、选型指南与系列单页 PDF：按 eMMC、UFS、SPI NAND、LPDDR 等产品线归类，并可向 FAE 索取完整电气参数书。'},
    en: {title: 'Datasheets & Technical Documents', description: 'Download officially published FORESEE catalogues, selection guides and product flyers as PDF, grouped by eMMC, UFS, SPI NAND and LPDDR product lines, with FAE support for full electrical datasheets.'},
    vi: {title: 'Tải Datasheet & Tài liệu kỹ thuật', description: 'Tải về catalogue, hướng dẫn lựa chọn và tài liệu giới thiệu FORESEE do hãng công bố dưới dạng PDF, phân nhóm theo eMMC, UFS, SPI NAND và LPDDR; liên hệ FAE để nhận datasheet đầy đủ.'},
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
