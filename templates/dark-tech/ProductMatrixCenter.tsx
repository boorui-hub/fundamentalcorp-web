'use client'

import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {ArrowDown,ArrowRight,ArrowUp,CheckCircle2,FileText,Loader2,Search,Send,X} from 'lucide-react'
import type {Product} from '@/payload-types'
import {useI18n} from './i18n'
import './product-selection.css'

type Locale='zh'|'en'|'vi'
type ApplicationKey='automotive'|'industrial'|'security'|'medical'|'consumer'

const COPY={
 zh:{
  kicker:'EMBEDDED STORAGE',
  titleA:'嵌入式存储',
  titleB:'选型中心',
  intro:'快速查询 eMMC、UFS 与集成存储产品的真实料号、关键参数及应用条件，帮助工程师高效完成器件初选与规格对比。',
  selected:'当前推荐型号 / SELECTED PART NUMBER',
  searchLabel:'型号检索 / PART LOOKUP',
  searchPlaceholder:'输入料号，查询全部品牌参数',
  searchHint:'支持料号、产品名称、容量与接口关键词',
  popularLabel:'热门型号',
  popularHint:'随右侧分类切换自动更新',
  searchGo:'查询型号',
  noResult:'没有找到匹配型号，请调整料号或关键词。',
  matchTitle:'匹配型号',
  matchUnit:'个',
  clear:'清空',
  pendingPart:'料号待确认',
  selectHint:'点击型号切换',
  specInterface:'接口标准 / INTERFACE',
  specTemp:'工作温度 / TEMPERATURE',
  specCapacity:'容量 / CAPACITY',
  specPackage:'封装 / PACKAGE',
  viewSpecs:'查看完整参数',
  requestSample:'申请 Datasheet / 样品',
  railTitle:'按产品分类快速筛选',
  railPrev:'上一分类',
  railNext:'下一分类',
  countUnit:'款',
  emptyGroup:'暂无已发布型号',
  chipTopView:'TOP VIEW ↗',
  chipBottomView:'BOTTOM VIEW',
  bgaArray:'BGA ARRAY',
  stageNote:'SEMICONDUCTOR · ENGINEERING SELECTION',
  brand:'芯存科技',
  brandShort:'芯存科技',
  tierAuto:'车规级',
  tierIndustrial:'工业级',
  tierGeneral:'通用型',
  detailEyebrow:'FULL SPECIFICATIONS',
  detailTitle:'完整产品参数',
  detailClose:'关闭',
  detailOpen:'打开产品详情页',
  detailRequest:'申请该型号样品',
  detailNote:'参数来自产品库确认记录；定型前请核对最新官方 Datasheet 与订购料号后缀。',
  detailPending:'该记录参数尚未完成确认，仅供选型参考。',
  emptyValue:'待确认',
  fields:{
   model:'产品型号',name:'产品名称',category:'产品分类',series:'所属系列',capacity:'容量',interface:'接口',
   protocol:'协议',nand:'NAND 类型',temperature:'工作温度',package:'封装',dimensions:'尺寸',voltage:'工作电压',
   bitWidth:'位宽',dataRate:'数据速率',applications:'适用领域',lifecycle:'生命周期'
  },
  lifecycle:{development:'开发中',sampling:'送样',production:'量产',nrnd:'停止新设计',eol:'停产'} as Record<string,string>,
  formTitle:'申请 Datasheet / 工程样品',
  formIntro:'提交后将由 FAE 团队与您联系，并发送对应型号的规格书或样品安排。',
  formModel:'申请型号',
  formCompany:'企业名称 / 研发项目',
  formContact:'联系人',
  formEmail:'工作邮箱',
  formPhone:'联系电话（选填）',
  formApp:'应用领域',
  formReq:'项目需求',
  formReqPlaceholder:'请简单描述目标设备、接口/容量需求与预计用量（至少 10 个字）。',
  formConsentA:'我已阅读并同意',
  formPrivacy:'隐私政策',
  formConsentB:'，同意芯存科技就本次选型与我联系。',
  formSubmit:'提交申请',
  formSubmitting:'正在提交...',
  formCancel:'取消',
  formSuccessTitle:'申请已提交',
  formSuccess:'感谢您的信任。FAE 团队将通过您留下的邮箱发送 Datasheet 或样品安排。',
  formError:'提交失败，请稍后重试。',
  apps:{automotive:'汽车电子',industrial:'工业控制',security:'安防监控',medical:'医疗设备',consumer:'消费电子'} as Record<ApplicationKey,string>
 },
 en:{
  kicker:'EMBEDDED STORAGE',
  titleA:'Embedded Storage',
  titleB:'Selection Center',
  intro:'Search real part numbers, key specifications, and application conditions across eMMC, UFS, and integrated storage — built to speed up device shortlisting and specification comparison.',
  selected:'SELECTED PART NUMBER',
  searchLabel:'PART LOOKUP',
  searchPlaceholder:'Search any brand part number',
  searchHint:'Search by part number, product name, capacity, or interface.',
  popularLabel:'POPULAR MODELS',
  popularHint:'Updates with the category on the right',
  searchGo:'Search',
  noResult:'No matching part numbers. Try another part number or keyword.',
  matchTitle:'MATCHED MODELS',
  matchUnit:'',
  clear:'Clear',
  pendingPart:'Part number pending',
  selectHint:'Select a model',
  specInterface:'INTERFACE',
  specTemp:'TEMPERATURE',
  specCapacity:'CAPACITY',
  specPackage:'PACKAGE',
  viewSpecs:'View full specifications',
  requestSample:'Request Datasheet / Sample',
  railTitle:'Filter by product category',
  railPrev:'Previous category',
  railNext:'Next category',
  countUnit:'models',
  emptyGroup:'No published models',
  chipTopView:'TOP VIEW ↗',
  chipBottomView:'BOTTOM VIEW',
  bgaArray:'BGA ARRAY',
  stageNote:'SEMICONDUCTOR · ENGINEERING SELECTION',
  brand:'IC Storage',
  brandShort:'IC STORAGE',
  tierAuto:'Automotive',
  tierIndustrial:'Industrial',
  tierGeneral:'General',
  detailEyebrow:'FULL SPECIFICATIONS',
  detailTitle:'Full product specifications',
  detailClose:'Close',
  detailOpen:'Open product page',
  detailRequest:'Request this sample',
  detailNote:'Specifications come from confirmed product records. Verify the latest official datasheet and orderable suffix before design freeze.',
  detailPending:'This record is not yet fully confirmed; use it for reference only.',
  emptyValue:'Pending',
  fields:{
   model:'Part number',name:'Product name',category:'Category',series:'Series',capacity:'Capacity',interface:'Interface',
   protocol:'Protocol',nand:'NAND type',temperature:'Operating temperature',package:'Package',dimensions:'Dimensions',voltage:'Voltage',
   bitWidth:'Bit width',dataRate:'Data rate',applications:'Applications',lifecycle:'Lifecycle'
  },
  lifecycle:{development:'Development',sampling:'Sampling',production:'Production',nrnd:'NRND',eol:'EOL'} as Record<string,string>,
  formTitle:'Request Datasheet / Engineering Sample',
  formIntro:'Our FAE team will follow up and send the datasheet or sample arrangement for the selected part number.',
  formModel:'Requested model',
  formCompany:'Company / project',
  formContact:'Contact name',
  formEmail:'Work email',
  formPhone:'Phone (optional)',
  formApp:'Application',
  formReq:'Project requirements',
  formReqPlaceholder:'Tell us the target device, interface/capacity needs, and expected volume (at least 10 characters).',
  formConsentA:'I have read and agree to the',
  formPrivacy:'Privacy Policy',
  formConsentB:', and consent to IC Storage contacting me about this selection.',
  formSubmit:'Submit request',
  formSubmitting:'Submitting...',
  formCancel:'Cancel',
  formSuccessTitle:'Request submitted',
  formSuccess:'Thank you. Our FAE team will email the datasheet or sample arrangement using the address you provided.',
  formError:'Submission failed. Please try again later.',
  apps:{automotive:'Automotive',industrial:'Industrial',security:'Security',medical:'Medical',consumer:'Consumer'} as Record<ApplicationKey,string>
 },
 vi:{
  kicker:'BỘ NHỚ NHÚNG',
  titleA:'Bộ nhớ nhúng',
  titleB:'Trung tâm tuyển chọn',
  intro:'Tra cứu mã linh kiện thực tế, thông số chính và điều kiện ứng dụng của eMMC, UFS và bộ nhớ tích hợp, giúp kỹ sư nhanh chóng lựa chọn và so sánh linh kiện.',
  selected:'MÃ LINH KIỆN ĐANG CHỌN',
  searchLabel:'TRA CỨU MÃ',
  searchPlaceholder:'Nhập mã, tra cứu mọi hãng',
  searchHint:'Tìm theo mã, tên sản phẩm, dung lượng hoặc giao tiếp.',
  popularLabel:'MÃ NỔI BẬT',
  popularHint:'Cập nhật theo danh mục bên phải',
  searchGo:'Tra cứu',
  noResult:'Không tìm thấy mã phù hợp. Vui lòng thử mã hoặc từ khóa khác.',
  matchTitle:'MÃ PHÙ HỢP',
  matchUnit:'',
  clear:'Xóa',
  pendingPart:'Chờ xác nhận mã',
  selectHint:'Chọn một mã',
  specInterface:'GIAO TIẾP',
  specTemp:'NHIỆT ĐỘ',
  specCapacity:'DUNG LƯỢNG',
  specPackage:'ĐÓNG GÓI',
  viewSpecs:'Xem thông số đầy đủ',
  requestSample:'Yêu cầu Datasheet / Mẫu',
  railTitle:'Lọc nhanh theo danh mục sản phẩm',
  railPrev:'Danh mục trước',
  railNext:'Danh mục sau',
  countUnit:'linh kiện',
  emptyGroup:'Chưa có mã đã phát hành',
  chipTopView:'MẶT TRÊN ↗',
  chipBottomView:'MẶT DƯỚI',
  bgaArray:'MẢNG BGA',
  stageNote:'SEMICONDUCTOR · ENGINEERING SELECTION',
  brand:'IC Storage',
  brandShort:'IC STORAGE',
  tierAuto:'Chuẩn ô tô',
  tierIndustrial:'Công nghiệp',
  tierGeneral:'Phổ thông',
  detailEyebrow:'THÔNG SỐ ĐẦY ĐỦ',
  detailTitle:'Thông số sản phẩm đầy đủ',
  detailClose:'Đóng',
  detailOpen:'Mở trang sản phẩm',
  detailRequest:'Yêu cầu mẫu này',
  detailNote:'Thông số lấy từ hồ sơ sản phẩm đã xác nhận. Vui lòng kiểm tra datasheet chính thức và hậu tố mã đặt hàng trước khi chốt thiết kế.',
  detailPending:'Hồ sơ này chưa được xác nhận đầy đủ, chỉ dùng để tham khảo.',
  emptyValue:'Chờ xác nhận',
  fields:{
   model:'Mã linh kiện',name:'Tên sản phẩm',category:'Danh mục',series:'Dòng sản phẩm',capacity:'Dung lượng',interface:'Giao tiếp',
   protocol:'Giao thức',nand:'Loại NAND',temperature:'Nhiệt độ hoạt động',package:'Đóng gói',dimensions:'Kích thước',voltage:'Điện áp',
   bitWidth:'Độ rộng bit',dataRate:'Tốc độ dữ liệu',applications:'Ứng dụng',lifecycle:'Vòng đời'
  },
  lifecycle:{development:'Đang phát triển',sampling:'Gửi mẫu',production:'Sản xuất hàng loạt',nrnd:'Ngừng thiết kế mới',eol:'Ngừng sản xuất'} as Record<string,string>,
  formTitle:'Yêu cầu Datasheet / Mẫu kỹ thuật',
  formIntro:'Đội ngũ FAE sẽ liên hệ và gửi datasheet hoặc sắp xếp mẫu cho mã linh kiện đã chọn.',
  formModel:'Mã yêu cầu',
  formCompany:'Công ty / dự án',
  formContact:'Người liên hệ',
  formEmail:'Email công việc',
  formPhone:'Điện thoại (không bắt buộc)',
  formApp:'Lĩnh vực ứng dụng',
  formReq:'Yêu cầu dự án',
  formReqPlaceholder:'Mô tả thiết bị mục tiêu, nhu cầu giao tiếp/dung lượng và sản lượng dự kiến (ít nhất 10 ký tự).',
  formConsentA:'Tôi đã đọc và đồng ý với',
  formPrivacy:'Chính sách quyền riêng tư',
  formConsentB:', đồng ý để IC Storage liên hệ về lần tuyển chọn này.',
  formSubmit:'Gửi yêu cầu',
  formSubmitting:'Đang gửi...',
  formCancel:'Hủy',
  formSuccessTitle:'Đã gửi yêu cầu',
  formSuccess:'Cảm ơn bạn. Đội ngũ FAE sẽ gửi datasheet hoặc thông tin mẫu tới email đã cung cấp.',
  formError:'Gửi thất bại. Vui lòng thử lại sau.',
  apps:{automotive:'Ô tô điện tử',industrial:'Điều khiển công nghiệp',security:'Giám sát an ninh',medical:'Thiết bị y tế',consumer:'Điện tử tiêu dùng'} as Record<ApplicationKey,string>
 }
} as const

const GROUPS=[
 {key:'embedded',index:'01',match:['eMMC','UFS'],labels:{zh:'嵌入式存储',en:'Embedded Storage',vi:'Bộ nhớ nhúng'},subs:{zh:'eMMC / UFS',en:'eMMC / UFS',vi:'eMMC / UFS'}},
 {key:'integrated',index:'02',match:['LPDDR','ePOP'],labels:{zh:'内存与集成封装',en:'Memory & Integrated',vi:'Bộ nhớ & Tích hợp'},subs:{zh:'LPDDR / ePOP',en:'LPDDR / ePOP',vi:'LPDDR / ePOP'}}
] as const

type GroupKey=typeof GROUPS[number]['key']

function seriesNameOf(p:Product){
 return typeof p.series==='object'&&p.series?p.series.name:''
}

function interfaceLineOf(p:Product){
 const protocol=p.protocol?.trim()||''
 const iface=p.interface?.trim()||''
 if(protocol&&iface&&!protocol.toLowerCase().includes(iface.toLowerCase())&&!iface.toLowerCase().includes(protocol.toLowerCase()))return `${protocol} · ${iface}`
 return protocol||iface
}

function inferApplication(p:Product|null):ApplicationKey{
 if(!p)return 'automotive'
 const text=`${p.name} ${seriesNameOf(p)}`.toLowerCase()
 if(text.includes('automotive'))return 'automotive'
 if(text.includes('industrial'))return 'industrial'
 return 'consumer'
}

export default function ProductMatrixCenter({
 products=[],
 isStandalonePage=false
}:{
 products?:Product[]
 isStandalonePage?:boolean
}){
 const {locale}=useI18n()
 const copy=COPY[locale]
 const router=useRouter()
 const [query,setQuery]=useState('')
 const [selectedId,setSelectedId]=useState<number|null>(null)
 const [activeGroup,setActiveGroup]=useState<GroupKey>('embedded')
 const [detailOpen,setDetailOpen]=useState(false)
 const [sampleOpen,setSampleOpen]=useState(false)
 const [done,setDone]=useState(false)
 const [busy,setBusy]=useState(false)
 const [formError,setFormError]=useState('')
 const [consent,setConsent]=useState(false)
 const [form,setForm]=useState({companyName:'',contactName:'',email:'',phone:'',application:'automotive' as ApplicationKey,requirement:''})
 const submissionIdRef=useRef('')

 const models=useMemo(()=>{
  return (products||[])
   .filter(p=>p.recordType!=='overview')
   .slice()
   .sort((a,b)=>{
    const confirmedA=a.modelNumber?0:1
    const confirmedB=b.modelNumber?0:1
    if(confirmedA!==confirmedB)return confirmedA-confirmedB
    return (a.modelNumber||a.name).localeCompare(b.modelNumber||b.name)
   })
 },[products])

 const groups=useMemo(()=>GROUPS.map(def=>({
  ...def,
  models:models.filter(p=>(def.match as readonly string[]).includes(p.category))
 })).filter(g=>g.models.length>0),[models])

 const preferred=useMemo(()=>models.find(p=>p.modelNumber==='FEMDRW064G-88A19')||models.find(p=>p.modelNumber)||models[0]||null,[models])
 const selected=useMemo(()=>models.find(p=>p.id===selectedId)||preferred,[models,selectedId,preferred])

 /* 热门型号：跟随右侧当前分类，均衡覆盖该分类下各产品类别（如 eMMC / UFS），
    已确认料号的型号排在前面（models 已按此排序）。当前选中型号若不在列表内，
    替换到最后一格，保证它与左栏参数、中间芯片始终高亮一致。 */
 const popularModels=useMemo(()=>{
  const source=groups.find(g=>g.key===activeGroup)?.models||[]
  if(source.length===0)return []
  const byCategory=new Map<string,Product[]>()
  for(const m of source){
   const list=byCategory.get(m.category)
   if(list)list.push(m);else byCategory.set(m.category,[m])
  }
  const categories=[...byCategory.keys()]
  const picked:Product[]=[]
  for(let i=0;picked.length<4&&i<source.length;i++){
   for(const cat of categories){
    const list=byCategory.get(cat)!
    if(i<list.length&&picked.length<4)picked.push(list[i])
   }
  }
  if(selected&&picked.length>0&&!picked.some(p=>p.id===selected.id))picked[picked.length-1]=selected
  return picked
 },[groups,activeGroup,selected])

 useEffect(()=>{
  if(!detailOpen&&!sampleOpen)return
  const onKey=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){setDetailOpen(false);setSampleOpen(false)}
  }
  const previous=document.body.style.overflow
  document.body.style.overflow='hidden'
  window.addEventListener('keydown',onKey)
  return ()=>{
   document.body.style.overflow=previous
   window.removeEventListener('keydown',onKey)
  }
 },[detailOpen,sampleOpen])

 const activateGroup=(group:typeof groups[number])=>{
  setActiveGroup(group.key)
  if(group.models[0])setSelectedId(group.models[0].id)
 }

 const stepGroup=(delta:number)=>{
  if(groups.length<2)return
  const index=groups.findIndex(g=>g.key===activeGroup)
  activateGroup(groups[(index+delta+groups.length)%groups.length])
 }

 const tierOf=(p:Product)=>{
  const text=p.name.toLowerCase()
  if(text.includes('automotive'))return copy.tierAuto
  if(text.includes('industrial'))return copy.tierIndustrial
  return copy.tierGeneral
 }

 const lifecycleOf=(p:Product)=>copy.lifecycle[p.lifecycle||'']||copy.emptyValue
 const applicationsOf=(p:Product)=>(p.applications||[]).map(key=>copy.apps[key]).filter(Boolean).join(' / ')

 const requirementsFor=(p:Product|null)=>{
  if(!p)return ''
  const part=p.modelNumber||p.name
  return `${copy.formModel}: ${part}${p.name&&p.modelNumber?` (${p.name})`:''}\n${copy.formApp}: ${copy.apps[inferApplication(p)]}\n${copy.formReq}: `
 }

 const openSample=()=>{
  if(!selected)return
  setSampleOpen(true)
  setDone(false)
  setFormError('')
  setConsent(false)
  setForm(prev=>({
   ...prev,
   application:inferApplication(selected),
   requirement:prev.requirement||requirementsFor(selected)
  }))
 }

 const submitSample=async (event:FormEvent)=>{
  event.preventDefault()
  if(!selected||busy)return
  setBusy(true)
  setFormError('')
  if(!submissionIdRef.current)submissionIdRef.current=crypto.randomUUID()
  try{
   const res=await fetch('/api/lead',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     companyName:form.companyName.trim(),
     contactName:form.contactName.trim(),
     email:form.email.trim(),
     phone:form.phone.trim()||undefined,
     application:form.application,
     requirement:form.requirement.trim(),
     consent:true,
     submissionId:submissionIdRef.current,
     productId:String(selected.id)
    })
   })
   const body=await res.json().catch(()=>({}))
   if(!res.ok)throw new Error(body?.error||copy.formError)
   submissionIdRef.current=''
   setDone(true)
  }catch(error){
   setFormError(error instanceof Error?error.message:copy.formError)
  }finally{
   setBusy(false)
  }
 }

 const detailRows=selected?[
  [copy.fields.model,selected.modelNumber||copy.pendingPart],
  [copy.fields.name,selected.name],
  [copy.fields.category,selected.category],
  [copy.fields.series,seriesNameOf(selected)],
  [copy.fields.capacity,selected.capacity||''],
  [copy.fields.interface,selected.interface||''],
  [copy.fields.protocol,selected.protocol||''],
  [copy.fields.nand,selected.nandFlash||''],
  [copy.fields.temperature,selected.temperature||''],
  [copy.fields.package,selected.package||''],
  [copy.fields.dimensions,selected.dimensions||''],
  [copy.fields.voltage,selected.voltage||''],
  [copy.fields.bitWidth,selected.bitWidth||''],
  [copy.fields.dataRate,selected.dataRate||''],
  [copy.fields.applications,applicationsOf(selected)],
  [copy.fields.lifecycle,lifecycleOf(selected)]
 ].filter(([,value])=>Boolean(value)) as Array<[string,string]>:[]

 const submitSearch=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  const term=query.trim()
  router.push(term?`/products/selection?q=${encodeURIComponent(term)}`:'/products/selection')
 }

 return (
  <section
   id="products"
   className={`ps-center ${isStandalonePage?'ps-standalone':''}`}
   aria-labelledby="ps-title"
  >
   <div className="ps-grid">
    <div className="ps-intro-col">
     <div className="ps-kicker">
      <b>01</b>
      <span>{copy.kicker}</span>
     </div>

     <h2 id="ps-title" className="ps-title">
      <span>{copy.titleA}</span>
      <span>{copy.titleB}</span>
     </h2>

     <p className="ps-intro">{copy.intro}</p>

     <div className="ps-search-label">{copy.searchLabel}</div>
     <form className="ps-search" role="search" onSubmit={submitSearch}>
      <div className="ps-search-box">
       <button type="submit" className="ps-search-icon" aria-label={copy.searchGo}>
        <Search size={17} aria-hidden="true" />
       </button>
       <input
        className="ps-search-input"
        name="q"
        value={query}
        onChange={event=>setQuery(event.target.value)}
        placeholder={copy.searchPlaceholder}
        aria-label={copy.searchPlaceholder}
        autoComplete="off"
        spellCheck={false}
        maxLength={120}
       />
       <button type="submit" className="ps-search-go" aria-label={copy.searchGo}>
        <span>{copy.searchGo}</span>
        <ArrowRight size={15} aria-hidden="true" />
       </button>
      </div>
      <p className="ps-search-note"><Search size={11} aria-hidden="true" />{copy.searchHint}</p>
     </form>

     {popularModels.length>0&&(
      <div className="ps-popular">
       <div className="ps-popular-head">
        <span className="ps-popular-label">{copy.popularLabel}</span>
        <span className="ps-popular-hint">{copy.popularHint}</span>
       </div>
       <div className="ps-popular-list">
        {popularModels.map(p=>{
         const active=selected?.id===p.id
         return (
          <button
           key={p.id}
           type="button"
           className={`ps-model${active?' is-active':''}`}
           onClick={()=>setSelectedId(p.id)}
           aria-pressed={active}
           title={p.name}
          >
           <span className={`ps-model-part${p.modelNumber?'':' is-pending'}`}>{p.modelNumber||copy.pendingPart}</span>
           <span className="ps-model-name">{p.name}</span>
           <span className="ps-model-meta">{[p.capacity,p.category].filter(Boolean).join(' · ')}</span>
           {active&&<CheckCircle2 className="ps-model-check" size={14} aria-hidden="true" />}
          </button>
         )
        })}
       </div>
      </div>
     )}

     <div className="ps-specs">
      <div className="ps-spec">
       <label>{copy.specInterface}</label>
       <strong>{selected?interfaceLineOf(selected)||copy.emptyValue:copy.emptyValue}</strong>
      </div>
      <div className="ps-spec">
       <label>{copy.specTemp}</label>
       <strong>{selected?.temperature||copy.emptyValue}</strong>
      </div>
      <div className="ps-spec">
       <label>{copy.specCapacity}</label>
       <strong>{selected?.capacity||copy.emptyValue}</strong>
      </div>
      <div className="ps-spec">
       <label>{copy.specPackage}</label>
       <strong>{selected?.package||copy.emptyValue}</strong>
      </div>
     </div>

     <div className="ps-actions">
      <button type="button" className="ps-btn ps-btn-primary" onClick={()=>setDetailOpen(true)} disabled={!selected}>
       <FileText size={17} />
       <span>{copy.viewSpecs}</span>
       <ArrowRight size={15} />
      </button>
      <button type="button" className="ps-btn ps-btn-ghost" onClick={openSample} disabled={!selected}>
       <Send size={15} />
       <span>{copy.requestSample}</span>
      </button>
     </div>
    </div>

    <div className="ps-stage">
     <div className="ps-orbit" aria-hidden="true" />
     <div className="ps-chips" aria-hidden="true">
      <div className="ps-chip ps-chip-front">
       <div className="ps-chip-top"><span className="ps-chip-dot" />{copy.brandShort} / {selected?.category||'eMMC'}</div>
       <div className="ps-chip-body">
        <div className="ps-chip-brand">{copy.brand}<sup>®</sup></div>
        <div className="ps-chip-tier">{selected?tierOf(selected):copy.tierGeneral}</div>
        <div className="ps-chip-proto">{selected?(selected.protocol||selected.interface||selected.category):'—'}</div>
       </div>
       <div className="ps-chip-foot"><span>{selected?.modelNumber||copy.pendingPart}</span><span>{copy.chipTopView}</span></div>
      </div>

      <div className="ps-chip ps-chip-back">
       <div className="ps-chip-top"><span>{copy.bgaArray}</span><span>{selected?.package||'BGA'}</span></div>
       <div className="ps-balls">
        {Array.from({length:64},(_,i)=>(
         <i key={i} className={(i%8===3||i%8===4)&&i>16&&i<47?'is-empty':''} />
        ))}
       </div>
       <div className="ps-chip-foot"><span>{copy.chipBottomView}</span><span>{selected?.category||'—'}</span></div>
      </div>
     </div>
     <div className="ps-stage-note">{copy.stageNote}</div>
    </div>

    <div className="ps-rail">
     <div className="ps-rail-head">
      <span>{copy.railTitle}</span>
      <span className="ps-rail-arrows">
       <button type="button" onClick={()=>stepGroup(-1)} aria-label={copy.railPrev} disabled={groups.length<2}><ArrowUp size={14} /></button>
       <button type="button" onClick={()=>stepGroup(1)} aria-label={copy.railNext} disabled={groups.length<2}><ArrowDown size={14} /></button>
      </span>
     </div>

     {groups.length?groups.map(group=>(
      <button
       key={group.key}
       type="button"
       className={`ps-series ${group.key===activeGroup?'is-active':''}`}
       onClick={()=>activateGroup(group)}
       aria-pressed={group.key===activeGroup}
      >
       <span className="ps-series-num">{group.index}</span>
       <span className="ps-series-copy">
        <strong>{group.labels[locale]}</strong>
        <small>{group.subs[locale]}</small>
       </span>
       <span className="ps-series-count">{group.models.length} <em>{copy.countUnit}</em></span>
      </button>
     )):(
      <p className="ps-rail-empty">{copy.emptyGroup}</p>
     )}
    </div>
   </div>

   {detailOpen&&selected&&(
    <div className="ps-modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setDetailOpen(false)}}>
     <div className="ps-modal ps-detail-modal" role="dialog" aria-modal="true" aria-labelledby="ps-detail-title">
      <div className="ps-modal-head">
       <div>
        <span className="ps-modal-eyebrow">{copy.detailEyebrow}</span>
        <h3 id="ps-detail-title">{copy.detailTitle}</h3>
        <p>{selected.modelNumber||copy.pendingPart} · {selected.name}</p>
       </div>
       <button type="button" className="ps-modal-close" onClick={()=>setDetailOpen(false)} aria-label={copy.detailClose}><X size={18} /></button>
      </div>

      <div className="ps-detail-stats">
       <div><label>{copy.specCapacity}</label><strong>{selected.capacity||copy.emptyValue}</strong></div>
       <div><label>{copy.specInterface}</label><strong>{interfaceLineOf(selected)||copy.emptyValue}</strong></div>
       <div><label>{copy.specTemp}</label><strong>{selected.temperature||copy.emptyValue}</strong></div>
       <div><label>{copy.specPackage}</label><strong>{selected.package||copy.emptyValue}</strong></div>
      </div>

      <div className="ps-detail-table">
       {detailRows.map(([label,value])=>(
        <div key={label}><span>{label}</span><strong>{value}</strong></div>
       ))}
      </div>

      <p className={`ps-detail-note ${selected.specificationsConfirmed?'':'is-pending'}`}>
       {selected.specificationsConfirmed?copy.detailNote:copy.detailPending}
      </p>

      <div className="ps-modal-actions">
       <Link href={`/products/${selected.slug}`} className="ps-btn ps-btn-ghost">
        <ArrowRight size={15} />
        <span>{copy.detailOpen}</span>
       </Link>
       <button type="button" className="ps-btn ps-btn-primary" onClick={()=>{setDetailOpen(false);openSample()}}>
        <Send size={15} />
        <span>{copy.detailRequest}</span>
       </button>
      </div>
     </div>
    </div>
   )}

   {sampleOpen&&selected&&(
    <div className="ps-modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setSampleOpen(false)}}>
     <div className="ps-modal ps-sample-modal" role="dialog" aria-modal="true" aria-labelledby="ps-sample-title">
      <div className="ps-modal-head">
       <div>
        <span className="ps-modal-eyebrow">DATASHEET / SAMPLE</span>
        <h3 id="ps-sample-title">{copy.formTitle}</h3>
        <p>{copy.formIntro}</p>
       </div>
       <button type="button" className="ps-modal-close" onClick={()=>setSampleOpen(false)} aria-label={copy.detailClose}><X size={18} /></button>
      </div>

      {done?(
       <div className="ps-form-success">
        <CheckCircle2 size={34} />
        <h4>{copy.formSuccessTitle}</h4>
        <p>{copy.formSuccess}</p>
        <button type="button" className="ps-btn ps-btn-primary" onClick={()=>{setSampleOpen(false);setDone(false);setForm(prev=>({...prev,requirement:''}))}}>
         {copy.detailClose}
        </button>
       </div>
      ):(
       <form className="ps-form" onSubmit={submitSample}>
        <div className="ps-form-model">
         <span>{copy.formModel}</span>
         <strong>{selected.modelNumber||selected.name}</strong>
         <small>{selected.name}</small>
        </div>
        <div className="ps-form-grid">
         <label>
          <span>{copy.formCompany} *</span>
          <input required type="text" minLength={2} maxLength={120} value={form.companyName} onChange={event=>setForm({...form,companyName:event.target.value})} />
         </label>
         <label>
          <span>{copy.formContact} *</span>
          <input required type="text" maxLength={80} value={form.contactName} onChange={event=>setForm({...form,contactName:event.target.value})} />
         </label>
         <label>
          <span>{copy.formEmail} *</span>
          <input required type="email" maxLength={180} value={form.email} onChange={event=>setForm({...form,email:event.target.value})} />
         </label>
         <label>
          <span>{copy.formPhone}</span>
          <input type="tel" maxLength={40} value={form.phone} onChange={event=>setForm({...form,phone:event.target.value})} />
         </label>
         <label className="ps-form-full">
          <span>{copy.formApp} *</span>
          <select required value={form.application} onChange={event=>setForm({...form,application:event.target.value as ApplicationKey})}>
           {(Object.keys(copy.apps) as ApplicationKey[]).map(key=>(
            <option key={key} value={key}>{copy.apps[key]}</option>
           ))}
          </select>
         </label>
         <label className="ps-form-full">
          <span>{copy.formReq} *</span>
          <textarea required minLength={10} maxLength={5000} rows={3} placeholder={copy.formReqPlaceholder} value={form.requirement} onChange={event=>setForm({...form,requirement:event.target.value})} />
         </label>
        </div>

        <label className="ps-consent">
         <input type="checkbox" required checked={consent} onChange={event=>setConsent(event.target.checked)} />
         <span>{copy.formConsentA} <Link href="/privacy" target="_blank" rel="noreferrer">{copy.formPrivacy}</Link>{copy.formConsentB}</span>
        </label>

        {formError&&<p className="ps-form-error" role="alert">{formError}</p>}

        <div className="ps-modal-actions">
         <button type="button" className="ps-btn ps-btn-ghost" onClick={()=>setSampleOpen(false)}>{copy.formCancel}</button>
         <button type="submit" className="ps-btn ps-btn-primary" disabled={busy||!consent}>
          {busy?<Loader2 size={16} className="ps-spin" />:<Send size={15} />}
          <span>{busy?copy.formSubmitting:copy.formSubmit}</span>
         </button>
        </div>
       </form>
      )}
     </div>
    </div>
   )}
  </section>
 )
}
