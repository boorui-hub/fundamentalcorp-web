import type {SiteBuilder,SiteSetting} from '@/payload-types'
export type PageBlock=NonNullable<SiteBuilder['layout']>[number]
export const presetNames={
  hero:'首屏展示',
  stats:'数据实力与合作品牌',
  products:'产品展示矩阵',
  applications:'行业应用场景',
  technology:'技术架构与研发实力',
  process:'合作流程体系',
  news:'博客与技术文章',
  globalPresence:'全球业务布局',
  cta:'咨询行动',
  featureGrid:'B2B 特性指标网格 (Feature Grid)',
  productGrid:'芯片动态数据网格 (Data-Driven Grid)',
  marquee:'合作品牌与资质跑马灯 (Marquee)',
  leadForm:'高转化询盘表单 (Lead Form)',
  text:'文字内容',
  imageText:'图文内容',
  image:'通栏图片'
} as const
export function safeSiteLink(value:unknown){
 if(typeof value!=='string'||!value||value!==value.trim()||/[\\\s\u0000-\u001f]/.test(value))return false
 if(value.startsWith('/')&&!value.startsWith('//'))return true
 if(/^#[a-zA-Z][\w-]*$/.test(value))return true
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}

export type BuilderRow={id:number;title:string;text:string;href:string;category:string}
type BuilderRowsData={
 products?:Array<{id:number;name:string;slug:string;category?:string|null;description?:string|null;summary?:string|null}>
 applications?:Array<{id:number;title:string;slug:string;industry?:string|null;description?:string|null}>
 news?:Array<{id:number;title:string;slug:string;summary?:string|null}>
}
export function selectBuilderRows(data:BuilderRowsData,block:{dataSourceCollection?:string|null;dataSourceCategory?:string|null;dataSourceLimit?:number|null}):BuilderRow[]{
 const collection=block.dataSourceCollection==='applications'||block.dataSourceCollection==='posts'?block.dataSourceCollection:'products'
 const category=(block.dataSourceCategory||'all').trim().toLowerCase()
 const limit=Math.max(1,Math.min(24,Math.floor(Number(block.dataSourceLimit)||6)))
 if(collection==='applications')return (data.applications||[]).slice(0,limit).map(item=>({id:item.id,title:item.title,text:item.description||'',href:`/applications/${item.slug}`,category:item.industry||'APPLICATION'}))
 if(collection==='posts')return (data.news||[]).slice(0,limit).map(item=>({id:item.id,title:item.title,text:item.summary||'',href:`/blog/${item.slug}`,category:'INSIGHTS'}))
 return (data.products||[])
  .filter(item=>category==='all'||(item.category||'').toLowerCase().includes(category))
  .slice(0,limit)
  .map(item=>({id:item.id,title:item.name,text:item.description||item.summary||'',href:`/products/${item.slug}`,category:item.category||'EMBEDDED'}))
}

export function builderLeadPayload(form:FormData,options:{showCompany?:boolean|null;showApplication?:boolean|null;showEstimatedVolume?:boolean|null}){
 const payload:Record<string,string|boolean>={}
 for(const [key,value] of form.entries())payload[key]=typeof value==='string'?value:String(value)
 if(options.showCompany===false)delete payload.companyName
 if(options.showApplication===false)delete payload.application
 const volume=String(payload.estimatedVolume||'').trim()
 delete payload.estimatedVolume
 if(options.showEstimatedVolume!==false&&volume)payload.requirement=`${String(payload.requirement||'').trim()}\n预计采购规模：${volume}`.trim()
 payload.consent=form.get('consent')==='on'
 return payload
}

export function isTrustedBuilderMessage(message:{origin:string;source:unknown;data:unknown},expectedOrigin:string,expectedSource:unknown,maxBlockIndex=Number.MAX_SAFE_INTEGER){
 const blockIndex=(message.data as {blockIndex?:unknown} | null)?.blockIndex
 return message.origin===expectedOrigin&&message.source===expectedSource&&
  typeof message.data==='object'&&message.data!==null&&
  (message.data as {type?:unknown}).type==='IC_BUILDER_SELECT_ELEMENT'&&
  Number.isInteger(blockIndex)&&Number(blockIndex)>=0&&Number(blockIndex)<maxBlockIndex
}
export const defaultNavigation = [
  {
    label: '产品中心',
    url: '/products',
    children: [
      { label: 'eMMC 嵌入式存储 (工业/车规级)', url: '/products?category=emmc' },
      { label: 'UFS 3.1 极速闪存 (高速低延迟)', url: '/products?category=ufs' },
      { label: 'eMCP / uMCP 高集成微封装', url: '/products?category=emcp' },
      { label: 'LPDDR5 / LPDDR4X 低功耗内存', url: '/products?category=lpddr5' },
      { label: 'SLC / MLC / TLC 工业级闪存', url: '/products?category=slc' },
      { label: '产品规格书与样品申请', url: '/inquiry' }
    ]
  },
  {
    label: '行业解决方案',
    url: '/applications',
    children: [
      { label: '汽车电子 (智能座舱 / ADAS)', url: '/applications/smart-car' },
      { label: 'AI 与边缘计算 (大模型推理)', url: '/applications/ai-edge' },
      { label: '工业控制 (工控机 / 宽温网关)', url: '/applications/industrial-pc' },
      { label: '智能终端 (手持机 / 穿戴XR)', url: '/applications/xr-ar' },
      { label: '安防监控 (IPC / NVR)', url: '/applications/security' },
      { label: '网络通信 (交换机 / 5G基站)', url: '/applications/networking' },
      { label: '智能家居与商业物联', url: '/applications/smart-home' }
    ]
  },
  {
    label: '技术资源',
    url: '/#technology',
    children: [
      { label: '规格书与技术资料 (Datasheet)', url: '/documents' },
      { label: '选型与架构设计指导', url: '/inquiry' },
      { label: '硬件设计与仿真支持', url: '/about#hardware' },
      { label: '驱动与自研固件适配定制', url: '/about#firmware' },
      { label: '兼容性与 -40~+105°C 宽温测试', url: '/about#testing' },
      { label: '应用笔记与技术白皮书', url: '/blog' },
      { label: '客户成功应用案例', url: '/applications' },
      { label: '故障排查与 RMA 售后服务', url: '/inquiry#rma' }
    ]
  },
  {
    label: '关于我们',
    url: '/about',
    children: [
      { label: '公司简介与发展历程', url: '/about' },
      { label: '品牌与战略合作伙伴', url: '/about#partners' },
      { label: '供应链与 10~15年长期交付', url: '/about#supply-chain' },
      { label: '品质与质量管理体系', url: '/about#quality' },
      { label: '联系方式与全球服务网点', url: '/inquiry#contact' }
    ]
  }
]

export const defaultLayout: any = [
  {
    blockType: 'hero',
    enabled: true,
    blockName: '首屏核心标语 (Hero)',
    title: '面向工业现场的',
    subtitle: '稳定存储基石',
    titleHighlight: '为严苛环境而生',
    text: '为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。',
    buttonLabel: '了解工业方案',
    buttonURL: '/applications/industrial-pc',
    secondaryButtonLabel: '申请对应型号样品',
    secondaryButtonURL: '/inquiry',
    slides: [
      {
        tab: '工业物联',
        tabTitle: '工业物联网 · 高可靠闪存',
        tabSubtitle: '-40°C~+105°C 宽温与硬件级 PLP',
        titleLine1: '面向工业现场的',
        titleLine2: '稳定存储基石',
        titleHighlight: '为严苛环境而生',
        description: '为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。',
        ctaLabel: '了解工业方案',
        ctaHref: '/applications/industrial-pc'
      },
      {
        tab: '智能汽车',
        tabTitle: '智能汽车 · 车规级存储',
        tabSubtitle: 'AEC-Q100 UFS 3.1 & eMMC 5.1',
        titleLine1: '全场景智能车规存储',
        titleLine2: '智能座舱核心记忆',
        titleHighlight: '为智慧出行而生',
        description: '面向智能座舱、车路协同与高阶辅助驾驶，以 AEC-Q100 严苛车规标准，提供零延迟读取与极端工况下的数据安全。',
        ctaLabel: '探索车规存储',
        ctaHref: '/products?category=UFS'
      },
      {
        tab: '智能终端',
        tabTitle: '智能终端 · 超低功耗待机',
        tabSubtitle: 'ePOP 与微型封装存储',
        titleLine1: '高集成度微型闪存',
        titleLine2: '微安级超低功耗待机',
        titleHighlight: '赋能百亿智能终端',
        description: '广泛应用于穿戴设备、智能平板、视讯会议及工业手持终端，在方寸空间内实现超大容量与极速冷启动。',
        ctaLabel: '查看产品规格',
        ctaHref: '/products'
      },
      {
        tab: 'AI 算力',
        tabTitle: 'AI 算力中心 · 存储矩阵',
        tabSubtitle: '高吞吐高带宽支撑大模型并发',
        titleLine1: '面向 AI 算力与大模型',
        titleLine2: '高并发企业级存储',
        titleHighlight: '释放下一代算力潜能',
        description: '为边缘 AI 服务器、视觉计算中心与工业算力集群打造，提供 PCIe NVMe 高速闪存矩阵，保证 7×24 小时高并发任务长期稳定。',
        ctaLabel: '查看企业方案',
        ctaHref: '/products'
      }
    ]
  },
  {
    blockType: 'products',
    enabled: true,
    blockName: '芯片产品展示矩阵 (Products)',
    anchor: 'products',
    title: '欢迎浏览，我们的产品',
    subtitle: 'PRODUCT MATRIX · INTERACTIVE CHIP INSPECTOR',
    text: '面向智能汽车座舱、ADAS 智驾域控及高端智能终端，提供高带宽、低延迟与固件级掉电保护的 UFS 与 eMMC 核心存储矩阵。',
    buttonLabel: '进入产品中心完整库',
    buttonURL: '/products',
    dataSourceCollection: 'products',
    dataSourceCategory: 'all',
    dataSourceLimit: 6
  },
  {
    blockType: 'applications',
    enabled: true,
    blockName: '全栈行业解决方案 (Applications)',
    anchor: 'applications',
    title: '面向真实世界的每一种需求',
    subtitle: '02 / IN THE REAL WORLD',
    text: '深耕智能汽车、工业控制、智能物联与边缘计算，把高可靠存储与算法放回真实场景中淬炼。',
    buttonLabel: '探索全场景方案',
    buttonURL: '/applications'
  },
  {
    blockType: 'technology',
    enabled: true,
    blockName: '技术架构与研发实力 (Technology)',
    anchor: 'technology',
    title: '芯片微架构与自研高可靠固件',
    subtitle: '03 / ARCHITECTURE & RELIABILITY',
    text: '突破物理极限的 3D NAND 闪存堆叠工艺，集成自研 LDPC 纠错算法与微秒级掉电检测控制核心。',
    buttonLabel: '了解技术规格',
    buttonURL: '/products'
  },
  {
    blockType: 'process',
    enabled: true,
    blockName: '协同研发与验证流程 (Process)',
    anchor: 'process',
    title: '从需求对接，到量产验证的工程闭环',
    subtitle: '04 / ENGINEERING TOGETHER',
    text: '全流程专业应用工程师（FAE）团队支撑，从工况需求调研、硬件电气仿真到整机量产导入。',
    buttonLabel: '了解 Fundamental 工程与交付能力',
    buttonURL: '/about'
  },
  {
    blockType: 'news',
    enabled: true,
    blockName: '博客与技术文章',
    anchor: 'news',
    title: '前沿存储技术与行业最新资讯',
    subtitle: '05 / INSIGHTS · 行业洞察',
    text: '汇聚半导体行业前沿动向、技术白皮书深度解读及全球重要行业展会动态。',
    buttonLabel: '查看技术文章',
    buttonURL: '/blog'
  },
  {
    blockType: 'cta',
    enabled: true,
    blockName: '咨询行动与页脚 (CTA)',
    anchor: 'cta',
    title: '开启您的下一代智能存储架构',
    subtitle: 'START A CONVERSATION',
    text: '无论是智能座舱方案、工控机选型还是微型物联网设备，Fundamental 工程团队随时为您提供专业选型咨询与样品支持。',
    buttonLabel: '讨论存储需求',
    buttonURL: '/inquiry'
  }
]
export function blockSettings(settings:SiteSetting,b:PageBlock):SiteSetting{
 const copy={...settings};const heading:Record<string,keyof SiteSetting>={products:'productsHeading',applications:'applicationsHeading',technology:'technologyHeading',process:'processHeading',news:'insightsHeading',cta:'ctaHeading'}
 if(b.title&&heading[b.blockType])Object.assign(copy,{[heading[b.blockType]]:b.title})
 if(b.blockType==='hero'){
  const hb=b as any
  if(hb.title)copy.heroTitleLine1=hb.title
  if(hb.subtitle)copy.heroTitleLine2=hb.subtitle
  if(hb.titleHighlight)copy.heroTitleHighlight=hb.titleHighlight
  if(hb.text)copy.heroDescription=hb.text
  if(hb.buttonLabel)copy.heroCtaLabel=hb.buttonLabel
  if(hb.buttonURL)copy.heroCtaHref=hb.buttonURL
  if(hb.secondaryButtonLabel)copy.heroSecondaryCtaLabel=hb.secondaryButtonLabel
  if(hb.secondaryButtonURL)copy.heroSecondaryCtaHref=hb.secondaryButtonURL
  if(hb.slides&&Array.isArray(hb.slides)&&hb.slides.length>0)copy.heroSlides=hb.slides
  if(hb.image!==undefined||hb.imageUrl!==undefined)copy.heroPoster=(hb.image||hb.imageUrl||null) as any
  if(hb.imageFit)(copy as any).heroPosterFit=hb.imageFit
 }
 if(b.text&&b.blockType==='applications')copy.applicationsDescription=b.text
 if(b.text&&b.blockType==='technology')copy.technologyDescription=b.text
 if(b.blockType==='technology'&&((b as any).image!==undefined||(b as any).imageUrl!==undefined)){
  (copy as any).technologyPoster=((b as any).image||(b as any).imageUrl||null)
  if((b as any).imageFit)(copy as any).technologyPosterFit=(b as any).imageFit
 }
 return copy
}

