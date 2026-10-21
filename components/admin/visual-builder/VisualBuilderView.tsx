'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { AdminShell } from '../AdminShell'
import {
  Layout,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Monitor,
  Tablet,
  Smartphone,
  RotateCw,
  ExternalLink,
  Save,
  Send,
  Sparkles,
  Layers,
  Search,
  Sliders,
  Database,
  FormInput,
  CheckCircle,
  FileText,
  Cpu,
  ShieldCheck,
  Zap,
  Globe2,
  Workflow,
  BarChart3,
  Newspaper,
  Image as ImageIcon,
  Check,
  AlertCircle,
  HelpCircle,
  Settings2,
  ChevronRight,
  ChevronDown,
  Upload,
  X
} from 'lucide-react'
import { defaultNavigation } from '@/lib/builder'
import './visual-builder.css'

interface BlockItem {
  id?: string
  blockType: string
  blockName?: string
  enabled?: boolean
  anchor?: string
  title?: string
  subtitle?: string
  titleHighlight?: string
  text?: string
  buttonLabel?: string
  buttonURL?: string
  secondaryButtonLabel?: string
  secondaryButtonURL?: string
  dataSourceCollection?: string
  dataSourceCategory?: string
  dataSourceLimit?: number
  tone?: string
  spacing?: string
  alignment?: string
  features?: Array<{ icon: string; badge?: string; title: string; description: string }>
  marqueeText?: string
  formGoal?: string
  showCompany?: boolean
  showApplication?: boolean
  showEstimatedVolume?: boolean
  image?: string | any
  imageUrl?: string
  imageFit?: string
  imageSide?: string
}

const PRESET_CATALOG = [
  {
    type: 'hero',
    name: '首屏核心标语 (Hero)',
    category: '首屏与转化',
    icon: Sparkles,
    desc: '高端半导体首屏视觉、大标题、主次 CTA 按钮与底部特性轮播',
    defaultData: {
      blockType: 'hero',
      blockName: '首屏核心标语',
      enabled: true,
      title: '面向工业现场的',
      subtitle: '稳定存储基石',
      titleHighlight: '为严苛环境而生',
      text: '为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。',
      buttonLabel: '了解工业方案',
      buttonURL: '/applications',
      secondaryButtonLabel: '申请对应型号样品',
      secondaryButtonURL: '/inquiry'
    }
  },
  {
    type: 'productGrid',
    name: '芯片动态网格 (Product Grid)',
    category: '动态数据源',
    icon: Cpu,
    desc: '深度绑定数据库产品中心，按分类（eMMC/UFS/LPDDR）实时拉取芯片参数与选型',
    defaultData: {
      blockType: 'productGrid',
      blockName: '芯片动态产品网格',
      enabled: true,
      title: '选型产品库与实时芯片规格',
      subtitle: 'DATA-DRIVEN PRODUCTS · 动态产品数据',
      text: '原厂直供高性能嵌入式存储芯片，全流程 AEC-Q100 车规与工规宽温验证。',
      dataSourceCollection: 'products',
      dataSourceCategory: 'all',
      dataSourceLimit: 6
    }
  },
  {
    type: 'featureGrid',
    name: 'B2B 特性指标网格 (Feature Grid)',
    category: '核心能力',
    icon: ShieldCheck,
    desc: '4 列技术实力卡片：车规标准、掉电保护 (PLP)、极速吞吐、长生命周期供货',
    defaultData: {
      blockType: 'featureGrid',
      blockName: '核心特性指标矩阵',
      enabled: true,
      title: '专为关键任务型嵌入式设备打造',
      subtitle: 'FEATURE MATRIX · 核心能力',
      text: '从芯片物理层封装到自研固件容错架构，多重技术突破为严苛工况保驾护航。',
      features: [
        { icon: 'Cpu', badge: '车规级标准', title: 'AEC-Q100 Grade 2 严苛可靠性', description: '-40°C~+105°C 工业极端宽温测试，抗震与电气浪涌双重保障。' },
        { icon: 'ShieldCheck', badge: '断电保护', title: '自研固件与硬件级 PLP 算法', description: '瞬时掉电保护机制，确保关键寄存器与用户数据零丢失。' },
        { icon: 'Zap', badge: '极速吞吐', title: 'UFS 3.1 顺序读取 2100MB/s', description: '高带宽低时延，专为边缘 AI 推理与智能座舱多屏并发优化。' },
        { icon: 'Award', badge: '长期供货', title: '10~15年长生命周期原厂支持', description: '锁定 BOM 管理与晶圆战略储备，消除产品中途改型风险。' }
      ]
    }
  },
  {
    type: 'marquee',
    name: '资质与合规跑马灯 (Marquee)',
    category: '品牌信赖',
    icon: Layers,
    desc: '无限平滑滚动的认证标准横幅：AEC-Q100 / ISO 26262 / 工业宽温等',
    defaultData: {
      blockType: 'marquee',
      blockName: '权威合规跑马灯',
      enabled: true,
      marqueeText: 'AEC-Q100 Grade 2 认证 · ISO 26262 ASIL-D 流程 · -40°C~+105°C 工业宽温 · 100% 高低温全检出厂 · 10~15年长期供货保障 · 固件级异常掉电保护 PLP · 8D 客诉闭环响应'
    }
  },
  {
    type: 'leadForm',
    name: '高转化询盘表单 (Lead Form)',
    category: '营销获客',
    icon: FormInput,
    desc: 'B2B 获客转化入口，直连 /api/lead 自动化入库与 BANT 销售商机评分',
    defaultData: {
      blockType: 'leadForm',
      blockName: '高转化工程选型询盘',
      enabled: true,
      title: '获取产品选型支持与免费样片',
      subtitle: 'GET IN TOUCH · 快速对接工程师',
      text: '我们的半导体应用工程师将在 24 小时内与您联系，提供针对性固件适配建议与规格书。',
      formGoal: '申请工程样品与规格书',
      showCompany: true,
      showApplication: true,
      showEstimatedVolume: true
    }
  },
  {
    type: 'stats',
    name: '品质数据与权威认证 (Stats)',
    category: '核心能力',
    icon: BarChart3,
    desc: '工业宽温、掉电保护、吞吐率等关键参数量化指标展示',
    defaultData: {
      blockType: 'stats',
      blockName: '品质与严苛工业标准',
      enabled: true
    }
  },
  {
    type: 'applications',
    name: '行业解决方案场景 (Solutions)',
    category: '行业方案',
    icon: Workflow,
    desc: '智能汽车、工业互联网、边缘 AI、智能物联等多场景解决方案展示',
    defaultData: {
      blockType: 'applications',
      blockName: '行业解决方案',
      enabled: true
    }
  },
  {
    type: 'process',
    name: '工程闭环流程体系 (Process)',
    category: '行业方案',
    icon: Workflow,
    desc: '从需求对接、适配评估、固件定制到样品提供与量产导入的 3 步闭环',
    defaultData: {
      blockType: 'process',
      blockName: '工程闭环流程',
      enabled: true
    }
  },
  {
    type: 'news',
    name: '博客与技术文章 (News)',
    category: '品牌信赖',
    icon: Newspaper,
    desc: '展示博客与技术文章、技术白皮书与公司动态',
    defaultData: {
      blockType: 'news',
      blockName: '技术资讯与洞察',
      enabled: true
    }
  },
  {
    type: 'cta',
    name: '底部咨询行动与页脚 (CTA)',
    category: '营销获客',
    icon: Send,
    desc: '首页末尾强转化行动召唤区与全球联系方式导航',
    defaultData: {
      blockType: 'cta',
      blockName: '底部咨询行动',
      enabled: true
    }
  },
  {
    type: 'image',
    name: '通栏高清大图 (Full-Width Banner)',
    category: '品牌信赖',
    icon: ImageIcon,
    desc: '全屏或通栏半导体晶圆光影、高密 PCB 或洁净实验室高冲击力展示',
    defaultData: {
      blockType: 'image',
      blockName: '半导体高清展示大图',
      enabled: true,
      title: '高可靠封装与极端温区验证',
      subtitle: 'CHIP MANUFACTURING · 智造品质',
      text: '100% 工业级高低温严苛全检，以车规级工艺筑牢存储底座。',
      imageUrl: '/images/industry/circuit.jpg',
      imageFit: 'cover'
    }
  },
  {
    type: 'imageText',
    name: '图文双栏排版 (Image & Text)',
    category: '核心能力',
    icon: Layout,
    desc: '左右分栏图文展示：高清硬件产品配图 + 核心优势与转化按钮',
    defaultData: {
      blockType: 'imageText',
      blockName: '软硬件一体化技术图文',
      enabled: true,
      title: '工业级严苛工况与软硬件一体化交付',
      subtitle: 'ENGINEERING & RELIABILITY',
      text: '依托深厚的存储算法底层积累，为车载中控、轨道交通、电力监测等关键任务型设备提供超长擦写周期与断电防护技术支持。',
      buttonLabel: '申请工程样品',
      buttonURL: '/inquiry',
      imageUrl: '/images/industry/smart-car.png',
      imageFit: 'cover',
      imageSide: 'left'
    }
  }
]

export const MATERIAL_PRESETS = [
  {
    name: '半导体晶圆光影动力大图 (Hero Poster)',
    url: '/videos/sy.webp',
    aspect: '16:9',
    spec: '1920 × 1080 px',
    category: '首屏海报',
    desc: '极光与晶圆动力流转，适用于首屏大图、通栏大图'
  },
  {
    name: '3D 芯片微架构立体透视蓝图',
    url: '/images/chip.png',
    aspect: '1:1 / 4:3',
    spec: '1200 × 1200 px',
    category: '架构研发',
    desc: '微架构内部层级透视，适用于技术架构展示'
  },
  {
    name: '智能座舱与车载嵌入式存储单元',
    url: '/images/industry/smart-car.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '车规电子',
    desc: '智能汽车座舱方案特写，适用于方案展示与图文'
  },
  {
    name: '工控机与严苛工业自动化现场',
    url: '/images/industry/industrial-pc.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '工业控制',
    desc: '工业物联网与边缘计算工控主机'
  },
  {
    name: '商用智能平板与移动终端',
    url: '/images/industry/tablet.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '智能终端',
    desc: '商用智能手持终端与大屏交互方案'
  },
  {
    name: '超低功耗智能穿戴微封装架构',
    url: '/images/industry/watch.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '智能穿戴',
    desc: '低功耗高集成 BGA 封装存储方案'
  },
  {
    name: 'XR / AR 空间计算光机单元',
    url: '/images/industry/xr-ar.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '空间计算',
    desc: '虚拟现实与近眼显示微型模组'
  },
  {
    name: '超清多媒体机顶盒与网通网关',
    url: '/images/industry/set-top-box.png',
    aspect: '4:3',
    spec: '1200 × 900 px',
    category: '网络通信',
    desc: '家庭网关与 OTT 流媒体解码主板'
  },
  {
    name: 'AEC-Q100 车规可靠性实车路测',
    url: '/images/industry/automotive.jpg',
    aspect: '16:9',
    spec: '1920 × 1080 px',
    category: '车规电子',
    desc: '实车极端工况与宽温道路测试场景'
  },
  {
    name: '高密多层高速 PCB 电路主板',
    url: '/images/industry/circuit.jpg',
    aspect: '16:9',
    spec: '1920 × 1080 px',
    category: '硬件电路',
    desc: '高速总线拓扑与金手指焊点微距特写'
  },
  {
    name: '工业级高低温全检可靠性实验室',
    url: '/images/industry/laboratory.jpg',
    aspect: '16:9',
    spec: '1920 × 1080 px',
    category: '品质实验',
    desc: '宽温老化温箱与电气性能测试机台'
  },
  {
    name: '水下特种极端工况机器人设备',
    url: '/images/industry/aquaclaw-daiyu.jpg',
    aspect: '16:9',
    spec: '1920 × 1080 px',
    category: '特种设备',
    desc: '深潜防水耐压高可靠设备实机'
  }
]

export function getAreaImageSpec(blockType: string) {
  switch (blockType) {
    case 'hero':
      return {
        areaName: '首屏动态背景 / Poster 封面',
        recommendedAspect: '16:9 (横屏大图)',
        recommendedSize: '1920 × 1080 px',
        defaultUrl: '/videos/sy.webp',
        desc: '在首屏背景全屏自适应展现，暗场渐变自动衬托白色主标题与 CTA 按钮。'
      }
    case 'technology':
      return {
        areaName: '芯片微架构 3D 研发示意图',
        recommendedAspect: '1:1 或 4:3 (芯片透视)',
        recommendedSize: '1200 × 1200 px',
        defaultUrl: '/images/chip.png',
        desc: '右侧 7 列核心架构容器，支持等比自适应包含，展示晶圆堆叠与微观封装。'
      }
    case 'image':
      return {
        areaName: '通栏高清展示大图',
        recommendedAspect: '16:9 或 21:9 (宽画幅)',
        recommendedSize: '1920 × 800 px',
        defaultUrl: '/images/industry/circuit.jpg',
        desc: '居中或通栏超宽展示，自动按当前画布宽度与屏幕比例等比自适应填满。'
      }
    case 'imageText':
      return {
        areaName: '双栏图文硬件配图',
        recommendedAspect: '4:3 (标准工业卡片)',
        recommendedSize: '1200 × 900 px',
        defaultUrl: '/images/industry/smart-car.png',
        desc: '与左侧或右侧核心说明文案齐平对齐，根据视口断点自动等比缩放。'
      }
    case 'applications':
      return {
        areaName: '行业解决方案场景封面',
        recommendedAspect: '16:9 或 4:3',
        recommendedSize: '1200 × 900 px',
        defaultUrl: '/images/industry/smart-car.png',
        desc: '用于行业方案卡片封面，随不同设备屏幕自适应裁切。'
      }
    default:
      return {
        areaName: '当前区块关联展示配图',
        recommendedAspect: '16:9 或 4:3',
        recommendedSize: '1200 × 900 px',
        defaultUrl: '/images/industry/circuit.jpg',
        desc: '自动适应当前版块尺寸，不变形、保持原始纵横比。'
      }
  }
}

export function VisualBuilderView() {
  const [doc, setDoc] = useState<any>(null)
  const [layout, setLayout] = useState<BlockItem[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number>(0)
  const [focusedFieldKey, setFocusedFieldKey] = useState<string | null>(null)
  const [categories, setCategories] = useState<string[]>([])
  const [activeLeftTab, setActiveLeftTab] = useState<'library' | 'outline'>('library')
  const [activeRightTab, setActiveRightTab] = useState<'props' | 'nav' | 'seo'>('props')
  const [customNavigation, setCustomNavigation] = useState<boolean>(true)
  const [navigation, setNavigation] = useState<any[]>(defaultNavigation)
  const [expandedNavIndex, setExpandedNavIndex] = useState<number | null>(0)
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [zoom, setZoom] = useState<number>(100)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCat, setSelectedCat] = useState('all')
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false)
  const [materialPickerTarget, setMaterialPickerTarget] = useState<'block' | 'seo'>('block')
  const [materialFilterCat, setMaterialFilterCat] = useState('all')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Open material preset picker
  const openMaterialPicker = (target: 'block' | 'seo' = 'block') => {
    setMaterialPickerTarget(target)
    setMaterialFilterCat('all')
    setIsMaterialModalOpen(true)
  }

  // Select a preset material
  const selectMaterialPreset = (url: string) => {
    if (materialPickerTarget === 'seo') {
      updateDocField('ogImage', url)
    } else {
      updateCurrentBlock({
        imageUrl: url,
        image: url
      })
    }
    setIsMaterialModalOpen(false)
    setIsDirty(true)
  }

  // Clear/Remove block image
  const removeBlockImage = () => {
    updateCurrentBlock({
      imageUrl: '',
      image: null
    })
    setIsDirty(true)
  }

  // Handle local file selection
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      if (dataUrl) {
        if (materialPickerTarget === 'seo') {
          updateDocField('ogImage', dataUrl)
        } else {
          updateCurrentBlock({
            imageUrl: dataUrl,
            image: dataUrl
          })
        }
        setIsDirty(true)
      }
    }
    reader.readAsDataURL(file)
  }

  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Sync iframe Stage position
  const navigateIframeTo = (index: number) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: 'IC_BUILDER_NAVIGATE_TO_INDEX',
          index
        },
        '*'
      )
    }
  }

  // Listen for element clicks from inside the iframe canvas
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'IC_BUILDER_SELECT_ELEMENT') {
        const { blockIndex, fieldKey, actualContent, actualHref } = e.data
        if (typeof blockIndex === 'number' && blockIndex >= 0) {
          setSelectedIndex(blockIndex)

          // Pre-populate field with actual content from canvas if current block value is empty
          if (fieldKey && actualContent) {
            setLayout((prev) => {
              if (blockIndex >= prev.length) return prev
              const curBlock = prev[blockIndex]
              const curVal = curBlock ? (curBlock as any)[fieldKey] : null
              if (!curVal || String(curVal).trim() === '') {
                const next = [...prev]
                next[blockIndex] = {
                  ...next[blockIndex],
                  [fieldKey]: actualContent
                }
                return next
              }
              return prev
            })
          }

          if (fieldKey === 'buttonLabel' && actualHref) {
            setLayout((prev) => {
              if (blockIndex >= prev.length) return prev
              const curBlock = prev[blockIndex]
              if (!curBlock?.buttonURL || curBlock.buttonURL.trim() === '') {
                const next = [...prev]
                next[blockIndex] = {
                  ...next[blockIndex],
                  buttonURL: actualHref
                }
                return next
              }
              return prev
            })
          }
        }
        setActiveRightTab('props')
        if (fieldKey) {
          setFocusedFieldKey(fieldKey)
        }
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  // Auto-scroll and focus the selected field in property panel
  useEffect(() => {
    if (!focusedFieldKey) return
    const timer = setTimeout(() => {
      const container = document.querySelector(`[data-field-id="${focusedFieldKey}"]`) as HTMLElement | null
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'center' })
        const input = container.querySelector('input, textarea, select') as HTMLElement | null
        if (input) {
          input.focus()
        }
      }
    }, 120)

    const clearTimer = setTimeout(() => {
      setFocusedFieldKey(null)
    }, 3200)

    return () => {
      clearTimeout(timer)
      clearTimeout(clearTimer)
    }
  }, [focusedFieldKey, selectedIndex])

  // 1. Fetch initial SiteBuilder global data
  const loadData = async () => {
    try {
      const res = await fetch('/api/admin/site-builder')
      if (res.ok) {
        const json = await res.json()
        setDoc(json.doc || {})
        setLayout(json.doc?.layout || [])
        if (json.doc?.navigation && Array.isArray(json.doc.navigation) && json.doc.navigation.length > 0) {
          setNavigation(json.doc.navigation)
        } else {
          setNavigation(defaultNavigation)
        }
        if (typeof json.doc?.customNavigation === 'boolean') {
          setCustomNavigation(json.doc.customNavigation)
        } else {
          setCustomNavigation(true)
        }
        if (json.categories && json.categories.length > 0) {
          setCategories(json.categories)
        }
      }
    } catch (err) {
      console.error('Failed to load site-builder data:', err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Auto clear message
  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => setSaveMessage(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [saveMessage])

  // Update layout block item
  const updateCurrentBlock = (fields: Partial<BlockItem>) => {
    if (selectedIndex < 0 || selectedIndex >= layout.length) return
    const next = [...layout]
    next[selectedIndex] = { ...next[selectedIndex], ...fields }
    setLayout(next)
    setIsDirty(true)
  }

  // Update document-level SEO fields
  const updateDocField = (field: string, value: any) => {
    setDoc((prev: any) => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  // Insert block preset
  const insertBlock = (preset: typeof PRESET_CATALOG[0]) => {
    const newBlock: BlockItem = {
      ...preset.defaultData,
      id: 'block_' + Math.random().toString(36).substring(2, 9)
    }
    const next = [...layout, newBlock]
    setLayout(next)
    const targetIdx = next.length - 1
    setSelectedIndex(targetIdx)
    navigateIframeTo(targetIdx)
    setActiveLeftTab('outline')
    setActiveRightTab('props')
    setIsDirty(true)
  }

  // Move block
  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === layout.length - 1) return
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    const next = [...layout]
    const temp = next[index]
    next[index] = next[targetIndex]
    next[targetIndex] = temp
    setLayout(next)
    setSelectedIndex(targetIndex)
    navigateIframeTo(targetIndex)
    setIsDirty(true)
  }

  // Remove block
  const removeBlock = (index: number) => {
    if (layout.length <= 1) {
      alert('页面至少需保留一个区块')
      return
    }
    const next = layout.filter((_, i) => i !== index)
    setLayout(next)
    setSelectedIndex(Math.max(0, index - 1))
    setIsDirty(true)
  }

  // Toggle block enabled
  const toggleEnabled = (index: number) => {
    const next = [...layout]
    next[index] = { ...next[index], enabled: next[index].enabled === false ? true : false }
    setLayout(next)
    setIsDirty(true)
  }

  // Navigation editing helpers
  const updateNavItem = (index: number, patch: any) => {
    const next = [...navigation]
    next[index] = { ...next[index], ...patch }
    setNavigation(next)
    setIsDirty(true)
  }

  const addNavItem = () => {
    const next = [
      ...navigation,
      {
        label: '新导航菜单',
        url: '/#',
        children: []
      }
    ]
    setNavigation(next)
    setExpandedNavIndex(next.length - 1)
    setIsDirty(true)
  }

  const removeNavItem = (index: number) => {
    if (navigation.length <= 1) {
      alert('至少需保留一个一级导航菜单')
      return
    }
    const next = navigation.filter((_, i) => i !== index)
    setNavigation(next)
    setExpandedNavIndex(null)
    setIsDirty(true)
  }

  const moveNavItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === navigation.length - 1) return
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    const next = [...navigation]
    const temp = next[index]
    next[index] = next[targetIndex]
    next[targetIndex] = temp
    setNavigation(next)
    setExpandedNavIndex(targetIndex)
    setIsDirty(true)
  }

  const updateNavChild = (parentIndex: number, childIndex: number, patch: any) => {
    const next = [...navigation]
    const parent = { ...next[parentIndex] }
    const children = [...(parent.children || [])]
    children[childIndex] = { ...children[childIndex], ...patch }
    parent.children = children
    next[parentIndex] = parent
    setNavigation(next)
    setIsDirty(true)
  }

  const addNavChild = (parentIndex: number) => {
    const next = [...navigation]
    const parent = { ...next[parentIndex] }
    const children = [...(parent.children || [])]
    children.push({ label: '新子菜单项', url: '/' })
    parent.children = children
    next[parentIndex] = parent
    setNavigation(next)
    setIsDirty(true)
  }

  const removeNavChild = (parentIndex: number, childIndex: number) => {
    const next = [...navigation]
    const parent = { ...next[parentIndex] }
    parent.children = (parent.children || []).filter((_: any, i: number) => i !== childIndex)
    next[parentIndex] = parent
    setNavigation(next)
    setIsDirty(true)
  }

  const resetDefaultNav = () => {
    if (confirm('确定将导航菜单恢复为官网默认的 5 大分类及对应子项目？')) {
      setNavigation(defaultNavigation)
      setCustomNavigation(true)
      setIsDirty(true)
    }
  }

  // Save draft or publish
  const handleSave = async (publish: boolean = false) => {
    setIsSaving(true)
    setSaveMessage(null)

    try {
      const payloadData = {
        ...doc,
        layout: layout,
        customNavigation: customNavigation,
        navigation: navigation
      }

      const res = await fetch('/api/admin/site-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: payloadData,
          publish
        })
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setIsDirty(false)
        setSaveMessage({
          text: publish ? '已成功发布！首页已通过 ISR 按需刷新，前台完全同频' : '草稿已保存，沙箱画布已刷新',
          type: 'success'
        })
        // Refresh iframe preview
        if (iframeRef.current) {
          iframeRef.current.src = iframeRef.current.src
        }
      } else {
        setSaveMessage({
          text: json.error || '保存失败，请检查填写内容',
          type: 'error'
        })
      }
    } catch (err: any) {
      setSaveMessage({
        text: '网络异常：' + err.message,
        type: 'error'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const selectedBlock = layout[selectedIndex] || null

  const filteredPresets = PRESET_CATALOG.filter(p => {
    const matchesCat = selectedCat === 'all' || p.category === selectedCat
    const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.desc.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCat && matchesSearch
  })

  return (
    <AdminShell>
      <div className="ic-builder-app">
      {/* 顶部现代化操作条 */}
      <header className="ic-builder-topbar">
        <div className="ic-builder-topbar__left">
          <div className="ic-builder-brand">
            <span className="ic-builder-dot" />
            <strong>可视化建站工作台</strong>
            <span className="ic-builder-tag">Next.js 15 + ISR 同频</span>
          </div>

          <div className="ic-builder-status">
            {isDirty ? (
              <span className="ic-status-badge ic-status-badge--dirty">
                <span className="ic-dot-pulse ic-dot-pulse--yellow" />
                有未保存改动
              </span>
            ) : (
              <span className="ic-status-badge ic-status-badge--clean">
                <Check size={13} className="text-[#00dc82]" />
                数据已同频
              </span>
            )}
          </div>
        </div>

        {/* 视口切换器与缩放 */}
        <div className="ic-builder-topbar__center">
          <div className="ic-viewport-toggle">
            <button
              type="button"
              className={`ic-viewport-btn ${viewport === 'desktop' ? 'active' : ''}`}
              onClick={() => setViewport('desktop')}
              title="桌面宽屏 (1440px / 100%)"
            >
              <Monitor size={15} />
              <span>桌面</span>
            </button>
            <button
              type="button"
              className={`ic-viewport-btn ${viewport === 'tablet' ? 'active' : ''}`}
              onClick={() => setViewport('tablet')}
              title="平板视角 (768px)"
            >
              <Tablet size={15} />
              <span>平板</span>
            </button>
            <button
              type="button"
              className={`ic-viewport-btn ${viewport === 'mobile' ? 'active' : ''}`}
              onClick={() => setViewport('mobile')}
              title="手机视角 (375px)"
            >
              <Smartphone size={15} />
              <span>移动端</span>
            </button>
          </div>

          <button
            type="button"
            className="ic-tool-btn"
            onClick={() => {
              if (iframeRef.current) iframeRef.current.src = iframeRef.current.src
            }}
            title="重新加载沙箱画布"
          >
            <RotateCw size={14} />
          </button>
        </div>

        {/* 右侧保存与发布按钮 */}
        <div className="ic-builder-topbar__right">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="ic-btn-link"
            title="在新窗口查看线上独立站"
          >
            <span>线上预览</span>
            <ExternalLink size={13} />
          </a>

          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={isSaving}
            className="ic-builder-btn ic-builder-btn--draft"
          >
            <Save size={14} />
            <span>{isSaving ? '保存中...' : '保存草稿'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={isSaving}
            className="ic-builder-btn ic-builder-btn--publish"
          >
            <Send size={14} />
            <span>立即发布并同频</span>
          </button>
        </div>
      </header>

      {/* 提示消息通知 */}
      {saveMessage && (
        <div className={`ic-builder-toast ic-builder-toast--${saveMessage.type}`}>
          {saveMessage.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* 三栏式核心工作流 */}
      <div className="ic-builder-main">
        {/* 左栏：开源组件库与页面图层结构树 */}
        <aside className="ic-builder-left">
          <div className="ic-pane-tabs">
            <button
              type="button"
              className={`ic-pane-tab ${activeLeftTab === 'library' ? 'active' : ''}`}
              onClick={() => setActiveLeftTab('library')}
            >
              <Sparkles size={14} />
              <span>开源组件库</span>
            </button>
            <button
              type="button"
              className={`ic-pane-tab ${activeLeftTab === 'outline' ? 'active' : ''}`}
              onClick={() => setActiveLeftTab('outline')}
            >
              <Layers size={14} />
              <span>页面图层 ({layout.length})</span>
            </button>
          </div>

          {activeLeftTab === 'library' ? (
            <div className="ic-pane-body ic-pane-body--library">
              {/* 搜索与分类筛选 */}
              <div className="ic-library-search">
                <Search size={14} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索开源组件..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="ic-cat-pills">
                {['all', '首屏与转化', '动态数据源', '核心能力', '营销获客', '品牌信赖'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    className={`ic-cat-pill ${selectedCat === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCat(cat)}
                  >
                    {cat === 'all' ? '全部组件' : cat}
                  </button>
                ))}
              </div>

              {/* 组件列表 */}
              <div className="ic-presets-list">
                {filteredPresets.map(preset => {
                  const Icon = preset.icon
                  return (
                    <div key={preset.type} className="ic-preset-card">
                      <div className="ic-preset-card__head">
                        <div className="ic-preset-icon">
                          <Icon size={16} />
                        </div>
                        <div className="ic-preset-info">
                          <h4>{preset.name}</h4>
                          <span className="ic-preset-tag">{preset.category}</span>
                        </div>
                      </div>
                      <p className="ic-preset-desc">{preset.desc}</p>
                      <button
                        type="button"
                        onClick={() => insertBlock(preset)}
                        className="ic-preset-add-btn"
                      >
                        <Plus size={14} />
                        <span>插入当前页面</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="ic-pane-body ic-pane-body--outline">
              <div className="ic-outline-header">
                <span className="text-xs text-gray-500 font-semibold">拖拽或点击编辑对应区块属性</span>
              </div>
              <div className="ic-outline-list">
                {layout.map((block, idx) => {
                  const isSelected = selectedIndex === idx
                  const isVisible = block.enabled !== false
                  return (
                    <div
                      key={block.id || idx}
                      onClick={() => {
                        setSelectedIndex(idx)
                        setActiveRightTab('props')
                        navigateIframeTo(idx)
                      }}
                      className={`ic-outline-item ${isSelected ? 'active' : ''} ${!isVisible ? 'ic-outline-item--disabled' : ''}`}
                    >
                      <span className="ic-outline-index">{idx + 1}</span>
                      <div className="ic-outline-meta">
                        <strong>{block.blockName || block.title || block.blockType}</strong>
                        <small>{block.blockType}</small>
                      </div>

                      <div className="ic-outline-actions" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleEnabled(idx)}
                          className="ic-outline-tool"
                          title={isVisible ? '隐藏此区块' : '显示此区块'}
                        >
                          {isVisible ? <Eye size={13} /> : <EyeOff size={13} className="text-gray-400" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, 'up')}
                          disabled={idx === 0}
                          className="ic-outline-tool"
                          title="上移"
                        >
                          <MoveUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, 'down')}
                          disabled={idx === layout.length - 1}
                          className="ic-outline-tool"
                          title="下移"
                        >
                          <MoveDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(idx)}
                          className="ic-outline-tool ic-outline-tool--danger"
                          title="删除区块"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </aside>

        {/* 中栏：实时渲染画布沙箱 */}
        <section className="ic-builder-canvas">
          <div className={`ic-canvas-frame ic-canvas-frame--${viewport}`}>
            <div className="ic-canvas-top-indicator">
              <span className="ic-device-pill">
                {viewport === 'desktop' && '桌面端 1440px / 100%'}
                {viewport === 'tablet' && '平板端 768px'}
                {viewport === 'mobile' && '移动端 375px'}
              </span>
            </div>
            <iframe
              ref={iframeRef}
              src="/?preview=1"
              title="独立站真实前端沙箱画布"
              className="ic-canvas-iframe"
            />
          </div>
        </section>

        {/* 右栏：动态属性面板与页面 SEO (TDK) */}
        <aside className="ic-builder-right">
          <div className="ic-pane-tabs">
            <button
              type="button"
              className={`ic-pane-tab ${activeRightTab === 'props' ? 'active' : ''}`}
              onClick={() => setActiveRightTab('props')}
            >
              <Sliders size={14} />
              <span>动态属性面板</span>
            </button>
            <button
              type="button"
              className={`ic-pane-tab ${activeRightTab === 'nav' ? 'active' : ''}`}
              onClick={() => setActiveRightTab('nav')}
            >
              <Workflow size={14} />
              <span>主导航菜单</span>
            </button>
            <button
              type="button"
              className={`ic-pane-tab ${activeRightTab === 'seo' ? 'active' : ''}`}
              onClick={() => setActiveRightTab('seo')}
            >
              <Globe2 size={14} />
              <span>页面 SEO (TDK)</span>
            </button>
          </div>

          <div className="ic-pane-body ic-pane-body--props">
            {activeRightTab === 'props' ? (
              selectedBlock ? (
                <div className="ic-props-form">
                  {/* 区块标题与状态 */}
                  <div className="ic-prop-group">
                    <div className="ic-prop-header">
                      <div>
                        <span className="ic-prop-type-badge">{selectedBlock.blockType}</span>
                        <h3>{selectedBlock.blockName || '区块设置'}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleEnabled(selectedIndex)}
                        className={`ic-switch-btn ${selectedBlock.enabled !== false ? 'active' : ''}`}
                      >
                        {selectedBlock.enabled !== false ? '已启用' : '已停用'}
                      </button>
                    </div>
                  </div>

                  {/* 核心重点：动态数据源绑定 (Dynamic Data Binding) */}
                  {(selectedBlock.blockType === 'productGrid' || selectedBlock.blockType === 'products') && (
                    <div className="ic-prop-section ic-prop-section--highlight">
                      <div className="ic-prop-section-title">
                        <Database size={15} className="text-[#00dc82]" />
                        <span>动态数据源深度绑定</span>
                      </div>
                      <p className="ic-prop-tip">
                        直接连通系统数据库芯片库，前台自动拉取最新规格书与 AEC-Q100 参数。
                      </p>

                      <div data-field-id="dataSourceCollection" className={`ic-field-row ${focusedFieldKey === 'dataSourceCollection' ? 'is-focused' : ''}`}>
                        <label>数据绑定源</label>
                        <select
                          value={selectedBlock.dataSourceCollection || 'products'}
                          onChange={(e) => updateCurrentBlock({ dataSourceCollection: e.target.value })}
                        >
                          <option value="products">芯片产品数据中心 (Products Collection)</option>
                          <option value="applications">行业解决方案 (Applications Collection)</option>
                          <option value="posts">技术博客与白皮书 (Posts Collection)</option>
                        </select>
                      </div>

                      <div data-field-id="dataSourceCategory" className={`ic-field-row ${focusedFieldKey === 'dataSourceCategory' ? 'is-focused' : ''}`}>
                        <label>筛选产品分类</label>
                        <select
                          value={selectedBlock.dataSourceCategory || 'all'}
                          onChange={(e) => updateCurrentBlock({ dataSourceCategory: e.target.value })}
                        >
                          <option value="all">全部分类 (All Series)</option>
                          <option value="emmc">eMMC 嵌入式存储</option>
                          <option value="ufs">UFS 3.1 极速闪存</option>
                          <option value="lpddr5">LPDDR5 车规低功耗内存</option>
                          <option value="lpddr4x">LPDDR4X 高性能内存</option>
                          <option value="slc">SLC NAND 工业闪存</option>
                          <option value="mlc">MLC NAND 闪存</option>
                          <option value="tlc">TLC NAND 闪存</option>
                          {categories.map(c => (
                            !['emmc','ufs','lpddr5','lpddr4x','slc','mlc','tlc'].includes(c.toLowerCase()) ? (
                              <option key={c} value={c}>{c}</option>
                            ) : null
                          ))}
                        </select>
                      </div>

                      <div data-field-id="dataSourceLimit" className={`ic-field-row ${focusedFieldKey === 'dataSourceLimit' ? 'is-focused' : ''}`}>
                        <label>展示数量上限: {selectedBlock.dataSourceLimit || 6} 款</label>
                        <input
                          type="range"
                          min={3}
                          max={24}
                          step={3}
                          value={selectedBlock.dataSourceLimit || 6}
                          onChange={(e) => updateCurrentBlock({ dataSourceLimit: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  )}

                  {/* 核心重点：高转化表单设置 (Lead Form) */}
                  {selectedBlock.blockType === 'leadForm' && (
                    <div className="ic-prop-section ic-prop-section--highlight">
                      <div className="ic-prop-section-title">
                        <FormInput size={15} className="text-[#00dc82]" />
                        <span>B2B 获客转化与 BANT 路由</span>
                      </div>
                      <p className="ic-prop-tip">
                        用户询盘将直接推送到 <code>/api/lead</code>，并触发 BANT 销售商机评分引擎。
                      </p>

                      <div data-field-id="formGoal" className={`ic-field-row ${focusedFieldKey === 'formGoal' ? 'is-focused' : ''}`}>
                        <label>获客目标文案</label>
                        <input
                          type="text"
                          value={selectedBlock.formGoal || ''}
                          onChange={(e) => updateCurrentBlock({ formGoal: e.target.value })}
                          placeholder="如：申请工程样品与技术规格书"
                        />
                      </div>

                      <div className="ic-checkbox-group">
                        <label className="ic-checkbox-label">
                          <input
                            type="checkbox"
                            checked={selectedBlock.showCompany !== false}
                            onChange={(e) => updateCurrentBlock({ showCompany: e.target.checked })}
                          />
                          <span>要求填写公司名称</span>
                        </label>

                        <label className="ic-checkbox-label">
                          <input
                            type="checkbox"
                            checked={selectedBlock.showApplication !== false}
                            onChange={(e) => updateCurrentBlock({ showApplication: e.target.checked })}
                          />
                          <span>包含应用场景下拉框</span>
                        </label>

                        <label className="ic-checkbox-label">
                          <input
                            type="checkbox"
                            checked={selectedBlock.showEstimatedVolume !== false}
                            onChange={(e) => updateCurrentBlock({ showEstimatedVolume: e.target.checked })}
                          />
                          <span>包含采购规模与预估量</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* 核心重点：跑马灯设置 (Marquee) */}
                  {selectedBlock.blockType === 'marquee' && (
                    <div className="ic-prop-section">
                      <div className="ic-prop-section-title">
                        <Layers size={15} className="text-[#00dc82]" />
                        <span>跑马灯资质文案</span>
                      </div>
                      <div data-field-id="marqueeText" className={`ic-field-row ${focusedFieldKey === 'marqueeText' ? 'is-focused' : ''}`}>
                        <textarea
                          rows={4}
                          value={selectedBlock.marqueeText || ''}
                          onChange={(e) => updateCurrentBlock({ marqueeText: e.target.value })}
                          placeholder="输入无限滚动的合规标准与品牌背书..."
                        />
                      </div>
                    </div>
                  )}

                  {/* 通用文案与排版 */}
                  <div className="ic-prop-section">
                    <div className="ic-prop-section-title">
                      <FileText size={15} className="text-gray-400" />
                      <span>基础文案与标题</span>
                    </div>

                    <div data-field-id="title" className={`ic-field-row ${focusedFieldKey === 'title' ? 'is-focused' : ''}`}>
                      <label>区块主标题</label>
                      <input
                        type="text"
                        value={selectedBlock.title || ''}
                        onChange={(e) => updateCurrentBlock({ title: e.target.value })}
                        placeholder="输入醒目主标题..."
                      />
                    </div>

                    <div data-field-id="subtitle" className={`ic-field-row ${focusedFieldKey === 'subtitle' ? 'is-focused' : ''}`}>
                      <label>眉题 / 小标题</label>
                      <input
                        type="text"
                        value={selectedBlock.subtitle || ''}
                        onChange={(e) => updateCurrentBlock({ subtitle: e.target.value })}
                        placeholder="如：01 / 严苛车规标准"
                      />
                    </div>

                    {selectedBlock.blockType === 'hero' && (
                      <div data-field-id="titleHighlight" className={`ic-field-row ${focusedFieldKey === 'titleHighlight' ? 'is-focused' : ''}`}>
                        <label>高亮强调句</label>
                        <input
                          type="text"
                          value={selectedBlock.titleHighlight || ''}
                          onChange={(e) => updateCurrentBlock({ titleHighlight: e.target.value })}
                          placeholder="如：为严苛环境而生"
                        />
                      </div>
                    )}

                    <div data-field-id="text" className={`ic-field-row ${focusedFieldKey === 'text' ? 'is-focused' : ''}`}>
                      <label>详细正文说明</label>
                      <textarea
                        rows={3}
                        value={selectedBlock.text || ''}
                        onChange={(e) => updateCurrentBlock({ text: e.target.value })}
                        placeholder="输入针对工控、汽车、物联网场景的详细描述..."
                      />
                    </div>
                  </div>

                  {/* 转化按钮设置 */}
                  <div className="ic-prop-section">
                    <div className="ic-prop-section-title">
                      <ExternalLink size={15} className="text-gray-400" />
                      <span>主按钮与转化链接</span>
                    </div>

                    <div data-field-id="buttonLabel" className={`ic-field-row ${focusedFieldKey === 'buttonLabel' ? 'is-focused' : ''}`}>
                      <label>主按钮文字</label>
                      <input
                        type="text"
                        value={selectedBlock.buttonLabel || ''}
                        onChange={(e) => updateCurrentBlock({ buttonLabel: e.target.value })}
                        placeholder="如：了解工业方案"
                      />
                    </div>

                    <div data-field-id="buttonURL" className={`ic-field-row ${focusedFieldKey === 'buttonURL' ? 'is-focused' : ''}`}>
                      <label>主按钮跳转链接</label>
                      <input
                        type="text"
                        value={selectedBlock.buttonURL || ''}
                        onChange={(e) => updateCurrentBlock({ buttonURL: e.target.value })}
                        placeholder="如：/applications 或 /products"
                      />
                    </div>

                    {selectedBlock.blockType === 'hero' && (
                      <>
                        <div data-field-id="secondaryButtonLabel" className={`ic-field-row ${focusedFieldKey === 'secondaryButtonLabel' ? 'is-focused' : ''}`}>
                          <label>次按钮文字</label>
                          <input
                            type="text"
                            value={selectedBlock.secondaryButtonLabel || ''}
                            onChange={(e) => updateCurrentBlock({ secondaryButtonLabel: e.target.value })}
                            placeholder="如：申请样品"
                          />
                        </div>

                        <div data-field-id="secondaryButtonURL" className={`ic-field-row ${focusedFieldKey === 'secondaryButtonURL' ? 'is-focused' : ''}`}>
                          <label>次按钮链接</label>
                          <input
                            type="text"
                            value={selectedBlock.secondaryButtonURL || ''}
                            onChange={(e) => updateCurrentBlock({ secondaryButtonURL: e.target.value })}
                            placeholder="如：/inquiry"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* 图片素材管理与尺寸自适应 */}
                  {(['hero', 'technology', 'image', 'imageText', 'applications'].includes(selectedBlock.blockType)) && (() => {
                    const spec = getAreaImageSpec(selectedBlock.blockType)
                    const currentImg = selectedBlock.imageUrl || (typeof selectedBlock.image === 'string' ? selectedBlock.image : (selectedBlock.image?.url || '')) || (selectedBlock.blockType === 'hero' ? '/videos/sy.webp' : selectedBlock.blockType === 'technology' ? '/images/chip.png' : '')
                    const isImageExplicitlyEmpty = selectedBlock.imageUrl === '' || selectedBlock.image === null

                    return (
                      <div data-field-id="image" className={`ic-prop-section ic-prop-section--highlight ${focusedFieldKey === 'image' ? 'is-focused' : ''}`}>
                        <div className="ic-prop-section-title">
                          <ImageIcon size={15} className="text-[#00dc82]" />
                          <span>图片素材与尺寸自适应</span>
                        </div>

                        {/* 区域尺寸规格指引条 */}
                        <div style={{
                          background: 'rgba(0, 220, 130, 0.08)',
                          border: '1px solid rgba(0, 220, 130, 0.25)',
                          borderRadius: 8,
                          padding: '10px 12px',
                          marginBottom: 12
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{spec.areaName}</span>
                            <span style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: '#059669',
                              background: 'rgba(5, 150, 105, 0.12)',
                              padding: '2px 6px',
                              borderRadius: 4
                            }}>
                              {spec.recommendedAspect}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>建议分辨率：<strong>{spec.recommendedSize}</strong></span>
                          </div>
                          <div style={{ fontSize: 10, color: '#64748b', marginTop: 4, lineHeight: 1.4 }}>
                            {spec.desc}
                          </div>
                        </div>

                        {/* 当前图片展示与操作按钮 */}
                        <div style={{ marginBottom: 12 }}>
                          <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                            当前生效图片
                          </label>

                          {currentImg && !isImageExplicitlyEmpty ? (
                            <div style={{
                              position: 'relative',
                              borderRadius: 8,
                              overflow: 'hidden',
                              border: '1px solid #cbd5e1',
                              background: '#0f172a'
                            }}>
                              <div style={{
                                width: '100%',
                                height: 140,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                background: '#020617'
                              }}>
                                <img
                                  src={currentImg}
                                  alt="当前素材预览"
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: selectedBlock.imageFit === 'contain' ? 'contain' : 'cover'
                                  }}
                                />
                              </div>

                              {/* 浮动操作栏 */}
                              <div style={{
                                padding: '8px 10px',
                                background: '#f8fafc',
                                borderTop: '1px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 8
                              }}>
                                <div style={{
                                  fontSize: 11,
                                  color: '#64748b',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: 160
                                }}>
                                  {currentImg.split('/').pop()}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <button
                                    type="button"
                                    onClick={() => openMaterialPicker('block')}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      fontSize: 11,
                                      fontWeight: 600,
                                      color: '#0284c7',
                                      background: '#e0f2fe',
                                      padding: '4px 8px',
                                      borderRadius: 4,
                                      border: 'none',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    <Sparkles size={12} />
                                    更换素材
                                  </button>
                                  <button
                                    type="button"
                                    onClick={removeBlockImage}
                                    title="删除清空当前图片"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      fontSize: 11,
                                      fontWeight: 600,
                                      color: '#dc2626',
                                      background: '#fee2e2',
                                      padding: '4px 8px',
                                      borderRadius: 4,
                                      border: 'none',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    <Trash2 size={12} />
                                    删除图片
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div style={{
                              border: '2px dashed #cbd5e1',
                              borderRadius: 8,
                              padding: '20px 16px',
                              textAlign: 'center',
                              background: '#f8fafc'
                            }}>
                              <ImageIcon size={28} style={{ margin: '0 auto 8px', color: '#94a3b8' }} />
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 2 }}>
                                当前区域暂无图片素材
                              </div>
                              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>
                                推荐尺寸 {spec.recommendedSize}，前台将自动以科技网格或优雅占位呈现
                              </div>
                              <button
                                type="button"
                                onClick={() => openMaterialPicker('block')}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  fontSize: 12,
                                  fontWeight: 600,
                                  color: '#ffffff',
                                  background: '#0284c7',
                                  padding: '6px 14px',
                                  borderRadius: 6,
                                  border: 'none',
                                  cursor: 'pointer'
                                }}
                              >
                                <Plus size={14} />
                                从素材库选取图片
                              </button>
                            </div>
                          )}
                        </div>

                        {/* 自动适应当前区域的尺寸 (Image Fit Mode) */}
                        <div className="ic-field-row">
                          <label>自动适应尺寸模式 (Object Fit)</label>
                          <select
                            value={selectedBlock.imageFit || 'cover'}
                            onChange={(e) => updateCurrentBlock({ imageFit: e.target.value as any })}
                          >
                            <option value="cover">自适应填充 (Cover - 推荐，等比铺满当前区域，不变形不留白)</option>
                            <option value="contain">等比完整包含 (Contain - 完整呈现芯片全景，不变形无裁切)</option>
                            <option value="auto">原始比例缩放 (Scale-down / Auto)</option>
                          </select>
                          <small style={{ fontSize: 10, color: '#64748b', marginTop: 2, display: 'block' }}>
                            * 无论选用何种尺寸的原图，系统均采用 CSS 智能比例约束，严格保障图片绝不拉伸变形。
                          </small>
                        </div>

                        {/* 如果是图文区块，支持切换图文左右排列 */}
                        {selectedBlock.blockType === 'imageText' && (
                          <div className="ic-field-row">
                            <label>图文排版方向</label>
                            <select
                              value={selectedBlock.imageSide || 'left'}
                              onChange={(e) => updateCurrentBlock({ imageSide: e.target.value as any })}
                            >
                              <option value="left">左侧图片 · 右侧文案</option>
                              <option value="right">左侧文案 · 右侧图片</option>
                            </select>
                          </div>
                        )}

                        {/* 手动输入图片路径或本地上传 */}
                        <div className="ic-field-row" style={{ marginTop: 8 }}>
                          <label>自定义图片路径或 URL</label>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input
                              type="text"
                              value={selectedBlock.imageUrl || (typeof selectedBlock.image === 'string' ? selectedBlock.image : '')}
                              onChange={(e) => updateCurrentBlock({ imageUrl: e.target.value, image: e.target.value })}
                              placeholder="如 /images/industry/smart-car.png"
                              style={{ flex: 1 }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setMaterialPickerTarget('block')
                                fileInputRef.current?.click()
                              }}
                              title="选择本地图片文件"
                              style={{
                                padding: '0 10px',
                                background: '#f1f5f9',
                                border: '1px solid #cbd5e1',
                                borderRadius: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 11,
                                color: '#334155'
                              }}
                            >
                              <Upload size={13} />
                              上传
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })()}

                  {/* 样式与排版 */}
                  <div className="ic-prop-section">
                    <div className="ic-prop-section-title">
                      <Sliders size={15} className="text-gray-400" />
                      <span>区块外观与间距</span>
                    </div>

                    <div data-field-id="tone" className={`ic-field-row ${focusedFieldKey === 'tone' ? 'is-focused' : ''}`}>
                      <label>背景色调</label>
                      <select
                        value={selectedBlock.tone || 'inherit'}
                        onChange={(e) => updateCurrentBlock({ tone: e.target.value })}
                      >
                        <option value="inherit">保留模板默认</option>
                        <option value="dark">科技深蓝黑 (#040C1A)</option>
                        <option value="white">纯净白底 (#FFFFFF)</option>
                        <option value="muted">浅灰底色 (#F9FAFB)</option>
                      </select>
                    </div>

                    <div data-field-id="spacing" className={`ic-field-row ${focusedFieldKey === 'spacing' ? 'is-focused' : ''}`}>
                      <label>上下间距</label>
                      <select
                        value={selectedBlock.spacing || 'inherit'}
                        onChange={(e) => updateCurrentBlock({ spacing: e.target.value })}
                      >
                        <option value="inherit">保留模板默认</option>
                        <option value="compact">紧凑 (Compact)</option>
                        <option value="normal">标准 (Normal)</option>
                        <option value="wide">宽松 (Wide)</option>
                      </select>
                    </div>

                    <div data-field-id="anchor" className={`ic-field-row ${focusedFieldKey === 'anchor' ? 'is-focused' : ''}`}>
                      <label>锚点名称 (Anchor)</label>
                      <input
                        type="text"
                        value={selectedBlock.anchor || ''}
                        onChange={(e) => updateCurrentBlock({ anchor: e.target.value })}
                        placeholder="如 products，可通过 /#products 直达"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ic-props-empty">
                  <Sliders size={32} className="text-gray-300" />
                  <h4>未选中任何区块</h4>
                  <p>在左侧“页面图层”中点击对应区块，或在组件库中插入新组件以编辑属性。</p>
                </div>
              )
            ) : activeRightTab === 'nav' ? (
              /* 主导航菜单管理面板 */
              <div className="ic-props-form">
                <div className="ic-prop-section ic-prop-section--highlight">
                  <div className="ic-prop-header" style={{ marginBottom: 8 }}>
                    <div className="ic-prop-section-title">
                      <Workflow size={15} className="text-[#00dc82]" />
                      <span>全站顶部导航菜单与多级联动</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomNavigation(!customNavigation)
                        setIsDirty(true)
                      }}
                      className={`ic-switch-btn ${customNavigation ? 'active' : ''}`}
                    >
                      {customNavigation ? '自定义导航已开启' : '使用系统默认'}
                    </button>
                  </div>
                  <p className="ic-prop-tip">
                    在此可视化配置顶部导航的 5 大一级菜单与下拉 Mega Menu 矩阵。保存或发布后，独立站前台与移动端汉堡菜单即刻同频生效。
                  </p>

                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={addNavItem}
                      className="ic-btn ic-btn--secondary"
                      style={{ flex: 1, padding: '6px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                    >
                      <Plus size={13} />
                      <span>添加一级菜单</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetDefaultNav}
                      className="ic-btn ic-btn--ghost"
                      style={{ padding: '6px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      title="恢复官网完整的 5 大菜单（产品中心、行业方案、技术支持、技术资源、关于我们）"
                    >
                      <RotateCw size={13} />
                      <span>恢复官网默认菜单</span>
                    </button>
                  </div>
                </div>

                {/* 一级菜单列表与折叠卡片 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {navigation.map((item: any, idx: number) => {
                    const isExpanded = expandedNavIndex === idx
                    const childCount = item.children?.length || 0

                    return (
                      <div
                        key={idx}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid var(--vb-border)',
                          borderRadius: 8,
                          overflow: 'hidden'
                        }}
                      >
                        {/* 卡片头部 */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            background: isExpanded ? '#f1f5f9' : '#ffffff',
                            borderBottom: isExpanded ? '1px solid var(--vb-border)' : 'none',
                            cursor: 'pointer'
                          }}
                          onClick={() => setExpandedNavIndex(isExpanded ? null : idx)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 20,
                                height: 20,
                                borderRadius: 4,
                                background: '#e2e8f0',
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#475569',
                                flexShrink: 0
                              }}
                            >
                              {idx + 1}
                            </span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                              {item.label || '未命名菜单'}
                            </span>
                            <span style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>
                              {item.url}
                            </span>
                            {childCount > 0 && (
                              <span
                                style={{
                                  fontSize: 10,
                                  padding: '1px 6px',
                                  borderRadius: 10,
                                  background: 'rgba(0, 220, 130, 0.15)',
                                  color: '#059669',
                                  fontWeight: 600,
                                  flexShrink: 0
                                }}
                              >
                                {childCount} 子项
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveNavItem(idx, 'up')}
                              className="ic-outline-tool"
                              title="上移"
                            >
                              <MoveUp size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === navigation.length - 1}
                              onClick={() => moveNavItem(idx, 'down')}
                              className="ic-outline-tool"
                              title="下移"
                            >
                              <MoveDown size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeNavItem(idx)}
                              className="ic-outline-tool ic-outline-tool--danger"
                              title="删除"
                            >
                              <Trash2 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedNavIndex(isExpanded ? null : idx)}
                              className="ic-outline-tool"
                            >
                              <ChevronDown
                                size={14}
                                style={{
                                  transform: isExpanded ? 'rotate(180deg)' : 'none',
                                  transition: 'transform 0.2s'
                                }}
                              />
                            </button>
                          </div>
                        </div>

                        {/* 展开的编辑区域 */}
                        {isExpanded && (
                          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <div className="ic-field-row">
                              <label>一级菜单标题</label>
                              <input
                                type="text"
                                value={item.label || ''}
                                onChange={(e) => updateNavItem(idx, { label: e.target.value })}
                                placeholder="如：产品中心、行业解决方案"
                              />
                            </div>

                            <div className="ic-field-row">
                              <label>跳转链接 (URL / Anchor)</label>
                              <input
                                type="text"
                                value={item.url || ''}
                                onChange={(e) => updateNavItem(idx, { url: e.target.value })}
                                placeholder="如 /products 或 /#technology"
                              />
                            </div>

                            {/* 下拉子项列表 */}
                            <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px dashed #cbd5e1' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                                  下拉子菜单项 (Mega Menu Links)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addNavChild(idx)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    fontSize: 11,
                                    color: '#0284c7',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: 600
                                  }}
                                >
                                  <Plus size={12} />
                                  添加子项
                                </button>
                              </div>

                              {(!item.children || item.children.length === 0) ? (
                                <p style={{ fontSize: 11, color: '#94a3b8', margin: '4px 0' }}>
                                  暂无子菜单项（点击上方“添加子项”增加下拉链接）
                                </p>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  {item.children.map((child: any, childIdx: number) => (
                                    <div
                                      key={childIdx}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        background: '#ffffff',
                                        padding: '6px 8px',
                                        borderRadius: 6,
                                        border: '1px solid #e2e8f0'
                                      }}
                                    >
                                      <span style={{ fontSize: 10, color: '#94a3b8', width: 14 }}>
                                        {childIdx + 1}.
                                      </span>
                                      <input
                                        type="text"
                                        value={child.label || ''}
                                        onChange={(e) => updateNavChild(idx, childIdx, { label: e.target.value })}
                                        placeholder="子项名称"
                                        style={{
                                          flex: 1,
                                          fontSize: 12,
                                          padding: '4px 6px',
                                          borderRadius: 4,
                                          border: '1px solid #cbd5e1'
                                        }}
                                      />
                                      <input
                                        type="text"
                                        value={child.url || ''}
                                        onChange={(e) => updateNavChild(idx, childIdx, { url: e.target.value })}
                                        placeholder="链接 /products?cat=..."
                                        style={{
                                          flex: 1,
                                          fontSize: 12,
                                          padding: '4px 6px',
                                          borderRadius: 4,
                                          border: '1px solid #cbd5e1'
                                        }}
                                      />
                                      <button
                                        type="button"
                                        onClick={() => removeNavChild(idx, childIdx)}
                                        className="ic-outline-tool ic-outline-tool--danger"
                                        title="删除子项"
                                        style={{ width: 22, height: 22 }}
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              /* SEO (TDK) 设置面板 */
              <div className="ic-props-form">
                <div className="ic-prop-section ic-prop-section--highlight">
                  <div className="ic-prop-section-title">
                    <Globe2 size={15} className="text-[#00dc82]" />
                    <span>独立站首页 TDK 动态配置</span>
                  </div>
                  <p className="ic-prop-tip">
                    以下配置将动态注入 <code>&lt;head&gt;</code>，直接影响 Google / 百度搜索引擎收录与海外社交分享展示。
                  </p>

                  <div className="ic-field-row">
                    <label>页面标题 (Meta Title)</label>
                    <input
                      type="text"
                      value={doc?.seoTitle || 'IC 芯存科技 · eMMC / UFS / SPI NAND 嵌入式存储方案'}
                      onChange={(e) => updateDocField('seoTitle', e.target.value)}
                      placeholder="建议 50~60 字符，包含品牌与核心芯片关键词"
                    />
                  </div>

                  <div className="ic-field-row">
                    <label>页面描述 (Meta Description)</label>
                    <textarea
                      rows={4}
                      value={doc?.seoDescription || 'IC 芯存科技专注高可靠嵌入式存储芯片，提供 eMMC、UFS、LPDDR 与 SPI NAND 选型指导、工程样品申请与 AEC-Q100 车规级验证。'}
                      onChange={(e) => updateDocField('seoDescription', e.target.value)}
                      placeholder="建议 120~160 字符，简明阐述业务优势与客户价值"
                    />
                  </div>

                  <div className="ic-field-row">
                    <label>搜索关键词 (Keywords)</label>
                    <input
                      type="text"
                      value={doc?.seoKeywords || '嵌入式存储, eMMC 5.1, UFS 3.1, LPDDR4X, LPDDR5, 车规芯片, 工业级闪存, 芯存科技'}
                      onChange={(e) => updateDocField('seoKeywords', e.target.value)}
                      placeholder="逗号分隔，如：嵌入式存储, eMMC, UFS"
                    />
                  </div>
                </div>

                {/* 社交分享图 (Open Graph Image) */}
                <div className="ic-prop-section">
                  <div className="ic-prop-section-title">
                    <ImageIcon size={15} className="text-[#00dc82]" />
                    <span>社交分享与微信图谱 (Open Graph Image)</span>
                  </div>
                  <p className="ic-prop-tip">
                    分享至 LinkedIn、微信、Twitter 或 Slack 时展示的封面大图。建议比例 <strong>1.91:1 (1200 × 630 px)</strong>。
                  </p>

                  <div style={{
                    width: '100%',
                    height: 120,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                    background: '#0f172a',
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <img
                      src={doc?.ogImage || '/images/industry/circuit.jpg'}
                      alt="社交分享预览"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <button
                      type="button"
                      onClick={() => openMaterialPicker('seo')}
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        background: '#0284c7',
                        color: '#fff',
                        borderRadius: 6,
                        border: 'none',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6
                      }}
                    >
                      <Sparkles size={13} />
                      从素材库选用分享图
                    </button>
                    <button
                      type="button"
                      onClick={() => updateDocField('ogImage', '/images/industry/circuit.jpg')}
                      title="重置为默认电路图"
                      style={{
                        padding: '6px 10px',
                        background: '#f1f5f9',
                        color: '#475569',
                        borderRadius: 6,
                        border: '1px solid #cbd5e1',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      重置默认
                    </button>
                  </div>

                  <div className="ic-field-row">
                    <label>分享图链接或相对路径</label>
                    <input
                      type="text"
                      value={doc?.ogImage || '/images/industry/circuit.jpg'}
                      onChange={(e) => updateDocField('ogImage', e.target.value)}
                      placeholder="/images/industry/circuit.jpg"
                    />
                  </div>
                </div>

                {/* Google 搜索结果卡片预览 */}
                <div className="ic-prop-section">
                  <div className="ic-prop-section-title">
                    <Search size={15} className="text-gray-400" />
                    <span>Google 搜索引擎展示模拟</span>
                  </div>
                  <div className="ic-serp-preview">
                    <div className="ic-serp-url">
                      https://ic-storage.com <span>› home</span>
                    </div>
                    <div className="ic-serp-title">
                      {doc?.seoTitle || 'IC 芯存科技 · eMMC / UFS / SPI NAND 嵌入式存储方案'}
                    </div>
                    <div className="ic-serp-desc">
                      {doc?.seoDescription || 'IC 芯存科技专注高可靠嵌入式存储芯片，提供 eMMC、UFS、LPDDR 与 SPI NAND 选型指导、工程样品申请与 AEC-Q100 车规级验证。'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>

    {/* 隐藏的文件上传输入框 */}
    <input
      type="file"
      ref={fileInputRef}
      onChange={handleLocalImageUpload}
      accept="image/*"
      style={{ display: 'none' }}
    />

    {/* 半导体素材库弹窗 (12款高可靠半导体芯片与工况实景) */}
    {isMaterialModalOpen && (
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}>
        <div style={{
          background: '#ffffff',
          borderRadius: 16,
          width: '100%',
          maxWidth: 960,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          border: '1px solid #e2e8f0'
        }}>
          {/* 弹窗头部 */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#f8fafc'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                <ImageIcon size={18} className="text-[#0284c7]" />
                <span>半导体高可靠高清素材库</span>
                <span style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#0369a1',
                  background: '#e0f2fe',
                  padding: '2px 8px',
                  borderRadius: 999
                }}>
                  {materialPickerTarget === 'seo' ? '为 SEO 社交分享选用' : `为【${selectedBlock ? selectedBlock.blockName || selectedBlock.blockType : '区块'}】选用`}
                </span>
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
                内置 12 款覆盖车规实测、工控机、3D 芯片蓝图及洁净室实验室的高清原版物料，点击即可一键装载并自动适应尺寸。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsMaterialModalOpen(false)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b'
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* 分类过滤胶囊 */}
          <div style={{
            padding: '10px 20px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            overflowX: 'auto',
            background: '#ffffff'
          }}>
            {[
              { id: 'all', label: '全部物料 (12)' },
              { id: '首屏海报', label: '首屏海报' },
              { id: '架构研发', label: '架构研发' },
              { id: '车规电子', label: '车规电子' },
              { id: '工业控制', label: '工业控制' },
              { id: '智能终端', label: '智能终端' },
              { id: '智能穿戴', label: '智能穿戴' },
              { id: '空间计算', label: '空间计算' },
              { id: '网络通信', label: '网络通信' },
              { id: '硬件电路', label: '硬件电路' },
              { id: '品质实验', label: '品质实验' },
              { id: '特种设备', label: '特种设备' }
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMaterialFilterCat(cat.id)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  background: materialFilterCat === cat.id ? '#0f172a' : '#f1f5f9',
                  color: materialFilterCat === cat.id ? '#ffffff' : '#475569',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* 素材网格列表 */}
          <div style={{
            padding: 20,
            overflowY: 'auto',
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
            background: '#f8fafc'
          }}>
            {MATERIAL_PRESETS.filter(m => materialFilterCat === 'all' || m.category === materialFilterCat).map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: '#ffffff',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* 图片缩略图 */}
                <div style={{
                  width: '100%',
                  height: 140,
                  position: 'relative',
                  background: '#091528',
                  overflow: 'hidden'
                }}>
                  <img
                    src={item.url}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#ffffff',
                    background: 'rgba(0,0,0,0.65)',
                    padding: '2px 6px',
                    borderRadius: 4,
                    backdropFilter: 'blur(4px)'
                  }}>
                    {item.aspect}
                  </span>
                  <span style={{
                    position: 'absolute',
                    bottom: 8,
                    left: 8,
                    fontSize: 10,
                    fontWeight: 600,
                    color: '#ffffff',
                    background: 'rgba(2, 132, 199, 0.85)',
                    padding: '2px 6px',
                    borderRadius: 4
                  }}>
                    {item.category}
                  </span>
                </div>

                {/* 描述与选用 */}
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
                      {item.name}
                    </h4>
                    <p style={{ margin: '0 0 8px', fontSize: 11, color: '#64748b', lineHeight: 1.4 }}>
                      {item.desc}
                    </p>
                    <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>
                      规格: {item.spec}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectMaterialPreset(item.url)}
                    style={{
                      marginTop: 10,
                      width: '100%',
                      padding: '7px 0',
                      borderRadius: 6,
                      border: 'none',
                      background: '#0284c7',
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <Check size={13} />
                    选用此素材
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 底部信息栏 */}
          <div style={{
            padding: '12px 20px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>
              * 选用后页面将自动按照当前视口与区块比例等比裁切自适应渲染，支持在右侧选择 Cover 或 Contain。
            </span>
            <button
              type="button"
              onClick={() => setIsMaterialModalOpen(false)}
              style={{
                padding: '5px 14px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                fontSize: 12,
                color: '#334155',
                cursor: 'pointer'
              }}
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    )}
  </AdminShell>
)
}
