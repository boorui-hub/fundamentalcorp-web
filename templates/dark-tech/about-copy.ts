export type AboutBrand = { name: string; muted?: boolean }

export type AboutCopy = {
  hero: {
    label: string
    title: string
    body: string
    primaryCta: string
    secondaryCta: string
    categoriesLabel: string
    categories: string[]
  }
  about: {
    eyebrow: string
    title: string
    body: string
    stats: { value: string; label: string }[]
    cityImageAlt: string
    noteTitle: string
    noteBody: string
  }
  products: {
    eyebrow: string
    title: string
    lead: string
    items: string[]
    allLink: string
    storageLink: string
  }
  applications: {
    eyebrow: string
    title: string
    lead: string
    cta: string
    items: { title: string; alt: string }[]
  }
  brands: {
    eyebrow: string
    title: string
    lead: string
    items: AboutBrand[]
    more: string
    mapAlt: string
  }
  process: {
    eyebrow: string
    title: string
    lead: string
    steps: { title: string; body: string }[]
  }
  team: {
    eyebrow: string
    title: string
    body: string
    cta: string
    imageAlt: string
  }
  cta: {
    title: string
    button: string
  }
}

const PRODUCT_ITEMS = ['eMMC', 'UFS', 'LPDDR', 'NAND', 'eMCP', 'uMCP', 'ePOP', 'SLC / MLC / QLC']
const CHIP_ITEMS = ['eMMC', 'UFS', 'LPDDR', 'eMCP', 'uMCP', 'SSD']

const VI: AboutCopy = {
  hero: {
    label: 'Fundamental Innovation Lab',
    title: 'Nhà cung cấp giải pháp bộ nhớ hàng đầu cho khách hàng toàn cầu',
    body: 'Chúng tôi chuyên cung cấp các giải pháp lưu trữ hiệu năng cao, chất lượng ổn định, đa dạng mẫu mã, đáp ứng mọi nhu cầu của OEM trong và ngoài nước.',
    primaryCta: 'Xem danh sách sản phẩm',
    secondaryCta: 'Liên hệ tư vấn',
    categoriesLabel: 'Danh mục bộ nhớ',
    categories: CHIP_ITEMS,
  },
  about: {
    eyebrow: 'Về chúng tôi',
    title: 'Đồng hành cùng doanh nghiệp trên hành trình công nghệ',
    body: 'Fundamental Innovation Limited là một trong những đối tác đáng tin cậy của OEM Việt Nam. Chúng tôi cung cấp giải pháp lưu trữ chất lượng cao cho các thiết bị điện tử, từ điện thoại thông minh, máy tính bảng đến các ứng dụng công nghiệp và AIoT. Với đội ngũ chuyên nghiệp, giải pháp linh hoạt và dịch vụ tận tâm, chúng tôi luôn sẵn sàng hỗ trợ doanh nghiệp trên chặng đường đổi mới.',
    stats: [
      { value: '3+', label: 'Chuyên gia sản phẩm chất lượng' },
      { value: '247+', label: 'Đối tác chuỗi cung ứng' },
      { value: 'Global', label: 'Mạng lưới toàn cầu' },
      { value: '100%', label: 'Cam kết hàng chính hãng, nguồn gốc rõ ràng' },
    ],
    cityImageAlt: 'Skyline TP. Hồ Chí Minh về đêm',
    noteTitle: 'Trụ sở tại TP.HCM',
    noteBody: 'Khách hàng có thể đến trực tiếp trụ sở hoặc kết nối qua website để được tư vấn nhanh chóng.',
  },
  products: {
    eyebrow: 'Danh mục sản phẩm',
    title: 'Đầy đủ các giải pháp lưu trữ cho mọi nhu cầu',
    lead: 'Từ bộ nhớ nhúng đến các giải pháp lưu trữ hiệu năng cao, chúng tôi cung cấp đa dạng sản phẩm, tối ưu cho từng thiết bị và ứng dụng thực tế.',
    items: PRODUCT_ITEMS,
    allLink: 'Xem tất cả sản phẩm',
    storageLink: 'SSD / DDR / TF·SD',
  },
  applications: {
    eyebrow: 'Ứng dụng',
    title: 'Giải pháp lưu trữ cho nhiều ngành công nghiệp',
    lead: 'Sản phẩm của chúng tôi được ứng dụng rộng rãi trong nhiều lĩnh vực, từ sản xuất công nghiệp, ô tô, y tế đến AIoT và thiết bị di động, đáp ứng yêu cầu khắt khe về độ bền và hiệu năng.',
    cta: 'Liên hệ ngay',
    items: [
      { title: 'Công nghiệp', alt: 'Công nghiệp' },
      { title: 'Ô tô', alt: 'Ô tô' },
      { title: 'Y tế', alt: 'Y tế' },
      { title: 'AIoT', alt: 'AIoT' },
      { title: 'Thiết bị di động', alt: 'Thiết bị di động' },
    ],
  },
  brands: {
    eyebrow: 'Chất lượng uy tín',
    title: 'Sản phẩm từ các thương hiệu uy tín',
    lead: 'Chúng tôi hợp tác với các nhà sản xuất bộ nhớ hàng đầu thế giới, mang đến sản phẩm chính hãng, hiệu năng ổn định và bảo hành rõ ràng cho khách hàng.',
    items: [
      { name: 'FORESÉE' },
      { name: 'H-FLASH' },
      { name: 'Longsys' },
      { name: 'LUXSHARE' },
      { name: 'CZMT', muted: true },
      { name: 'VIMTC', muted: true },
      { name: 'D-Materials', muted: true },
      { name: '...', muted: true },
    ],
    more: 'Xem thêm',
    mapAlt: 'Bản đồ thế giới',
  },
  process: {
    eyebrow: 'Quy trình hỗ trợ',
    title: 'Tư vấn và hỗ trợ sau bán hàng',
    lead: 'Chúng tôi luôn sẵn sàng lắng nghe và đồng hành cùng khách hàng trong suốt quá trình từ lựa chọn giải pháp đến sau khi triển khai.',
    steps: [
      { title: 'Tư vấn giải pháp', body: 'Đội ngũ kỹ thuật hiểu rõ nhu cầu và tư vấn giải pháp phù hợp.' },
      { title: 'Gửi mẫu & kiểm tra', body: 'Hỗ trợ sample và đánh giá thực tế trước khi triển khai.' },
      { title: 'Đặt hàng & giao hàng', body: 'Quy trình nhanh chóng, linh hoạt theo tiến độ dự án.' },
      { title: 'Hỗ trợ kỹ thuật', body: 'Đồng hành dài hạn, xử lý nhanh mọi phát sinh sau bán hàng.' },
    ],
  },
  team: {
    eyebrow: 'Đội ngũ',
    title: 'Đội ngũ chuyên nghiệp, giàu kinh nghiệm',
    body: 'Chúng tôi tự hào sở hữu đội ngũ am hiểu sâu về công nghệ bộ nhớ và thị trường Việt Nam. Luôn sẵn sàng tư vấn giải pháp tối ưu, hỗ trợ kỹ thuật tận nơi và đồng hành cùng doanh nghiệp trong từng dự án.',
    cta: 'Tìm hiểu thêm',
    imageAlt: 'Đội ngũ kỹ sư Fundamental',
  },
  cta: {
    title: 'Bạn cần tư vấn giải pháp lưu trữ?',
    button: 'Liên hệ ngay',
  },
}

const EN: AboutCopy = {
  hero: {
    label: 'Fundamental Innovation Lab',
    title: 'Leading memory solution provider for customers worldwide',
    body: 'We specialize in high-performance, reliable and diverse storage solutions that meet every OEM requirement in Vietnam and abroad.',
    primaryCta: 'View product list',
    secondaryCta: 'Talk to our team',
    categoriesLabel: 'Memory categories',
    categories: CHIP_ITEMS,
  },
  about: {
    eyebrow: 'About us',
    title: 'Supporting businesses on their technology journey',
    body: 'Fundamental Innovation Limited is a trusted partner to OEMs in Vietnam. We deliver high-quality storage solutions for electronic devices, from smartphones and tablets to industrial and AIoT applications. With a professional team, flexible solutions and attentive service, we are ready to support your next step in innovation.',
    stats: [
      { value: '3+', label: 'Quality product specialists' },
      { value: '247+', label: 'Supply chain partners' },
      { value: 'Global', label: 'Global network' },
      { value: '100%', label: 'Genuine products with clear origin' },
    ],
    cityImageAlt: 'Ho Chi Minh City skyline at night',
    noteTitle: 'Headquarters in Ho Chi Minh City',
    noteBody: 'You can visit our office directly or contact us through the website for a quick consultation.',
  },
  products: {
    eyebrow: 'Product categories',
    title: 'A complete range of storage solutions for every need',
    lead: 'From embedded memory to high-performance storage, we offer a diverse portfolio optimized for each device and real-world application.',
    items: PRODUCT_ITEMS,
    allLink: 'View all products',
    storageLink: 'SSD / DDR / TF·SD',
  },
  applications: {
    eyebrow: 'Applications',
    title: 'Storage solutions for multiple industries',
    lead: 'Our products are widely used across industrial manufacturing, automotive, medical, AIoT and mobile devices, meeting strict requirements for durability and performance.',
    cta: 'Contact us',
    items: [
      { title: 'Industrial', alt: 'Industrial' },
      { title: 'Automotive', alt: 'Automotive' },
      { title: 'Medical', alt: 'Medical' },
      { title: 'AIoT', alt: 'AIoT' },
      { title: 'Mobile devices', alt: 'Mobile devices' },
    ],
  },
  brands: {
    eyebrow: 'Proven quality',
    title: 'Products from trusted brands',
    lead: 'We partner with leading global memory manufacturers to bring customers genuine products, stable performance and clear warranty terms.',
    items: [
      { name: 'FORESÉE' },
      { name: 'H-FLASH' },
      { name: 'Longsys' },
      { name: 'LUXSHARE' },
      { name: 'CZMT', muted: true },
      { name: 'VIMTC', muted: true },
      { name: 'D-Materials', muted: true },
      { name: '...', muted: true },
    ],
    more: 'Learn more',
    mapAlt: 'World map',
  },
  process: {
    eyebrow: 'Support process',
    title: 'Consultation and after-sales support',
    lead: 'We are always ready to listen and stay with you from solution selection through post-deployment support.',
    steps: [
      { title: 'Solution consultation', body: 'Our engineering team understands your needs and recommends a suitable solution.' },
      { title: 'Sample & validation', body: 'Sample support and real-world evaluation before deployment.' },
      { title: 'Ordering & delivery', body: 'Fast, flexible processes aligned with your project schedule.' },
      { title: 'Technical support', body: 'Long-term partnership and fast handling of after-sales issues.' },
    ],
  },
  team: {
    eyebrow: 'Our team',
    title: 'A professional, experienced team',
    body: 'We are proud of a team with deep expertise in memory technology and the Vietnamese market. We are always ready to advise on optimal solutions, provide on-site technical support and accompany your business on every project.',
    cta: 'Learn more',
    imageAlt: 'Fundamental engineering team',
  },
  cta: {
    title: 'Need advice on a storage solution?',
    button: 'Contact us',
  },
}

const ZH: AboutCopy = {
  hero: {
    label: 'Fundamental Innovation Lab',
    title: '面向全球客户的领先存储解决方案供应商',
    body: '我们专注提供高性能、品质稳定、品类丰富的存储解决方案，满足国内外 OEM 的多样化需求。',
    primaryCta: '查看产品列表',
    secondaryCta: '联系咨询',
    categoriesLabel: '存储品类',
    categories: CHIP_ITEMS,
  },
  about: {
    eyebrow: '关于我们',
    title: '与企业同行于技术变革之路',
    body: 'Fundamental Innovation Limited 是越南 OEM 值得信赖的合作伙伴。我们为智能手机、平板电脑、工业与 AIoT 等电子设备提供高品质存储解决方案，凭借专业团队、灵活方案与用心服务，随时支持企业的创新进程。',
    stats: [
      { value: '3+', label: '优质产品专家' },
      { value: '247+', label: '供应链合作伙伴' },
      { value: 'Global', label: '全球网络' },
      { value: '100%', label: '原厂正品，来源清晰' },
    ],
    cityImageAlt: '胡志明市夜景天际线',
    noteTitle: '总部位于胡志明市',
    noteBody: '客户可直接到访总部，或通过网站与我们联系，快速获得咨询。',
  },
  products: {
    eyebrow: '产品品类',
    title: '满足各类需求的完整存储解决方案',
    lead: '从嵌入式存储到高性能存储，我们提供多样化产品，针对不同设备与实际应用进行优化。',
    items: PRODUCT_ITEMS,
    allLink: '查看全部产品',
    storageLink: 'SSD / DDR / TF·SD',
  },
  applications: {
    eyebrow: '应用领域',
    title: '面向多个行业的存储解决方案',
    lead: '我们的产品广泛应用于工业生产、汽车、医疗、AIoT 与移动设备等领域，满足严苛的耐用性与性能要求。',
    cta: '立即联系',
    items: [
      { title: '工业', alt: '工业' },
      { title: '汽车', alt: '汽车' },
      { title: '医疗', alt: '医疗' },
      { title: 'AIoT', alt: 'AIoT' },
      { title: '移动设备', alt: '移动设备' },
    ],
  },
  brands: {
    eyebrow: '品质信赖',
    title: '来自可靠品牌的产品',
    lead: '我们与全球领先存储制造商合作，为客户提供正品、稳定性能与清晰保修服务。',
    items: [
      { name: 'FORESÉE' },
      { name: 'H-FLASH' },
      { name: 'Longsys' },
      { name: 'LUXSHARE' },
      { name: 'CZMT', muted: true },
      { name: 'VIMTC', muted: true },
      { name: 'D-Materials', muted: true },
      { name: '...', muted: true },
    ],
    more: '了解更多',
    mapAlt: '世界地图',
  },
  process: {
    eyebrow: '支持流程',
    title: '咨询与售后支持',
    lead: '从方案选择到部署上线，我们始终倾听并与客户同行。',
    steps: [
      { title: '方案咨询', body: '技术团队深入了解需求，提供合适方案。' },
      { title: '送样与测试', body: '支持样品与实际评估，确认后再导入。' },
      { title: '下单与交付', body: '流程快捷灵活，配合项目进度。' },
      { title: '技术支持', body: '长期陪伴，快速处理售后问题。' },
    ],
  },
  team: {
    eyebrow: '团队',
    title: '专业且经验丰富的团队',
    body: '我们拥有深刻理解存储技术与越南市场的团队，随时提供优选方案咨询、现场技术支持，并在每个项目中与企业同行。',
    cta: '了解更多',
    imageAlt: 'Fundamental 工程师团队',
  },
  cta: {
    title: '需要存储解决方案咨询？',
    button: '立即联系',
  },
}

export const ABOUT_COPY: Record<'zh' | 'en' | 'vi', AboutCopy> = { zh: ZH, en: EN, vi: VI }
