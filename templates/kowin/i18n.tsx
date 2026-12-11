'use client'

import React, { createContext, useContext, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

export type Locale = 'zh' | 'en' | 'vi'

export const LOCALES: { key: Locale; label: string; code: string }[] = [
  { key: 'zh', label: '简体中文', code: 'ZH' },
  { key: 'en', label: 'English', code: 'EN' },
  { key: 'vi', label: 'Tiếng Việt', code: 'VI' }
]

/* kowin 自带文案：三元组依次为 zh / en / vi，缺项回退英文。
   只描述本站真实存在的入口与能力，不写资质、认证、年限或客户。 */
const COPY = {
  'nav.products': ['产品中心', 'Products', 'Sản phẩm'],
  'nav.selection': ['参数选型', 'Parametric selection', 'Chọn theo thông số'],
  'nav.applications': ['应用场景', 'Applications', 'Ứng dụng'],
  'nav.documents': ['技术资料', 'Documents', 'Tài liệu'],
  'nav.blog': ['技术文章', 'Insights', 'Bài viết'],
  'nav.about': ['关于我们', 'About', 'Về chúng tôi'],
  'nav.inquiry': ['提交询盘', 'Submit RFQ', 'Gửi yêu cầu'],
  'nav.menu.open': ['打开菜单', 'Open menu', 'Mở menu'],
  'nav.menu.close': ['关闭菜单', 'Close menu', 'Đóng menu'],
  'nav.search': ['搜索料号', 'Search parts', 'Tìm mã linh kiện'],
  'nav.lang': ['界面语言', 'Language', 'Ngôn ngữ'],
  'footer.products': ['产品与技术', 'Products & technology', 'Sản phẩm & công nghệ'],
  'footer.company': ['公司', 'Company', 'Công ty'],
  'footer.contact': ['联系', 'Contact', 'Liên hệ'],
  'footer.privacy': ['隐私政策', 'Privacy policy', 'Chính sách bảo mật'],
  'footer.admin': ['管理后台', 'Admin', 'Quản trị'],
  'footer.rights': ['保留所有权利。', 'All rights reserved.', 'Bảo lưu mọi quyền.'],

  'hero.kicker': ['嵌入式存储 · 选型与供货', 'Embedded storage · selection & supply', 'Lưu trữ nhúng · chọn lọc & cung ứng'],
  'hero.title1': ['找到可量产的嵌入式存储', 'Production-ready embedded storage', 'Bộ nhớ nhúng sẵn sàng sản xuất'],
  'hero.title2': ['选型、资料与样品，一处完成', 'Selection, documents and samples in one place', 'Chọn lọc, tài liệu và mẫu thử tại một nơi'],
  'hero.desc': [
    '覆盖 eMMC、UFS、SPI NAND、Parallel NAND、LPDDR 与 ePOP。输入料号、接口或容量即可检索已发布型号，参数以型号页与规格书为准。',
    'Covering eMMC, UFS, SPI NAND, Parallel NAND, LPDDR and ePOP. Search published models by part number, interface or capacity; specifications are confirmed on each model page and datasheet.',
    'Bao gồm eMMC, UFS, SPI NAND, Parallel NAND, LPDDR và ePOP. Tìm model đã công bố theo mã linh kiện, giao tiếp hoặc dung lượng; thông số được xác nhận tại trang model và datasheet.'
  ],
  'hero.searchLabel': ['料号 / 关键词', 'Part number / keyword', 'Mã linh kiện / từ khóa'],
  'hero.searchPlaceholder': ['例如：eMMC 5.1 128GB、UFS 3.1、-40~105°C', 'e.g. eMMC 5.1 128GB, UFS 3.1, -40~105°C', 'ví dụ: eMMC 5.1 128GB, UFS 3.1, -40~105°C'],
  'hero.searchBtn': ['搜索', 'Search', 'Tìm'],
  'hero.rfq': ['提交询盘', 'Submit an RFQ', 'Gửi yêu cầu báo giá'],
  'hero.datasheet': ['技术资料库', 'Document library', 'Thư viện tài liệu'],
  'hero.quick': ['系列直达', 'Series quick access', 'Truy cập nhanh dòng sản phẩm'],
  'hero.statModels': ['已发布型号', 'Published models', 'Model đã công bố'],
  'hero.statSeries': ['产品系列', 'Series', 'Dòng sản phẩm'],
  'hero.statApps': ['应用场景', 'Applications', 'Ứng dụng'],
  'hero.statCategories': ['覆盖类目', 'Categories', 'Danh mục'],
  'trust.title': ['可核验的公开数据', 'Verifiable public data', 'Dữ liệu công khai có thể kiểm chứng'],

  'flagship.eyebrow': ['FLAGSHIP MODELS', 'FLAGSHIP MODELS', 'FLAGSHIP MODELS'],
  'flagship.title': ['主力型号', 'Flagship models', 'Model chủ lực'],
  'flagship.desc': [
    '参数已确认的代表性型号；完整参数以型号页与规格书为准。',
    'Representative models with confirmed parameters; full specifications are on each model page and datasheet.',
    'Model tiêu biểu đã xác nhận thông số; thông số đầy đủ xem tại trang model và datasheet.'
  ],
  'flagship.view': ['查看型号', 'View model', 'Xem model'],
  'flagship.empty': ['暂无已发布型号。', 'No published models yet.', 'Chưa có model công bố.'],

  'categories.eyebrow': ['CATEGORIES', 'CATEGORIES', 'CATEGORIES'],
  'categories.title': ['按类目查找料号', 'Browse part numbers by category', 'Tìm mã linh kiện theo danh mục'],
  'categories.models': ['个型号', 'models', 'model'],
  'categories.empty': ['暂无已发布类目。', 'No published categories yet.', 'Chưa có danh mục công bố.'],

  'series.learnMore': ['了解更多', 'Learn more', 'Tìm hiểu thêm'],
  'series.all': ['全部系列', 'All series', 'Tất cả dòng'],

  'series.eyebrow': ['FLAGSHIP SERIES', 'FLAGSHIP SERIES', 'FLAGSHIP SERIES'],
  'series.title': ['探索旗舰系列', 'Explore flagship series', 'Khám phá dòng chủ lực'],
  'series.desc': [
    '每个系列给出定位与已发布型号数量；参数以系列页与型号页为准。',
    'Each series shows its positioning and the number of published models; parameters are confirmed on the series and model pages.',
    'Mỗi dòng hiển thị định vị và số model đã công bố; thông số được xác nhận tại trang dòng và trang model.'
  ],
  'series.models': ['个型号', 'models', 'model'],
  'series.open': ['打开系列', 'Open series', 'Mở dòng'],
  'series.filter': ['按该类目筛选', 'Filter this category', 'Lọc theo danh mục'],
  'series.empty': ['暂无已发布系列。', 'No published series yet.', 'Chưa có dòng sản phẩm công bố.'],
  'series.emptyAction': ['提交选型需求', 'Submit a selection request', 'Gửi yêu cầu chọn lọc'],

  'matrix.eyebrow': ['PARAMETRIC QUICK VIEW', 'PARAMETRIC QUICK VIEW', 'PARAMETRIC QUICK VIEW'],
  'matrix.title': ['关键参数速查', 'Key parameters at a glance', 'Tra cứu nhanh thông số chính'],
  'matrix.desc': [
    '下表仅列已发布型号的公开字段；未确认项标注为待确认，不做推断。',
    'The table lists public fields of published models only; unconfirmed items are marked pending and never inferred.',
    'Bảng chỉ liệt kê trường công khai của model đã công bố; mục chưa xác nhận được đánh dấu chờ xác nhận.'
  ],
  'matrix.col.model': ['料号', 'Part number', 'Mã linh kiện'],
  'matrix.col.name': ['名称', 'Name', 'Tên'],
  'matrix.col.capacity': ['容量', 'Capacity', 'Dung lượng'],
  'matrix.col.interface': ['接口', 'Interface', 'Giao tiếp'],
  'matrix.col.temperature': ['工作温度', 'Temperature', 'Nhiệt độ'],
  'matrix.col.package': ['封装', 'Package', 'Đóng gói'],
  'matrix.col.status': ['状态', 'Status', 'Trạng thái'],
  'matrix.status.confirmed': ['参数已确认', 'Confirmed', 'Đã xác nhận'],
  'matrix.status.pending': ['待确认', 'Pending', 'Chờ xác nhận'],
  'matrix.status.sample': ['示例数据', 'Sample data', 'Dữ liệu mẫu'],
  'matrix.pending': ['待确认', 'Pending', 'Chờ xác nhận'],
  'matrix.open': ['打开完整参数选型表', 'Open the full parametric table', 'Mở bảng chọn thông số đầy đủ'],
  'matrix.empty': ['暂无已发布型号。', 'No published models yet.', 'Chưa có model công bố.'],

  'apps.eyebrow': ['APPLICATIONS', 'APPLICATIONS', 'APPLICATIONS'],
  'apps.title': ['从设备约束出发选型', 'Start from the constraints of your device', 'Bắt đầu từ ràng buộc của thiết bị'],
  'apps.desc': [
    '场景入口只保留与选型直接相关的信息；具体型号仍需按主控、容量与温度逐项确认。',
    'Application entries keep only what matters for selection; the actual model still has to be confirmed against host, capacity and temperature.',
    'Mục ứng dụng chỉ giữ thông tin liên quan đến chọn lọc; model cụ thể vẫn cần xác nhận theo vi điều khiển, dung lượng và nhiệt độ.'
  ],
  'apps.view': ['查看场景', 'View application', 'Xem ứng dụng'],
  'apps.empty': ['暂无已发布应用场景。', 'No published applications yet.', 'Chưa có ứng dụng công bố.'],

  'support.eyebrow': ['ENGINEERING SUPPORT', 'ENGINEERING SUPPORT', 'ENGINEERING SUPPORT'],
  'support.title': ['从选型到量产的四个入口', 'Four entry points from selection to production', 'Bốn điểm vào từ chọn lọc đến sản xuất'],
  'support.selection.title': ['参数选型', 'Parametric selection', 'Chọn theo thông số'],
  'support.selection.desc': ['按容量、接口与温度筛选已发布型号。', 'Filter published models by capacity, interface and temperature.', 'Lọc model đã công bố theo dung lượng, giao tiếp và nhiệt độ.'],
  'support.documents.title': ['技术资料', 'Technical documents', 'Tài liệu kỹ thuật'],
  'support.documents.desc': ['公开资料直接下载，受控资料可提交申请。', 'Public documents download directly; controlled ones can be requested.', 'Tài liệu công khai tải trực tiếp; tài liệu kiểm soát có thể yêu cầu.'],
  'support.sample.title': ['样品与询盘', 'Samples & RFQ', 'Mẫu thử & báo giá'],
  'support.sample.desc': ['提交料号、BOM 或项目需求，由工程团队跟进。', 'Send a part number, BOM or project requirement for engineering follow-up.', 'Gửi mã linh kiện, BOM hoặc yêu cầu dự án để kỹ sư theo dõi.'],
  'support.apps.title': ['应用方案', 'Application notes', 'Ghi chú ứng dụng'],
  'support.apps.desc': ['按行业查看典型约束与选型要点。', 'Review typical constraints and selection notes by industry.', 'Xem ràng buộc điển hình và ghi chú chọn lọc theo ngành.'],

  'news.eyebrow': ['INSIGHTS', 'INSIGHTS', 'INSIGHTS'],
  'news.title': ['选型与采购笔记', 'Selection & sourcing notes', 'Ghi chú chọn lọc & mua hàng'],
  'news.viewAll': ['全部文章', 'All articles', 'Tất cả bài viết'],
  'news.read': ['阅读全文', 'Read article', 'Đọc bài viết'],
  'news.empty': ['暂无已发布文章。', 'No published articles yet.', 'Chưa có bài viết công bố.'],

  'cta.title': ['把料号或 BOM 交给我们的工程团队', 'Send your part number or BOM to our engineering team', 'Gửi mã linh kiện hoặc BOM cho đội ngũ kỹ sư'],
  'cta.desc': [
    '请尽量提供主控平台、接口、容量、工作温度与预计数量；供货与交期以双方确认为准。',
    'Please include host platform, interface, capacity, operating temperature and estimated quantity; supply and lead time are confirmed case by case.',
    'Vui lòng nêu nền tảng vi điều khiển, giao tiếp, dung lượng, nhiệt độ và số lượng dự kiến; nguồn cung và thời gian giao hàng được xác nhận theo từng trường hợp.'
  ],
  'cta.btn': ['提交询盘', 'Submit an RFQ', 'Gửi yêu cầu báo giá'],

  'page.products.title': ['产品中心', 'Products', 'Sản phẩm'],
  'page.products.desc': ['按类目与关键词检索已发布型号。', 'Search published models by category and keyword.', 'Tìm model đã công bố theo danh mục và từ khóa.'],
  'page.products.search': ['搜索料号或名称', 'Search part number or name', 'Tìm mã linh kiện hoặc tên'],
  'page.products.category': ['类目', 'Category', 'Danh mục'],
  'page.products.all': ['全部', 'All', 'Tất cả'],
  'page.products.count': ['个结果', 'results', 'kết quả'],
  'page.products.empty': ['没有匹配的型号。', 'No matching models.', 'Không có model phù hợp.'],
  'page.products.reset': ['清除筛选', 'Clear filters', 'Xóa bộ lọc'],
  'page.products.view': ['查看型号', 'View model', 'Xem model'],

  'page.documents.empty': ['暂无已发布资料。', 'No published documents yet.', 'Chưa có tài liệu công bố.'],

  'page.product.overview': ['产品概览', 'Overview', 'Tổng quan'],
  'page.product.specs': ['关键参数', 'Key specifications', 'Thông số chính'],
  'page.product.documents': ['相关资料', 'Related documents', 'Tài liệu liên quan'],
  'page.product.models': ['同系列型号', 'Models in this series', 'Model cùng dòng'],
  'page.product.inquiry': ['咨询与样品申请', 'Inquiry & sample request', 'Hỏi giá & yêu cầu mẫu'],
  'page.product.series': ['所属系列', 'Series', 'Dòng sản phẩm'],
  'page.product.public': ['下载', 'Download', 'Tải'],
  'page.product.request': ['申请', 'Request', 'Yêu cầu'],
  'page.product.pending': ['待确认', 'Pending', 'Chờ xác nhận'],

  'page.applications.title': ['应用场景', 'Applications', 'Ứng dụng'],
  'page.applications.desc': ['按行业查看典型约束与选型要点。', 'Review typical constraints and selection notes by industry.', 'Xem ràng buộc điển hình và ghi chú chọn lọc theo ngành.'],
  'page.applications.empty': ['暂无已发布应用场景。', 'No published applications yet.', 'Chưa có ứng dụng công bố.'],

  'page.application.needs': ['选型需要确认的信息', 'What to confirm for selection', 'Thông tin cần xác nhận để chọn lọc'],
  'page.application.products': ['相关型号', 'Related models', 'Model liên quan'],
  'page.application.inquiry': ['讨论该场景需求', 'Discuss this application', 'Trao đổi về ứng dụng này'],

  'page.news.title': ['技术文章', 'Insights', 'Bài viết'],
  'page.news.desc': ['技术洞察、应用笔记与公司动态。', 'Technical insights, application notes and company news.', 'Góc nhìn kỹ thuật, ghi chú ứng dụng và tin công ty.'],
  'page.news.empty': ['暂无已发布文章。', 'No published articles yet.', 'Chưa có bài viết công bố.'],
  'page.article.back': ['返回文章列表', 'Back to articles', 'Quay lại danh sách'],

  'page.inquiry.title': ['询盘与样品申请', 'Inquiry & sample request', 'Hỏi giá & yêu cầu mẫu'],
  'page.inquiry.desc': ['填写项目需求，工程团队按您留下的联系方式跟进。', 'Describe your requirement and our engineering team will follow up via the contact you provide.', 'Mô tả yêu cầu, đội ngũ kỹ sư sẽ liên hệ qua thông tin bạn cung cấp.'],
  'page.inquiry.note': ['请尽量提供主控平台、接口、容量、工作温度与预计数量；具体规格及供货信息以双方确认为准。', 'Please include host platform, interface, capacity, operating temperature and estimated quantity; specifications and supply are confirmed case by case.', 'Vui lòng nêu nền tảng, giao tiếp, dung lượng, nhiệt độ và số lượng dự kiến; thông số và nguồn cung được xác nhận theo từng trường hợp.'],

  'page.about.title': ['关于我们', 'About', 'Về chúng tôi'],
  'page.about.desc': ['围绕嵌入式存储，让选型与项目沟通更直接。', 'Focused on embedded storage, making selection and project communication direct.', 'Tập trung vào lưu trữ nhúng, giúp việc chọn lọc và trao đổi dự án trực tiếp hơn.'],
  'page.about.focus': ['本站聚焦', 'What this site covers', 'Trang này tập trung vào'],
  'page.about.unverified': ['企业介绍尚待确认；本站不对未核实的资质、客户及供货能力作出声明。', 'Company profile is pending confirmation; this site makes no claim about unverified certifications, customers or supply capability.', 'Hồ sơ công ty đang chờ xác nhận; trang này không tuyên bố về chứng nhận, khách hàng hay năng lực cung ứng chưa kiểm chứng.'],
  'page.about.contact': ['联系方式', 'Contact', 'Liên hệ'],

  'page.privacy.title': ['隐私说明', 'Privacy notice', 'Thông báo bảo mật'],
  'page.privacy.desc': ['了解本网站如何处理您主动提交的信息。', 'How this site handles the information you submit.', 'Cách trang này xử lý thông tin bạn gửi.'],
  'page.privacy.inquiry': ['咨询信息', 'Inquiry information', 'Thông tin yêu cầu'],
  'page.privacy.inquiryBody': ['提交需求时，我们收集公司名称、联系人、邮箱、可选电话、应用领域及需求描述，用于处理咨询与后续沟通。请勿填写与项目无关的敏感信息。', 'When you submit a request we collect company name, contact person, email, optional phone, application field and requirement description, used to handle the inquiry and follow-up. Please do not include unrelated sensitive information.', 'Khi bạn gửi yêu cầu, chúng tôi thu thập tên công ty, người liên hệ, email, điện thoại tùy chọn, lĩnh vực ứng dụng và mô tả yêu cầu để xử lý và theo dõi. Vui lòng không gửi thông tin nhạy cảm không liên quan.'],
  'page.privacy.analytics': ['访问统计', 'Visit analytics', 'Thống kê truy cập'],
  'page.privacy.analyticsBody': ['网站记录访客 IP（通过可信代理获取时）、服务器接收时间、页面路径、来源页面、浏览器与设备信息、会话标识和性能指标，用于了解访问情况及改善体验。统计不包含表单正文。', 'The site records visitor IP (when provided by a trusted proxy), server time, page path, referrer, browser and device information, session identifier and performance metrics to understand visits and improve the experience. Analytics never include form content.', 'Trang ghi nhận IP (khi được cung cấp bởi proxy tin cậy), thời gian máy chủ, đường dẫn trang, trang nguồn, thông tin trình duyệt và thiết bị, mã phiên và chỉ số hiệu năng để hiểu lượt truy cập và cải thiện trải nghiệm. Thống kê không chứa nội dung biểu mẫu.'],
  'page.privacy.cookies': ['Cookie 与同类技术', 'Cookies and similar technologies', 'Cookie và công nghệ tương tự'],
  'page.privacy.cookiesBody': ['本站只在浏览器里保存两条记录：ic_site_locale 记住您选择的界面语言，ic_consent 记住您对数据用途的选择，两者均保存一年；访问统计使用 sessionStorage 中的会话标识，关闭标签页即消失。在您做出选择之前，页面不加载任何第三方脚本。', 'The site stores only two records in your browser: ic_site_locale remembers your interface language and ic_consent remembers your data-use choice, both kept for one year; analytics use a sessionStorage identifier that disappears when the tab closes. No third-party script loads before you make a choice.', 'Trang chỉ lưu hai bản ghi trong trình duyệt: ic_site_locale ghi nhớ ngôn ngữ giao diện và ic_consent ghi nhớ lựa chọn sử dụng dữ liệu, cả hai giữ một năm; thống kê dùng mã phiên trong sessionStorage biến mất khi đóng tab. Không tải script bên thứ ba trước khi bạn chọn.'],
  'page.privacy.rights': ['访问与管理', 'Access and management', 'Truy cập và quản lý'],
  'page.privacy.rightsBody': ['询盘与访客记录仅供已授权的后台人员查看和跟进。您可通过页脚的联系方式或原咨询渠道提出查阅、更正或删除请求。', 'Inquiry and visit records are only visible to authorised staff for follow-up. You can request access, correction or deletion via the contact details in the footer or your original inquiry channel.', 'Bản ghi yêu cầu và truy cập chỉ hiển thị cho nhân viên được cấp quyền. Bạn có thể yêu cầu truy cập, chỉnh sửa hoặc xóa qua thông tin liên hệ ở chân trang hoặc kênh yêu cầu ban đầu.'],
  'page.privacy.cookiePolicy': ['Cookie 政策', 'Cookie policy', 'Chính sách cookie']
} as const

export type CopyKey = keyof typeof COPY

const INDEX: Record<Locale, number> = { zh: 0, en: 1, vi: 2 }

type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: CopyKey) => string
}

const I18nContext = createContext<I18nValue>({
  locale: 'zh',
  setLocale: () => {},
  t: (key) => COPY[key][0]
})

export function I18nProvider({ children, initialLocale }: { children: React.ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale || 'zh')
  const router = useRouter()

  const value = useMemo<I18nValue>(() => ({
    locale,
    setLocale: (next) => {
      if (next === locale) return
      setLocaleState(next)
      try {
        document.cookie = `ic_site_locale=${next}; path=/; max-age=31536000; SameSite=Lax`
        document.documentElement.lang = next === 'zh' ? 'zh-CN' : next === 'vi' ? 'vi-VN' : 'en-US'
      } catch {
        // 无浏览器环境时忽略
      }
      // cookie 变更后刷新当前路由，让服务端按新语言重取 CMS 内容与 TDK。
      router.refresh()
    },
    t: (key) => COPY[key][INDEX[locale]] ?? COPY[key][1]
  }), [locale, router])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}
