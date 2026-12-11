import {APIError,type Block,type Field,type GlobalConfig} from 'payload'
import {contentAccess} from '../lib/access'
import {imageField} from '../collections/content-fields'
import {safeSiteLink,presetNames,defaultNavigation,defaultLayout} from '../lib/builder'
const link:Field={name:'url',label:'链接',type:'text',required:true,validate:(v:unknown)=>safeSiteLink(v)||'请使用站内路径 /products、锚点 #products 或完整 HTTPS 地址。'}
// 英文菜单名比中文长得多；24 字符只够中文，放宽到 64 让紧凑下拉自然换行。
const label:Field={name:'label',label:'菜单名称',type:'text',required:true,maxLength:64}
const color=(name:string,label:string,defaultValue:string):Field=>({name,label,type:'text',defaultValue,validate:(v:unknown)=>/^#[0-9a-f]{6}$/i.test(String(v))||'请输入六位颜色，如 #0065a8。'})
const heroSlideFields:Field[]=[
 {name:'tab',label:'标签名称',type:'text',required:true,defaultValue:'工业物联',admin:{description:'如：工业物联、智能汽车'}},
 {name:'tabTitle',label:'底部卡片主标题',type:'text',required:true,defaultValue:'工业物联网 · 高可靠闪存'},
 {name:'tabSubtitle',label:'底部卡片副标题/参数',type:'text',defaultValue:'-40°C~+105°C 宽温与硬件级 PLP'},
 {name:'titleLine1',label:'首屏大标第 1 行',type:'text',required:true,defaultValue:'面向工业现场的'},
 {name:'titleLine2',label:'首屏大标第 2 行（选填）',type:'text',defaultValue:'稳定存储基石'},
 {name:'titleHighlight',label:'首屏第 3 行高亮标语',type:'text',required:true,defaultValue:'为严苛环境而生'},
 {name:'description',label:'详细介绍说明',type:'textarea',defaultValue:'为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。'},
 {name:'ctaLabel',label:'主按钮文字',type:'text',defaultValue:'了解工业方案'},
 {name:'ctaHref',label:'主按钮跳转链接',type:'text',defaultValue:'/applications/industrial-pc'},
]

const featureFields:Field[]=[
 {name:'icon',label:'图标标识',type:'text',defaultValue:'ShieldCheck',admin:{description:'如：ShieldCheck、Cpu、Zap、Award'}},
 {name:'badge',label:'徽标标签（选填）',type:'text',defaultValue:'工业车规'},
 {name:'title',label:'特性标题',type:'text',required:true,defaultValue:'宽温高可靠稳定架构'},
 {name:'description',label:'详细说明',type:'textarea',defaultValue:'支持 -40°C~+105°C 极端宽温运行，搭载硬件级掉电保护算法与端到端数据校验。'}
]

const blocks:Block[]=Object.entries(presetNames).map(([slug,name])=>({slug,labels:{singular:name,plural:name},fields:[
 {name:'enabled',label:'显示此区块',type:'checkbox',defaultValue:true},
 {name:'anchor',label:'锚点名称（选填）',type:'text',maxLength:60,validate:(v:unknown)=>!v||/^[a-z][a-z0-9-]*$/.test(String(v))||'以小写字母开头，仅使用字母、数字和短横线。',admin:{description:'用于菜单链接，如填写 quality 后可链接到 /#quality；同一页面不能重复。'}},
 {name:'title',label:slug==='hero'?'首屏大标第 1 行':'标题（留空沿用原内容）',type:'text',maxLength:slug==='hero'?50:100,defaultValue:slug==='hero'?'面向工业现场的':undefined},
 {name:'subtitle',label:slug==='hero'?'首屏大标第 2 行':'眉题 / 小标题',type:'text',maxLength:slug==='hero'?50:80,defaultValue:slug==='hero'?'稳定存储基石':undefined},
 ...(slug==='hero'?[{name:'titleHighlight',label:'首屏第 3 行高亮标语',type:'text' as const,maxLength:80,defaultValue:'为严苛环境而生'}]:[]),
 {name:'text',label:'说明正文',type:'textarea',maxLength:4000,defaultValue:slug==='hero'?'为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。':undefined},
 ...(['hero','imageText','image'].includes(slug)?[imageField('image','图片',slug==='hero'?'heroDesktop':'sceneCard')]:[]),
 {name:'buttonLabel',label:slug==='hero'?'主按钮文字':'附加按钮文字（选填）',type:'text',maxLength:30,defaultValue:slug==='hero'?'了解工业方案':undefined},
 {...link,name:'buttonURL',label:slug==='hero'?'主按钮链接':'附加按钮链接',required:false,defaultValue:slug==='hero'?'/applications/industrial-pc':undefined,validate:(v:unknown,{siblingData}:any)=>(!v&&!siblingData?.buttonLabel)||safeSiteLink(v)||'填写按钮文字后需要有效链接。'},
 ...(slug==='hero'?[
  {name:'secondaryButtonLabel',label:'次按钮文字',type:'text' as const,maxLength:30,defaultValue:'申请对应型号样品'},
  {...link,name:'secondaryButtonURL',label:'次按钮链接',required:false,defaultValue:'/inquiry',validate:(v:unknown,{siblingData}:any)=>(!v&&!siblingData?.secondaryButtonLabel)||safeSiteLink(v)||'填写按钮文字后需要有效链接。'},
  {name:'slides',label:'底部轮播选项卡列表（可拖拽排序/增删修改）',type:'array' as const,fields:heroSlideFields}
 ]:[]),
 ...(['productGrid','products'].includes(slug)?[
  {name:'dataSourceCollection',label:'数据绑定源',type:'select' as const,defaultValue:'products',options:[{label:'产品中心 (Products)',value:'products'},{label:'行业方案 (Applications)',value:'applications'},{label:'技术博客 (Posts)',value:'posts'}]},
  {name:'dataSourceCategory',label:'筛选产品分类',type:'select' as const,defaultValue:'all',options:[{label:'全部分类',value:'all'},{label:'eMMC 芯片',value:'emmc'},{label:'UFS 高速闪存',value:'ufs'},{label:'LPDDR5 内存',value:'lpddr5'},{label:'LPDDR4X 内存',value:'lpddr4x'},{label:'SLC NAND 闪存',value:'slc'},{label:'MLC NAND 闪存',value:'mlc'},{label:'TLC NAND 闪存',value:'tlc'}]},
  {name:'dataSourceLimit',label:'展示数量上限',type:'number' as const,min:3,max:24,defaultValue:6}
 ]:[]),
 ...(slug==='featureGrid'?[
  {name:'features',label:'特性指标卡片列表',type:'array' as const,fields:featureFields,defaultValue:[
    {icon:'Cpu',badge:'车规级认证',title:'AEC-Q100 Grade 2 严苛标准',description:'通过 -40°C~+105°C 宽温验证，具备极高抗震与防浪涌可靠性。'},
    {icon:'ShieldCheck',badge:'掉电保护',title:'自研固件与硬件级 PLP 算法',description:'异常断电瞬时闪存保护机制，确保关键飞行记录与寄存器数据零丢损。'},
    {icon:'Zap',badge:'高吞吐率',title:'UFS 3.1 极速顺序读取 2100MB/s',description:'高带宽低延迟，专为智能座舱及多路 AI 推理大模型缓存优化。'},
    {icon:'Award',badge:'长期交付',title:'10~15年长生命周期供货承诺',description:'原厂战略备货与锁定 BOM 管理，消除客户产品改型与停产风险。'}
  ]}
 ]:[]),
 ...(slug==='marquee'?[
  {name:'marqueeText',label:'滚动横幅文本/标识',type:'textarea' as const,defaultValue:'AEC-Q100 Grade 2 认证 · ISO 26262 ASIL-D 流程 · -40°C~+105°C 工业宽温 · 100% 高低温全检出厂 · 10~15年长期供货保障 · 固件级异常掉电保护 PLP · 8D 客诉闭环响应'}
 ]:[]),
 ...(slug==='leadForm'?[
  {name:'formGoal',label:'表单获客目标说明',type:'text' as const,defaultValue:'获取产品选型支持、技术规格书与免费样片'},
  {name:'showCompany',label:'显示公司名称字段',type:'checkbox' as const,defaultValue:true},
  {name:'showApplication',label:'显示应用领域下拉框',type:'checkbox' as const,defaultValue:true},
  {name:'showEstimatedVolume',label:'显示采购预计规模',type:'checkbox' as const,defaultValue:true}
 ]:[]),
 {name:'tone',label:'背景',type:'select',defaultValue:'inherit',options:[{label:'保留模板',value:'inherit'},{label:'白色',value:'white'},{label:'浅灰',value:'muted'},{label:'深色',value:'dark'}]},
 {name:'spacing',label:'上下间距',type:'select',defaultValue:'inherit',options:[{label:'保留模板',value:'inherit'},{label:'紧凑',value:'compact'},{label:'标准',value:'normal'},{label:'宽松',value:'wide'}]},
 {name:'alignment',label:'文字对齐',type:'select',defaultValue:'left',options:[{label:'左对齐',value:'left'},{label:'居中',value:'center'}]},
 ...(['imageText'].includes(slug)?[{name:'imageSide',label:'图片位置',type:'select' as const,defaultValue:'left',options:[{label:'左侧',value:'left'},{label:'右侧',value:'right'}]}]:[]),
]}))
export const SiteBuilder:GlobalConfig={
 slug:'site-builder',label:'页面设计与导航',access:{read:contentAccess,update:contentAccess,readVersions:contentAccess},
 admin:{group:'网站设计',description:'拖动区块手柄调整顺序。先保存草稿，再预览；点击发布后访客才会看到修改。此处管理首页编排、整站样式和主导航；产品资料仍在对应内容栏目维护。',components:{elements:{beforeDocumentControls:['/components/admin/BuilderControls#BuilderControls']}}},
 versions:{max:30,drafts:{validate:true}},
 hooks:{beforeChange:[({data})=>{
  const rows=data.layout||[];const anchors=new Set<string>();let heroes=0
  for(const [i,row] of rows.entries()){if(row.enabled===false)continue;if(row.blockType==='hero'){heroes++;if(i!==0)throw new APIError('首屏区块须放在第一位。',400)}if(row.anchor){if(anchors.has(row.anchor))throw new APIError('锚点不能重复。',400);anchors.add(row.anchor)}if(['image','imageText'].includes(row.blockType)&&!row.image)throw new APIError('图片区块请先选择图片，或暂时关闭该区块。',400)}
  if(heroes>1)throw new APIError('首页只能有一个首屏区块。',400)
  return data
 }]},
 fields:[{type:'tabs',tabs:[
  {label:'首页区块',fields:[{name:'enabled',label:'启用区块编排',type:'checkbox',defaultValue:true,admin:{description:'启用后按下方拖拽顺序与属性呈现首页各个区块。'}},{name:'layout',label:'首页区块（拖动排序）',type:'blocks',blocks,maxRows:30,defaultValue:defaultLayout}]},
  {label:'模板与样式',fields:[{name:'template',label:'整站模板',type:'select',defaultValue:'inherit',options:[{label:'沿用主题配置',value:'inherit'},{label:'芯片影像 · 图片优先',value:'chip-atlas'},{label:'工业影像',value:'dark-tech'},{label:'工程选型 · 料号优先',value:'kowin'},{label:'经典品牌',value:'default'},{label:'简洁产品',value:'minimal'}]},

   {name:'customStyles',label:'启用以下样式',type:'checkbox',defaultValue:false},
   {name:'styles',label:'样式设置',type:'group',fields:[color('primary','主色','#0065a8'),color('accent','强调色','#eab44d'),color('background','页面背景','#ffffff'),{name:'fontSize',label:'正文字号（px）',type:'number',min:14,max:20,defaultValue:16},{name:'headingScale',label:'区块标题大小',type:'select',defaultValue:'normal',options:[{label:'紧凑',value:'small'},{label:'标准',value:'normal'},{label:'大标题',value:'large'}]},{name:'contentWidth',label:'内容最大宽度（px）',type:'number',min:960,max:1600,defaultValue:1320},{name:'sectionSpacing',label:'区块默认上下间距（px）',type:'number',min:32,max:144,defaultValue:80},{name:'font',label:'字体',type:'select',defaultValue:'sans',options:[{label:'现代无衬线',value:'sans'},{label:'宋体 / 衬线',value:'serif'}]}]}]},
  {label:'主导航',fields:[{name:'customNavigation',label:'启用自定义主导航',type:'checkbox',defaultValue:false},{name:'navigation',label:'导航项目（拖动排序）',type:'array',maxRows:6,defaultValue:defaultNavigation,fields:[label,link,{name:'children',label:'下拉菜单',type:'array',maxRows:8,fields:[label,link]}]}]},
  {label:'页面 SEO (TDK)',fields:[
   {name:'seoTitle',label:'页面标题 (Meta Title)',type:'text',defaultValue:'IC 芯存科技 · eMMC / UFS / SPI NAND 嵌入式存储方案'},
   {name:'seoDescription',label:'页面描述 (Meta Description)',type:'textarea',defaultValue:'IC 芯存科技专注高可靠嵌入式存储芯片，提供 eMMC、UFS、LPDDR 与 SPI NAND 选型指导、工程样品申请与 AEC-Q100 车规级验证。'},
   {name:'seoKeywords',label:'搜索关键词 (Keywords)',type:'text',defaultValue:'嵌入式存储, eMMC 5.1, UFS 3.1, LPDDR4X, LPDDR5, 车规芯片, 工业级闪存, 芯存科技'},
   imageField('ogImage','社交分享封面图 (Open Graph Image)','sceneCard')
  ]}
 ]}],
}
