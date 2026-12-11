export type FaqLocale = 'zh' | 'en' | 'vi'
export type FaqCategoryId = 'procurement' | 'samples' | 'customization' | 'quality'
export type FaqTone = 'cyan' | 'purple' | 'emerald' | 'amber'

export interface FaqCard {
  title: string
  value: string
  text: string
  tone?: FaqTone
}

export interface FaqStep {
  label: string
  title?: string
  text: string
}

export type FaqBlock =
  | {kind: 'p'; text: string; strong?: string}
  | {kind: 'rich'; parts: {text: string; strong?: boolean}[]}
  | {kind: 'cards'; intro: string; cards: FaqCard[]}
  | {kind: 'checks'; strong: string; intro: string; items: {lead: string; text: string}[]}
  | {kind: 'pipeline'; title: string; badge: string; steps: FaqStep[]; note: string}
  | {kind: 'features'; intro: string; cards: {title: string; text: string}[]}
  | {kind: 'prompt'; text: string; link: string}
  | {kind: 'timeline'; title: string; steps: FaqStep[]}
  | {kind: 'certs'; intro: string; certs: {code: string; text: string}[]; note: string}

export interface FaqItem {
  id: string
  index: string
  category: FaqCategoryId
  tag: string
  question: string
  blocks: FaqBlock[]
}

export interface FaqCopy {
  eyebrow: string
  titleLead: string
  titleAccent: string
  subtitle: string
  categories: readonly {id: 'all' | FaqCategoryId; label: string}[]
  items: FaqItem[]
  cta: {title: string; body: string; action: string}
}

const CATEGORIES = {
  zh: [
    {id: 'all', label: '全部问题'},
    {id: 'procurement', label: '采购与起订量'},
    {id: 'samples', label: '样品与验证'},
    {id: 'customization', label: '替代与技术支持'},
    {id: 'quality', label: '品质与追溯'}
  ],
  en: [
    {id: 'all', label: 'All Questions'},
    {id: 'procurement', label: 'Procurement & MOQ'},
    {id: 'samples', label: 'Samples & Validation'},
    {id: 'customization', label: 'Alternatives & Support'},
    {id: 'quality', label: 'Quality & Traceability'}
  ],
  vi: [
    {id: 'all', label: 'Tất cả câu hỏi'},
    {id: 'procurement', label: 'Mua sắm & MOQ'},
    {id: 'samples', label: 'Mẫu & xác minh'},
    {id: 'customization', label: 'Thay thế & hỗ trợ'},
    {id: 'quality', label: 'Chất lượng & truy xuất'}
  ]
} as const

export const FAQ_COPY: Record<FaqLocale, FaqCopy> = {
  zh: {
    eyebrow: '06 / 采购与技术常见问题',
    titleLead: '采购与',
    titleAccent: '工程常见问题',
    subtitle:
      '由销售团队与现场应用工程师（FAE）整理：起订量与供货、样品验证、Pin-to-Pin 替代评估与品质追溯的常见问题。',
    categories: CATEGORIES.zh,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: '供货',
        question: '最小起订量（MOQ）是多少？',
        blocks: [
          {
            kind: 'cards',
            intro: '起订量取决于品牌、料号与包装形式，按实际合作清单及订单确认：',
            cards: [
              {
                title: '标准现货',
                value: '按最小包装',
                text: '常见以整卷或最小包装为单位，具体数量以库存与订单确认为准。',
                tone: 'cyan'
              },
              {
                title: '多料号配套',
                value: '同一窗口合并',
                text: 'BOM 内多个料号可在同一供应链窗口内合并采购与交付，减少多供应商沟通成本。',
                tone: 'purple'
              },
              {
                title: '长期项目',
                value: '可协商',
                text: '可根据实际采购计划协商安全库存、分批交付与持续供货安排。',
                tone: 'emerald'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-2',
        index: '02',
        category: 'samples',
        tag: '样品',
        question: '可以申请工程样品吗？',
        blocks: [
          {
            kind: 'checks',
            strong: '可以。对于有明确项目需求的产品，我们可配合提供样品及相关技术资料。',
            intro: '样品与验证按以下方式推进：',
            items: [
              {
                lead: '提交需求',
                text: '提供应用平台、存储容量、性能要求与目标验证时间，便于先做选型匹配。'
              },
              {
                lead: '样品与资料',
                text: '协调样品申请、规格书、选型资料与应用说明；涉及驱动或平台适配的项目，协调品牌方技术资源参与前期沟通。'
              },
              {
                lead: '后续衔接',
                text: '验证通过后衔接小批量采购与批量供货，减少物料准备对研发及验证进度的影响。'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: '交期',
        question: '库存与交期怎么确认？',
        blocks: [
          {
            kind: 'p',
            text: '具体供货品牌、产品型号、库存和交期，以实际合作清单及订单确认为准。'
          },
          {
            kind: 'pipeline',
            title: '从确认到交付',
            badge: '按订单确认',
            steps: [
              {label: '第 1 步', title: '确认料号与数量', text: ''},
              {label: '第 2 步', title: '核对库存与批次', text: ''},
              {label: '第 3 步', title: '安排出库与物流', text: ''}
            ],
            note: '*长期项目及关键物料，可根据实际采购计划协商安全库存、分批交付与持续供货安排。'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: '选型替代',
        question: '可以做 Pin-to-Pin 兼容性评估与国产化替代吗？',
        blocks: [
          {
            kind: 'p',
            text: '可以。针对原有供应链中的成本、交期或供应稳定性问题，可根据现有物料型号寻找潜在替代方案。'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: '参数匹配',
                text: '结合封装、引脚定义、电气参数、接口协议及工作时序做初步匹配和兼容性评估。'
              },
              {
                title: '免改板优先',
                text: '在符合设计条件的情况下，优先评估无需修改 PCB 的替代方案。'
              },
              {
                title: '联合验证',
                text: '涉及固件、驱动或电路调整的项目，配合客户进行进一步验证。'
              }
            ]
          },
          {
            kind: 'prompt',
            text: '具体替代效果及成本变化，需根据实际料号、应用平台和测试结果确认。',
            link: '提交替代需求 →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: '品质',
        question: '品质与批次如何把关？',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: '我们从物料来源、来料检查到批次留档逐层把关，并对交付物料执行 '},
              {text: '外观、X-Ray 与电性三级质检', strong: true},
              {text: '。'}
            ]
          },
          {
            kind: 'timeline',
            title: '三级质检',
            steps: [
              {
                label: 'Level 1',
                text: '外观与丝印检查：激光刻字、表面打磨痕迹、引脚氧化与共面性、编带密封完整度。'
              },
              {
                label: 'Level 2',
                text: 'X-Ray 无损检测：晶圆尺寸、引线框架键合完整性与气孔率，识别空壳件与打磨翻新。'
              },
              {
                label: 'Level 3',
                text: '电性验证：静态功耗、二极管压降曲线与关键引脚阻抗比对，确认符合原厂规格书。'
              }
            ]
          },
          {
            kind: 'p',
            text: '标准产品提供 1 年品质保障，自交付日起计；具体条款以订单确认为准。'
          }
        ]
      },
      {
        id: 'faq-6',
        index: '06',
        category: 'quality',
        tag: '合规',
        question: '选型时要核对哪些行业与车规文件？',
        blocks: [
          {
            kind: 'certs',
            intro: '以下是车载与工业选型常要核对的文件清单。结论由原厂按型号出具，本站只列出已确认的部分：',
            certs: [
              {code: 'IATF 16949', text: '针对制造方的汽车质量管理体系'},
              {code: 'ISO 26262', text: '道路车辆功能安全流程'},
              {code: 'AEC-Q100', text: '温度循环与机械应力考核项'},
              {code: 'RoHS / REACH', text: '欧盟有害物质限值要求'}
            ],
            note: '证书与 IMDS 数据表由原厂或制造方出具；提交型号与用途后，我们代为申请其中可公开的部分。'
          }
        ]
      }
    ],
    cta: {
      title: '没有找到需要的信息？',
      body: '把应用平台、目标料号与项目进度发给我们，由选型与供应链同事一起回复。',
      action: '与我们沟通'
    }
  },
  en: {
    eyebrow: '06 / PROCUREMENT & TECHNICAL FAQ',
    titleLead: 'Procurement & ',
    titleAccent: 'Engineering FAQ',
    subtitle:
      'MOQ and supply, sample validation, Pin-to-Pin evaluation and lot traceability — compiled by our sales and FAE teams.',
    categories: CATEGORIES.en,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: 'Supply',
        question: 'What is the Minimum Order Quantity (MOQ)?',
        blocks: [
          {
            kind: 'cards',
            intro: 'MOQ depends on brand, part number and packaging, and is confirmed against the actual cooperation list and order:',
            cards: [
              {
                title: 'Standard in stock',
                value: 'Per minimum pack',
                text: 'Usually a full reel or the minimum pack; the exact quantity follows stock and order confirmation.',
                tone: 'cyan'
              },
              {
                title: 'Multi-line BOM',
                value: 'One supply window',
                text: 'Several part numbers on one BOM can be purchased and delivered through the same supply window, cutting supplier coordination effort.',
                tone: 'purple'
              },
              {
                title: 'Long-term projects',
                value: 'Negotiable',
                text: 'Buffer stock, split deliveries and continuous supply can be agreed against the actual purchasing plan.',
                tone: 'emerald'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-2',
        index: '02',
        category: 'samples',
        tag: 'Samples',
        question: 'Can I request engineering samples?',
        blocks: [
          {
            kind: 'checks',
            strong: 'Yes. For products with a defined project requirement, we can supply samples together with related technical documents.',
            intro: 'Samples and validation move forward as follows:',
            items: [
              {
                lead: 'Share the requirement',
                text: 'Tell us the application platform, storage capacity, performance target and validation timing so selection can be matched first.'
              },
              {
                lead: 'Samples and documents',
                text: 'We coordinate sample requests, datasheets, selection guides and application notes; for driver or platform adaptation, manufacturer technical resources join the early discussion.'
              },
              {
                lead: 'Moving to volume',
                text: 'Once validated, low-volume purchasing and volume supply follow, so material preparation does not hold up development.'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: 'Lead time',
        question: 'How are stock and lead time confirmed?',
        blocks: [
          {
            kind: 'p',
            text: 'The specific brand, part number, stock and lead time are confirmed against the actual cooperation list and order.'
          },
          {
            kind: 'pipeline',
            title: 'From confirmation to delivery',
            badge: 'Confirmed per order',
            steps: [
              {label: 'Step 1', title: 'Confirm part numbers and quantity', text: ''},
              {label: 'Step 2', title: 'Check stock and lots', text: ''},
              {label: 'Step 3', title: 'Arrange release and logistics', text: ''}
            ],
            note: '*For long-term projects and critical parts, buffer stock, split deliveries and continuous supply can be agreed against the actual purchasing plan.'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: 'Alternatives',
        question: 'Can you assess Pin-to-Pin compatibility and domestic alternatives?',
        blocks: [
          {
            kind: 'p',
            text: 'Yes. Where cost, lead time or supply stability is a problem in the existing supply chain, we look for potential alternatives based on the current part number.'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: 'Parameter matching',
                text: 'Package, pin-out, electrical parameters, interface protocol and timing are matched to make an initial compatibility assessment.'
              },
              {
                title: 'No PCB change first',
                text: 'Where design conditions allow, drop-in alternatives that need no PCB change are evaluated first.'
              },
              {
                title: 'Joint validation',
                text: 'Projects involving firmware, driver or circuit changes are validated further together with the customer.'
              }
            ]
          },
          {
            kind: 'prompt',
            text: 'Actual replacement results and cost changes depend on the part number, application platform and test results.',
            link: 'Submit a replacement request →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: 'Quality',
        question: 'How is quality and lot control handled?',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: 'We control material source, incoming inspection and lot records level by level, and run '},
              {text: 'visual, X-ray and electrical QC', strong: true},
              {text: ' on delivered material.'}
            ]
          },
          {
            kind: 'timeline',
            title: 'Three-level QC',
            steps: [
              {
                label: 'Level 1',
                text: 'Visual and marking inspection: laser marking, surface grinding marks, lead oxidation and coplanarity, tape-and-reel seal integrity.'
              },
              {
                label: 'Level 2',
                text: 'X-ray non-destructive inspection: die size, lead-frame bond integrity and void rate, identifying empty packages and re-surfaced parts.'
              },
              {
                label: 'Level 3',
                text: 'Electrical verification: static power, diode drop curves and key-pin impedance compared against the original datasheet.'
              }
            ]
          },
          {
            kind: 'p',
            text: 'Standard products carry a one-year quality warranty from the delivery date; the exact terms follow the order confirmation.'
          }
        ]
      },
      {
        id: 'faq-6',
        index: '06',
        category: 'quality',
        tag: 'Compliance',
        question: 'Which industry and automotive documents should I check when selecting?',
        blocks: [
          {
            kind: 'certs',
            intro: 'These are the documents that come up in automotive and industrial selection. Conclusions are issued by the manufacturer per ordering code; below is what we have confirmed:',
            certs: [
              {code: 'IATF 16949', text: 'Automotive QMS for the manufacturer'},
              {code: 'ISO 26262', text: 'Road-vehicle functional safety process'},
              {code: 'AEC-Q100', text: 'Thermal cycling and mechanical stress scope'},
              {code: 'RoHS / REACH', text: 'EU substance restriction limits'}
            ],
            note: 'Certificates and IMDS sheets are issued by the manufacturer. Send the ordering code and use case, and we will request whatever is publicly releasable.'
          }
        ]
      }
    ],
    cta: {
      title: 'Cannot find what you need?',
      body: 'Send us your platform, target part numbers and project timing, and our selection and supply chain colleagues will reply together.',
      action: 'Talk to our team'
    }
  },
  vi: {
    eyebrow: '06 / CÂU HỎI MUA SẮM & KỸ THUẬT',
    titleLead: 'Mua sắm & ',
    titleAccent: 'Kỹ thuật FAQ',
    subtitle:
      'MOQ và cung ứng, xác minh mẫu, đánh giá Pin-to-Pin và truy xuất theo lô — do đội ngũ kinh doanh và FAE tổng hợp.',
    categories: CATEGORIES.vi,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: 'Cung ứng',
        question: 'Số lượng đặt hàng tối thiểu (MOQ) là bao nhiêu?',
        blocks: [
          {
            kind: 'cards',
            intro: 'MOQ phụ thuộc thương hiệu, mã hàng và hình thức đóng gói, được xác nhận theo danh mục hợp tác và đơn hàng thực tế:',
            cards: [
              {
                title: 'Hàng có sẵn tiêu chuẩn',
                value: 'Theo đóng gói tối thiểu',
                text: 'Thường tính theo cuộn hoặc đóng gói nhỏ nhất; số lượng cụ thể theo tồn kho và xác nhận đơn hàng.',
                tone: 'cyan'
              },
              {
                title: 'Nhiều mã hàng cùng BOM',
                value: 'Một cửa sổ cung ứng',
                text: 'Nhiều mã hàng trong cùng một BOM có thể mua và giao trong cùng cửa sổ cung ứng, giảm công điều phối nhà cung cấp.',
                tone: 'purple'
              },
              {
                title: 'Dự án dài hạn',
                value: 'Có thể thương lượng',
                text: 'Có thể thỏa thuận tồn kho an toàn, giao hàng chia lô và cung ứng liên tục theo kế hoạch mua thực tế.',
                tone: 'emerald'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-2',
        index: '02',
        category: 'samples',
        tag: 'Mẫu',
        question: 'Có thể yêu cầu mẫu kỹ thuật không?',
        blocks: [
          {
            kind: 'checks',
            strong: 'Có. Với sản phẩm có yêu cầu dự án rõ ràng, chúng tôi có thể cung cấp mẫu kèm tài liệu kỹ thuật liên quan.',
            intro: 'Mẫu và xác minh được triển khai như sau:',
            items: [
              {
                lead: 'Gửi yêu cầu',
                text: 'Cho chúng tôi biết nền tảng ứng dụng, dung lượng, yêu cầu hiệu năng và thời điểm xác minh để đối chiếu chọn linh kiện trước.'
              },
              {
                lead: 'Mẫu và tài liệu',
                text: 'Điều phối yêu cầu mẫu, datasheet, tài liệu chọn linh kiện và hướng dẫn ứng dụng; với dự án cần driver hoặc thích ứng nền tảng, nguồn lực kỹ thuật của thương hiệu sẽ tham gia trao đổi ban đầu.'
              },
              {
                lead: 'Chuyển sang hàng loạt',
                text: 'Sau khi xác minh, chuyển sang mua số lượng nhỏ và cung ứng hàng loạt, giảm ảnh hưởng của khâu chuẩn bị vật tư đến tiến độ R&D.'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: 'Thời gian giao',
        question: 'Tồn kho và thời gian giao được xác nhận thế nào?',
        blocks: [
          {
            kind: 'p',
            text: 'Thương hiệu, mã hàng, tồn kho và thời gian giao cụ thể được xác nhận theo danh mục hợp tác và đơn hàng thực tế.'
          },
          {
            kind: 'pipeline',
            title: 'Từ xác nhận đến giao hàng',
            badge: 'Xác nhận theo đơn',
            steps: [
              {label: 'Bước 1', title: 'Xác nhận mã hàng và số lượng', text: ''},
              {label: 'Bước 2', title: 'Đối chiếu tồn kho và lô', text: ''},
              {label: 'Bước 3', title: 'Sắp xếp xuất kho và logistics', text: ''}
            ],
            note: '*Với dự án dài hạn và vật tư quan trọng, có thể thỏa thuận tồn kho an toàn, giao hàng chia lô và cung ứng liên tục theo kế hoạch mua thực tế.'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: 'Thay thế',
        question: 'Có đánh giá tương thích Pin-to-Pin và phương án thay thế nội địa không?',
        blocks: [
          {
            kind: 'p',
            text: 'Có. Với vấn đề chi phí, thời gian giao hoặc độ ổn định nguồn cung trong chuỗi cung ứng hiện tại, chúng tôi tìm phương án thay thế tiềm năng dựa trên mã hàng hiện có.'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: 'Đối chiếu thông số',
                text: 'Đối chiếu đóng gói, định nghĩa chân, thông số điện, giao thức giao tiếp và timing để đánh giá tương thích ban đầu.'
              },
              {
                title: 'Ưu tiên không sửa PCB',
                text: 'Trong điều kiện thiết kế cho phép, ưu tiên đánh giá phương án thay thế không cần sửa PCB.'
              },
              {
                title: 'Xác minh cùng khách hàng',
                text: 'Dự án cần điều chỉnh firmware, driver hoặc mạch sẽ được xác minh thêm cùng khách hàng.'
              }
            ]
          },
          {
            kind: 'prompt',
            text: 'Hiệu quả thay thế và thay đổi chi phí phụ thuộc mã hàng, nền tảng ứng dụng và kết quả kiểm thử.',
            link: 'Gửi yêu cầu thay thế →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: 'Chất lượng',
        question: 'Chất lượng và lô hàng được kiểm soát thế nào?',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: 'Chúng tôi kiểm soát nguồn vật tư, kiểm tra đầu vào và lưu hồ sơ lô theo từng cấp, đồng thời thực hiện '},
              {text: 'kiểm định ba cấp: ngoại quan, X-Ray và điện tính', strong: true},
              {text: ' trên vật tư giao hàng.'}
            ]
          },
          {
            kind: 'timeline',
            title: 'Kiểm định ba cấp',
            steps: [
              {
                label: 'Cấp 1',
                text: 'Kiểm tra ngoại quan và ký tự: khắc laser, vết mài bề mặt, oxy hóa chân, độ đồng phẳng, độ kín cuộn băng.'
              },
              {
                label: 'Cấp 2',
                text: 'Kiểm tra X-Ray không phá hủy: kích thước die, độ toàn vẹn mối liên kết khung dẫn và tỷ lệ rỗng.'
              },
              {
                label: 'Cấp 3',
                text: 'Xác minh điện tính: công suất tĩnh, đường cong sụt áp diode và trở kháng chân chính so với datasheet gốc.'
              }
            ]
          },
          {
            kind: 'p',
            text: 'Sản phẩm tiêu chuẩn có bảo hành chất lượng 1 năm kể từ ngày giao hàng; điều khoản cụ thể theo xác nhận đơn hàng.'
          }
        ]
      },
      {
        id: 'faq-6',
        index: '06',
        category: 'quality',
        tag: 'Tuân thủ',
        question: 'Khi lựa chọn cần đối chiếu tài liệu tuân thủ và tài liệu ô tô nào?',
        blocks: [
          {
            kind: 'certs',
            intro: 'Đây là các tài liệu thường gặp khi chọn cho ô tô và công nghiệp. Kết luận do nhà sản xuất cấp theo từng mã đặt hàng; phần dưới đây là những gì chúng tôi đã xác minh:',
            certs: [
              {code: 'IATF 16949', text: 'Hệ thống chất lượng dành cho nhà sản xuất'},
              {code: 'ISO 26262', text: 'Quy trình an toàn chức năng cho xe'},
              {code: 'AEC-Q100', text: 'Các hạng mục kiểm nghiệm ứng suất'},
              {code: 'RoHS / REACH', text: 'Giới hạn chất cấm theo quy định EU'}
            ],
            note: 'Chứng chỉ và bảng dữ liệu IMDS do nhà sản xuất cấp; gửi mã đặt hàng và nhu cầu, chúng tôi xin phần được phép công khai.'
          }
        ]
      }
    ],
    cta: {
      title: 'Không tìm thấy thông tin bạn cần?',
      body: 'Gửi cho chúng tôi nền tảng, mã hàng mục tiêu và tiến độ dự án; đội ngũ chọn linh kiện và chuỗi cung ứng sẽ phản hồi cùng nhau.',
      action: 'Liên hệ với chúng tôi'
    }
  }
}

/* 把带样式的正文块拍平成纯文本，供 FAQPage 结构化数据使用（同一份问答，不另写一遍）。 */
function blockText(block: FaqBlock): string {
  switch (block.kind) {
    case 'p':
      return [block.strong, block.text].filter(Boolean).join('')
    case 'rich':
      return block.parts.map(part => part.text).join('')
    case 'cards':
      return [block.intro, block.cards.map(card => `${card.title}：${card.value}。${card.text}`).join('；')].join(' ')
    case 'checks':
      return [block.strong, block.intro, block.items.map(item => `${item.lead}：${item.text}`).join('；')]
        .filter(Boolean)
        .join(' ')
    case 'pipeline':
      return [
        block.title,
        block.steps.map(step => `${step.label}${step.title ? ` ${step.title}` : ''}：${step.text}`).join('；'),
        block.note
      ]
        .filter(Boolean)
        .join(' ')
    case 'features':
      return [block.intro, block.cards.map(card => `${card.title}：${card.text}`).join('；')].join(' ')
    case 'prompt':
      return block.text
    case 'timeline':
      return [
        block.title,
        block.steps.map(step => `${step.label}${step.title ? ` ${step.title}` : ''}：${step.text}`).join('；')
      ].join(' ')
    case 'certs':
      return [block.intro, block.certs.map(cert => `${cert.code}：${cert.text}`).join('；'), block.note]
        .filter(Boolean)
        .join(' ')
  }
}

export function faqSchemaItems(copy: FaqCopy): Array<{question: string; answer: string}> {
  return copy.items.map(item => ({
    question: item.question,
    answer: item.blocks.map(blockText).filter(Boolean).join('\n'),
  }))
}
