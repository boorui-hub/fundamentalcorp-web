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
    {id: 'procurement', label: '采购与 MOQ'},
    {id: 'samples', label: '工程样品与 EVB'},
    {id: 'customization', label: '固件与定制规格'},
    {id: 'quality', label: 'RMA 与质量'}
  ],
  en: [
    {id: 'all', label: 'All Questions'},
    {id: 'procurement', label: 'Procurement & MOQ'},
    {id: 'samples', label: 'Engineering Samples & EVB'},
    {id: 'customization', label: 'Firmware & Custom Specs'},
    {id: 'quality', label: 'RMA & Certifications'}
  ],
  vi: [
    {id: 'all', label: 'Tất cả câu hỏi'},
    {id: 'procurement', label: 'Mua sắm & MOQ'},
    {id: 'samples', label: 'Mẫu kỹ thuật & EVB'},
    {id: 'customization', label: 'Firmware & Thông số tùy chỉnh'},
    {id: 'quality', label: 'RMA & Chứng nhận'}
  ]
} as const

export const FAQ_COPY: Record<FaqLocale, FaqCopy> = {
  zh: {
    eyebrow: '06 / 采购与技术常见问题',
    titleLead: '采购与',
    titleAccent: '工程常见问题',
    subtitle:
      '由销售团队与现场应用工程师（FAE）团队整理的采购流程、样品寄送、宽温与可靠性、固件定制常见问题。',
    categories: CATEGORIES.zh,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: '采购',
        question: '最小起订量（MOQ）是多少？',
        blocks: [
          {
            kind: 'cards',
            intro: 'MOQ 取决于元器件的定制程度与封装生产要求：',
            cards: [
              {
                title: '标准现货',
                value: '1 卷 / 1,000 颗',
                text: '仓库现货，支持快速自动化出库。',
                tone: 'cyan'
              },
              {
                title: '定制镭雕 / 编带',
                value: '3,000 - 5,000 颗',
                text: '可按需定制卷标、编带包装或防伪标识。',
                tone: 'purple'
              },
              {
                title: '专属定制 ASIC',
                value: '可协商（试产约 500 颗）',
                text: '为优质战略伙伴提供灵活的爬坡量产支持。',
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
        tag: '评估',
        question: '企业客户可以申请免费工程样品吗？',
        blocks: [
          {
            kind: 'checks',
            strong: '可以。通过资质审核的一级客户与企业设计公司可获得免费工程样品套件。',
            intro: '经我们现场工程团队确认您的系统架构需求或原理图设计后：',
            items: [
              {
                lead: '交付周期',
                text: '通过优先国际航空快递，在 24–48 小时内从区域枢纽发出。'
              },
              {
                lead: '样品包',
                text: '最多包含 10 颗 IC、参考原理图与 PCB 设计指南、驱动 SDK 及散热参数。'
              },
              {
                lead: 'FAE 支持',
                text: '调试期间可通过专属 Slack/Teams 通道与专属 FAE 沟通。'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: '物流',
        question: '标准交期是多久？旺季会延长吗？',
        blocks: [
          {
            kind: 'p',
            text: '标准编带包装产品的基准交期为 2 至 4 周。在第三、四季度汽车与工业旺季，标准交期可能延长至 6 至 8 周。'
          },
          {
            kind: 'pipeline',
            title: '生产与物流流程',
            badge: '滚动安全库存可用',
            steps: [
              {label: '第 0 - 1 周', title: '晶圆测试与制造', text: ''},
              {label: '第 2 - 3 周', title: '封装与老化', text: ''},
              {label: '第 4 周', title: '质量检验与快速发运', text: ''}
            ],
            note: '*战略客户可建立寄售安全库存或滚动 12 个月需求预测，实现零天释放锁定。'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: '核心工程',
        question: '支持客制化（非标）定制开发吗？',
        blocks: [
          {
            kind: 'p',
            text: '全面支持定制：专属固件调校（分区方案、PLP 掉电保护等级、磨损均衡算法）、激光打标，以及在 FAE 直接监督下的特殊封装尺寸。'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: '固件调校',
                text: '定制分区架构、掉电保护（PLP）时序校准与关键任务磨损均衡算法。'
              },
              {
                title: '定制封装',
                text: '高精度激光 QR/2D Datamatrix 雕刻、保形涂层公差与基板厚度适配。'
              },
              {
                title: 'FAE 直接监督',
                text: '从规格定义、DVT（设计验证）到大批量量产，全程配备专属资深 FAE。'
              }
            ]
          },
          {
            kind: 'prompt',
            text: '需要特定的固件寄存器映射或 BGA 植球方案？',
            link: '提交规格需求 →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: '质量与 RMA',
        question: '质保政策与失效分析（RMA）流程是怎样的？',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: '标准商用产品提供 '},
              {text: '3 年质保', strong: true},
              {text: '，标注为车规/工业宽温等级的产品提供 '},
              {text: '5 至 7 年延长更换保证', strong: true},
              {text: '。'}
            ]
          },
          {
            kind: 'timeline',
            title: '标准 8D 失效分析（FA）SLA',
            steps: [
              {
                label: '第 1 步（24 小时）',
                text: 'RMA 授权、初步分类受理与初始电性能筛选测试。'
              },
              {
                label: '第 2 步（72 小时）',
                text: '无损 X 射线检查、SAM 声学扫描成像及初步 3D 报告。'
              },
              {
                label: '第 3 步（10 天）',
                text: '完整 8D 根因报告，包含开封装、FIB 截面分析及纠正措施矩阵。'
              }
            ]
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
      title: '没有找到您需要的技术方案答案？',
      body: '我们的资深 FAE 每天都会评估定制引脚、电源状态与固件规格。',
      action: '咨询首席工程师'
    }
  },
  en: {
    eyebrow: '06 / PROCUREMENT & TECHNICAL FAQ',
    titleLead: 'Procurement & ',
    titleAccent: 'Engineering FAQ',
    subtitle:
      'Frequently asked procurement protocols, sample dispatches, automotive certifications, and custom firmware architecture compiled by our Sales and FAE engineering teams.',
    categories: CATEGORIES.en,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: 'Procurement',
        question: 'What is the Minimum Order Quantity (MOQ)?',
        blocks: [
          {
            kind: 'cards',
            intro: 'MOQs depend directly on component specialization and manufacturing package requirements:',
            cards: [
              {
                title: 'Standard Off-the-Shelf',
                value: '1 Reel / 1,000 pcs',
                text: 'Ready stock in warehouse; fast automated pickup.',
                tone: 'cyan'
              },
              {
                title: 'Custom Laser / Tape',
                value: '3,000 - 5,000 pcs',
                text: 'Specific reel labeling, tape packaging or security marking.',
                tone: 'purple'
              },
              {
                title: 'Dedicated Custom ASIC',
                value: 'Negotiable (Pilot ~500)',
                text: 'Flexible ramp-up volumes for qualified strategic partners.',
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
        tag: 'Evaluation',
        question: 'Can enterprise clients request free engineering samples?',
        blocks: [
          {
            kind: 'checks',
            strong:
              'Yes, qualified tier-1 and enterprise design houses receive complimentary engineering sample kits.',
            intro:
              'Once your system architecture requirements or schematic designs are verified by our field engineering team:',
            items: [
              {
                lead: 'Turnaround',
                text: 'Dispatched via priority international air courier within 24–48 hours from regional hubs.'
              },
              {
                lead: 'Package',
                text: 'Includes up to 10 IC units, reference schematic PCB guidelines, driver SDK, and thermal dissipation metrics.'
              },
              {
                lead: 'FAE Assistance',
                text: 'Access to private Slack/Teams communication bridge with dedicated FAEs during bring-up.'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: 'Logistics',
        question: 'What is the standard lead time? Does it extend in peak season?',
        blocks: [
          {
            kind: 'p',
            text: 'Standard tape-and-reel products maintain a baseline lead time of 2 to 4 weeks. During Q3/Q4 automotive and industrial seasonal peaks, standard lead times may shift to 6 to 8 weeks.'
          },
          {
            kind: 'pipeline',
            title: 'Production & Logistics Pipeline',
            badge: 'Rolling Buffer Available',
            steps: [
              {label: 'Week 0 - 1', title: 'Wafer Sort & Fab', text: ''},
              {label: 'Week 2 - 3', title: 'Packaging & Burn-in', text: ''},
              {label: 'Week 4', title: 'QA & Express Freight', text: ''}
            ],
            note: '*Strategic accounts can establish a Consignment Safety Buffer or Rolling 12-Month Forecast with zero-day release locks.'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: 'Core Engineering',
        question: 'Do you support custom and non-standard specifications?',
        blocks: [
          {
            kind: 'p',
            text: 'Full customization is fully supported: dedicated firmware tuning (partition schemes, PLP tiers, wear-leveling algorithms), laser marking, and specialized packaging dimensions under direct FAE supervision.'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: 'Firmware Tuning',
                text: 'Tailored partition architectures, Power-Loss Protection (PLP) timing calibration, and mission-critical wear-leveling algorithms.'
              },
              {
                title: 'Custom Packaging',
                text: 'High-precision laser QR/2D Datamatrix engraving, conformal coating tolerance, and substrate thickness adaptations.'
              },
              {
                title: 'Direct FAE Supervision',
                text: 'Dedicated Senior FAE assigned from specification definition, DVT (Design Verification), through high-volume mass production.'
              }
            ]
          },
          {
            kind: 'prompt',
            text: 'Need specific custom firmware register mappings or BGA re-balling?',
            link: 'Submit Spec Sheet →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: 'Quality & RMA',
        question: 'What is the warranty policy and RMA failure analysis process?',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: 'Standard commercial products feature a '},
              {text: '3-year warranty', strong: true},
              {text: ', while automotive/industrial AEC-qualified grades carry an extended '},
              {text: '5 to 7-year replacement guarantee', strong: true},
              {text: '.'}
            ]
          },
          {
            kind: 'timeline',
            title: 'Standard 8D Failure Analysis (FA) SLA',
            steps: [
              {
                label: 'Step 1 (24 Hours)',
                text: 'RMA authorization, triage intake, and initial electrical screening test.'
              },
              {
                label: 'Step 2 (72 Hours)',
                text: 'Non-destructive X-ray inspection, SAM acoustic tomography, and provisional 3D report.'
              },
              {
                label: 'Step 3 (10 Days)',
                text: 'Full 8D root-cause report containing decapsulation, FIB cross-section, and corrective action matrix.'
              }
            ]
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
      title: "Can't find your technical architecture answer?",
      body: 'Our Senior FAEs review custom pinouts, power states, and firmware specifications daily.',
      action: 'Consult Lead Engineer'
    }
  },
  vi: {
    eyebrow: '06 / CÂU HỎI MUA SẮM & KỸ THUẬT',
    titleLead: 'Mua sắm & ',
    titleAccent: 'Kỹ thuật FAQ',
    subtitle:
      'Các câu hỏi thường gặp về quy trình mua sắm, gửi mẫu, tài liệu ô tô và kiến trúc firmware tùy chỉnh do đội ngũ Kinh doanh và FAE tổng hợp.',
    categories: CATEGORIES.vi,
    items: [
      {
        id: 'faq-1',
        index: '01',
        category: 'procurement',
        tag: 'Mua sắm',
        question: 'Số lượng đặt hàng tối thiểu (MOQ) là bao nhiêu?',
        blocks: [
          {
            kind: 'cards',
            intro: 'MOQ phụ thuộc trực tiếp vào mức độ tùy chỉnh linh kiện và yêu cầu đóng gói sản xuất:',
            cards: [
              {
                title: 'Tiêu chuẩn có sẵn',
                value: '1 cuộn / 1.000 pcs',
                text: 'Hàng có sẵn trong kho; xuất kho tự động nhanh chóng.',
                tone: 'cyan'
              },
              {
                title: 'Laser / Đóng cuộn tùy chỉnh',
                value: '3.000 - 5.000 pcs',
                text: 'Nhãn cuộn, đóng gói hoặc dấu bảo mật theo yêu cầu.',
                tone: 'purple'
              },
              {
                title: 'ASIC tùy chỉnh riêng',
                value: 'Thương lượng (thử nghiệm ~500)',
                text: 'Sản lượng linh hoạt cho đối tác chiến lược đủ điều kiện.',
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
        tag: 'Đánh giá',
        question: 'Khách hàng doanh nghiệp có thể yêu cầu mẫu kỹ thuật miễn phí không?',
        blocks: [
          {
            kind: 'checks',
            strong: 'Có. Các khách hàng tier-1 và nhà thiết kế doanh nghiệp đủ điều kiện sẽ nhận được bộ mẫu kỹ thuật miễn phí.',
            intro:
              'Sau khi đội ngũ kỹ thuật hiện trường xác minh yêu cầu kiến trúc hệ thống hoặc thiết kế sơ đồ nguyên lý của bạn:',
            items: [
              {
                lead: 'Thời gian',
                text: 'Gửi bằng chuyển phát hàng không quốc tế ưu tiên trong vòng 24–48 giờ từ các trung tâm khu vực.'
              },
              {
                lead: 'Gói mẫu',
                text: 'Tối đa 10 IC, hướng dẫn sơ đồ nguyên lý PCB tham chiếu, SDK trình điều khiển và thông số tản nhiệt.'
              },
              {
                lead: 'Hỗ trợ FAE',
                text: 'Truy cập kênh Slack/Teams riêng với FAE chuyên trách trong quá trình bring-up.'
              }
            ]
          }
        ]
      },
      {
        id: 'faq-3',
        index: '03',
        category: 'procurement',
        tag: 'Hậu cần',
        question: 'Thời gian giao hàng tiêu chuẩn là bao lâu? Có kéo dài vào mùa cao điểm không?',
        blocks: [
          {
            kind: 'p',
            text: 'Sản phẩm đóng cuộn tiêu chuẩn có thời gian giao hàng cơ bản từ 2 đến 4 tuần. Vào mùa cao điểm Q3/Q4 của ngành ô tô và công nghiệp, thời gian giao hàng tiêu chuẩn có thể kéo dài từ 6 đến 8 tuần.'
          },
          {
            kind: 'pipeline',
            title: 'Quy trình sản xuất & hậu cần',
            badge: 'Có sẵn bộ đệm lưu kho',
            steps: [
              {label: 'Tuần 0 - 1', title: 'Phân loại wafer & chế tạo', text: ''},
              {label: 'Tuần 2 - 3', title: 'Đóng gói & burn-in', text: ''},
              {label: 'Tuần 4', title: 'QA & vận chuyển nhanh', text: ''}
            ],
            note: '*Khách hàng chiến lược có thể thiết lập bộ đệm an toàn ký gửi hoặc dự báo cuộn 12 tháng với thời gian giải phóng bằng không.'
          }
        ]
      },
      {
        id: 'faq-4',
        index: '04',
        category: 'customization',
        tag: 'Kỹ thuật cốt lõi',
        question: 'Có hỗ trợ tùy chỉnh và thông số phi tiêu chuẩn không?',
        blocks: [
          {
            kind: 'p',
            text: 'Hỗ trợ đầy đủ tùy chỉnh: tinh chỉnh firmware riêng (sơ đồ phân vùng, cấp PLP, thuật toán cân bằng hao mòn), khắc laser và kích thước đóng gói chuyên dụng dưới sự giám sát trực tiếp của FAE.'
          },
          {
            kind: 'features',
            intro: '',
            cards: [
              {
                title: 'Tinh chỉnh firmware',
                text: 'Kiến trúc phân vùng may đo, hiệu chuẩn thời gian Bảo vệ mất điện (PLP) và thuật toán cân bằng hao mòn cho nhiệm vụ trọng yếu.'
              },
              {
                title: 'Đóng gói tùy chỉnh',
                text: 'Khắc laser QR/2D Datamatrix độ chính xác cao, dung sai phủ conformal và điều chỉnh độ dày chất nền.'
              },
              {
                title: 'Giám sát trực tiếp của FAE',
                text: 'FAE cấp cao chuyên trách từ định nghĩa thông số, DVT (Xác minh thiết kế) đến sản xuất hàng loạt.'
              }
            ]
          },
          {
            kind: 'prompt',
            text: 'Cần ánh xạ thanh ghi firmware hoặc đóng lại bi BGA cụ thể?',
            link: 'Gửi yêu cầu thông số →'
          }
        ]
      },
      {
        id: 'faq-5',
        index: '05',
        category: 'quality',
        tag: 'Chất lượng & RMA',
        question: 'Chính sách bảo hành và quy trình phân tích lỗi RMA như thế nào?',
        blocks: [
          {
            kind: 'rich',
            parts: [
              {text: 'Sản phẩm thương mại tiêu chuẩn có '},
              {text: 'bảo hành 3 năm', strong: true},
              {text: ', trong khi các cấp nhiệt rộng cho ô tô/công nghiệp được '},
              {text: 'bảo hành thay thế mở rộng từ 5 đến 7 năm', strong: true},
              {text: '.'}
            ]
          },
          {
            kind: 'timeline',
            title: 'SLA phân tích lỗi 8D tiêu chuẩn (FA)',
            steps: [
              {
                label: 'Bước 1 (24 giờ)',
                text: 'Ủy quyền RMA, tiếp nhận phân loại và kiểm tra sàng lọc điện ban đầu.'
              },
              {
                label: 'Bước 2 (72 giờ)',
                text: 'Kiểm tra X-quang không phá hủy, chụp cắt lớp âm học SAM và báo cáo 3D tạm thời.'
              },
              {
                label: 'Bước 3 (10 ngày)',
                text: 'Báo cáo nguyên nhân gốc 8D đầy đủ bao gồm mở vỏ, cắt ngang FIB và ma trận hành động khắc phục.'
              }
            ]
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
      title: 'Không tìm thấy câu trả lời cho vấn đề kỹ thuật của bạn?',
      body: 'Các FAE cấp cao của chúng tôi xem xét pinout tùy chỉnh, trạng thái nguồn và thông số firmware hàng ngày.',
      action: 'Tư vấn kỹ sư trưởng'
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
