'use client'

import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react'
import Link from 'next/link'
import {
 AlertTriangle,
 ArrowRight,
 ArrowUpRight,
 BadgeCheck,
 CheckCircle2,
 ChevronDown,
 ClipboardCopy,
 ExternalLink,
 FileQuestion,
 FileText,
 LifeBuoy,
 Loader2,
 LayoutPanelLeft,
 Search,
 SearchX,
 Send,
 ShieldCheck,
 Table2,
 Upload,
 X,
} from 'lucide-react'
import type {Product} from '@/payload-types'
import type {CatalogDoc, SelectionCenterProps} from '@/templates/contracts'
import {crossBrandRow, compareWithQuery, foreseeRow, matchSelection} from '@/lib/part-selection'
import {storageCategories} from '@/lib/product-catalog'
import {useModalDialog} from '@/lib/use-modal-dialog'
import {useI18n} from './i18n'
import './selection-center.css'

type ApplicationKey='automotive'|'industrial'|'security'|'medical'|'consumer'
type FormKind='model-query'|'datasheet-upload'|'datasheet'|'sample'|'fae'
type SelectionRow=ReturnType<typeof foreseeRow>

const FORM_KINDS:FormKind[]=['model-query','datasheet-upload','datasheet','sample','fae']

const ZH={
 crumbProducts:'产品中心',
 crumbSelf:'选型中心',
 kicker:'ENGINEERING SELECTION',
 title:'嵌入式存储选型中心',
 intro:'输入任意品牌型号，先查已核验参数；查不到就留下型号与需求，由 FAE 补齐资料。',
 searchPlaceholder:'输入料号，例如 FEMDRW064G-88A19',
 searchButton:'查询型号',
 searchLabel:'型号查询',
 clear:'清空',
 resultTitle:'产品型号与参数查询',
 nearTitle:'同品牌相近型号 · 仅供参考',
 loadMore:'再显示 20 个型号',
 tableScrollHint:'左右滑动查看完整参数',
 thPart:'产品型号 / 品牌',
 thType:'类型',
 thCapacity:'容量',
 thInterface:'接口 / 速率',
 thTemp:'工作温度',
 thPackage:'封装',
 thApplication:'应用方向',
 thAction:'详情',
 view:'查看参数',
 filters:{
  label:'筛选条件',
  category:'全部产品类型',capacity:'全部容量',temperature:'全部温度',source:'全部来源',
  foresee:'FORESEE 自有',cross:'跨品牌收录',reset:'重置筛选',
  viewTable:'平铺表格视图',viewSplit:'型号 / 参数视图',
  hint:'跨品牌资料库仅展示「已核验 + 已发布」记录；自有型号会标注参数确认状态。',
 },
 split:{
  parts:'规格型号',params:'具体参数',
  pickHint:'点击左侧型号可定位到右侧对应参数卡片。',
  noSpec:'参数待确认',
 },
 status:{
  exact:'精确匹配',similar:'参考候选',cross:'跨品牌已核验',pending:'参数待确认',ref:'仅供参考',
  confirmed:'参数已确认',partPending:'料号待确认',sourceForesee:'自有型号',sourceCross:'跨品牌',
 },
 banner:{
  exactTitle:'已找到完全匹配的型号',
  exactDesc:'参数来自产品库确认记录。定型前请核对最新官方 Datasheet、订购料号后缀、寿命与供货状态。',
  similarTitle:'没有完全匹配，但有相近型号',
  similarDesc:'以下候选仅供参考：参数与您输入的型号不完全一致，不代表可以直接替换、兼容或参数相同。',
  crossExactTitle:'跨品牌资料库已收录该型号',
  crossExactDesc:'该记录经过人工核验。请以原厂 Datasheet 与订购料号后缀为准，系统不会自动推断替代关系。',
  crossMissingTitle:'暂未收录该品牌型号',
  crossMissingDesc:'已按料号结构识别品牌并提取关键词。请提交型号查询或上传原厂 Datasheet，由 FAE 核对后补充资料。',
  noneTitle:'没有查询到该型号',
  noneDesc:'数据库中暂无匹配记录。您仍然可以提交型号查询、上传 Datasheet PDF 或申请 FAE 技术支持。',
  brandTitle:'正在浏览 {brand} 已收录型号',
  brandDesc:'仅展示该品牌已核验并发布的记录；未收录型号可通过下方入口补充。',
  idleTitle:'先查型号，再核对参数',
  idleDesc:'数据库只展示已确认参数。未收录的型号不会通过相似度自动补全。',
  detectedBrand:'识别品牌',
  detectedPart:'输入型号',
  parsed:'已提取关键词',
  noParsed:'未提取到容量或接口信息',
  unknownBrand:'未识别品牌',
 },
 actions:{
  requestSample:'申请样品 / 询价',requestDatasheet:'申请 Datasheet',submitQuery:'提交型号查询',
  uploadDatasheet:'上传 Datasheet',askFae:'申请 FAE 支持',openProduct:'产品详情页',
  copy:'复制型号',copied:'型号已复制',openOfficial:'官方 Datasheet',openSource:'参数来源',
  viewDocs:'查看公开规格书',help:'没有找到？提交型号',
 },
 detail:{
  eyebrow:'SPECIFICATION FILE',
  title:'参数概览',
  keyTitle:'关键电气与性能参数',
  keyEyebrow:'KEY SPECIFICATIONS',
  notesTitle:'核验说明',
  verifiedAt:'核验时间',
  noNotes:'暂无补充核验说明，请以原厂 Datasheet 为准。',
  capabilityNote:'参数用于选型初筛；定型前请核对最新官方 Datasheet、订购后缀与系统实测结果。',
  diffTitle:'与输入型号对照',
  diffNote:'差异仅用于提示，不代表不能使用，也不构成兼容或替代结论。',
  diffNoSpec:'输入只有料号，没有提供容量、接口或温度。请直接核对候选型号的参数；系统不会根据型号相似度推断参数或兼容性。',
  same:'一致',different:'不同',unknown:'未提供',
  target:'输入',candidate:'候选',
  fieldCapacity:'容量',fieldInterface:'接口',fieldTemperature:'温度',fieldPackage:'封装',
 },
 params:{
  category:'产品类型',capacity:'容量',interface:'接口',protocol:'协议',nand:'NAND / 介质',
  temperature:'工作温度',package:'封装',voltage:'工作电压',dimensions:'尺寸',dataRate:'数据速率 / 频率',applications:'适用领域',
 },
 fallback:{
  title:'没有找到？仍然可以继续。',
  desc:'以下入口会直接进入 FAE 处理流程；上传的 Datasheet 保存在私有目录，仅授权人员可查看。',
  queryTitle:'提交型号查询',
  queryDesc:'留下目标型号、品牌与应用，FAE 核对原厂资料后回复。',
  uploadTitle:'上传 Datasheet PDF',
  uploadDesc:'补充原厂规格书，帮助资料库完成型号识别与核验。',
  faeTitle:'申请 FAE 技术支持',
  faeDesc:'描述选型、替代或验证问题，由工程师跟进。',
 },
 benefits:[
  {title:'可靠性优先',desc:'只展示已核验参数'},
  {title:'不推断兼容',desc:'相似型号明确标注参考'},
  {title:'跨品牌检索',desc:'FORESEE 与主流原厂资料'},
  {title:'资料可补充',desc:'直接上传原厂 Datasheet'},
  {title:'FAE 全程支持',desc:'型号识别与替代评估'},
 ],
 form:{
  'model-query':{title:'提交型号查询',desc:'请留下目标型号、品牌与应用；FAE 会核对原厂资料后回复，不会凭相似型号直接给出参数。'},
  'datasheet-upload':{title:'上传 Datasheet / 补充规格书',desc:'上传原厂 PDF 后进入资料补充流程。文件保存在私有目录，仅授权人员可访问。'},
  datasheet:{title:'申请 Datasheet',desc:'FAE 核对型号后，会通过您留下的邮箱发送可用资料或说明获取方式。'},
  sample:{title:'申请样品 / 询价',desc:'请补充应用、预计用量与时间，FAE 会给出样品或供货方案。'},
  fae:{title:'申请 FAE 技术支持',desc:'描述选型、替代或验证中的具体问题，工程师会通过您留下的联系方式跟进。'},
  defaultRequirement:'目标型号：{model}（{brand}）。\n项目需求：',
  model:'型号 / 料号',modelPlaceholder:'例如 FEMDRW064G-88A19',
  brand:'品牌',brandPlaceholder:'例如 FORESEE / Samsung',
  company:'公司名称 / 研发项目',contact:'联系人',email:'工作邮箱',phone:'联系电话（选填）',
  application:'应用领域',requirement:'项目需求 / 问题描述',
  requirementPlaceholder:'请描述目标设备、接口/容量、工作环境与预计用量（至少 10 个字）。',
  file:'Datasheet PDF',fileHint:'仅接受 PDF，最大 20 MB；文件不会公开。',
  chooseFile:'选择 PDF 文件',fileSelected:'已选择：{name} · {size} MB',fileRequired:'请选择要上传的 PDF 文件。',
  fileTooLarge:'PDF 不能超过 20 MB。',reqTooShort:'请至少填写 10 个字的项目需求。',
  consentA:'我已阅读并同意',privacy:'隐私政策',consentB:'，同意 Fundamental 就本次选型与我联系。',
  submit:'提交请求',submitting:'正在提交...',cancel:'取消',
  successTitle:'请求已提交',successDesc:'资料已进入 FAE 处理队列，我们会通过您留下的邮箱或电话联系。',
  error:'提交失败，请稍后重试。',modelPending:'型号待确认',
 },
 apps:{automotive:'汽车电子',industrial:'工业控制',security:'安防监控',medical:'医疗设备',consumer:'消费电子'} as Record<ApplicationKey,string>,
 brands:{FORESEE:'FORESEE',Samsung:'三星 / Samsung',Kioxia:'铠侠 / Kioxia',Micron:'美光 / Micron','SK hynix':'海力士 / SK hynix','SanDisk / WD':'闪迪 / WD',YMTC:'长江存储 / YMTC',Winbond:'华邦 / Winbond',Macronix:'旺宏 / Macronix',Other:'其他品牌'} as Record<string,string>,
}
type Copy=typeof ZH

const EN:Copy={
 crumbProducts:'Products',
 crumbSelf:'Selection Center',
 kicker:'ENGINEERING SELECTION',
 title:'Embedded Storage Selection Center',
 intro:'Search any brand and part number for verified specifications. If it is not in the database, submit the part and let an FAE complete the record.',
 searchPlaceholder:'Enter a part number, e.g. FEMDRW064G-88A19',
 searchButton:'Search',
 searchLabel:'Part number search',
 clear:'Clear',
 resultTitle:'Part Numbers & Specifications',
 nearTitle:'Nearby models from the same brand · reference only',
 loadMore:'Show 20 more models',
 tableScrollHint:'Swipe sideways to see all specifications',
 thPart:'Part number / brand',
 thType:'Type',
 thCapacity:'Capacity',
 thInterface:'Interface / rate',
 thTemp:'Operating temp.',
 thPackage:'Package',
 thApplication:'Applications',
 thAction:'Details',
 view:'View specs',
 filters:{
  label:'Filters',
  category:'All product types',capacity:'All capacities',temperature:'All temperatures',source:'All sources',
  foresee:'FORESEE only',cross:'Cross-brand',reset:'Reset filters',
  viewTable:'Flat table view',viewSplit:'Part / spec view',
  hint:'The cross-brand library exposes verified and published records only; FORESEE rows show their confirmation state.',
 },
 split:{
  parts:'Part numbers',params:'Specifications',
  pickHint:'Pick a part number on the left to jump to its specification card.',
  noSpec:'Specs pending',
 },
 status:{
  exact:'Exact match',similar:'Reference candidate',cross:'Cross-brand verified',pending:'Specs pending',ref:'Reference only',
  confirmed:'Specs confirmed',partPending:'Part number pending',sourceForesee:'FORESEE',sourceCross:'Cross-brand',
 },
 banner:{
  exactTitle:'An exact part-number match was found',
  exactDesc:'Specifications come from a confirmed product record. Verify the latest official datasheet, orderable suffix, endurance and supply status before design freeze.',
  similarTitle:'No exact match, but similar part numbers exist',
  similarDesc:'The candidates below are reference only. Their parameters differ from the part you entered and do not imply replacement, compatibility or identical specifications.',
  crossExactTitle:'This part is in the cross-brand library',
  crossExactDesc:'The record was manually verified. Always confirm against the original datasheet and orderable suffix; the system does not infer substitutes.',
  crossMissingTitle:'This brand and part number are not recorded yet',
  crossMissingDesc:'The brand was inferred from the part-number structure and keywords were extracted. Submit the part or upload the original datasheet so an FAE can verify and enrich the library.',
  noneTitle:'No matching part number was found',
  noneDesc:'The database has no matching record. You can still submit a part query, upload a datasheet PDF or request FAE support.',
  brandTitle:'Browsing verified {brand} records',
  brandDesc:'Only verified and published records from this brand are shown. Use the entry points below to add missing models.',
  idleTitle:'Search first, then verify the specifications',
  idleDesc:'Only confirmed data is published. Missing models are never filled in by similarity.',
  detectedBrand:'Detected brand',
  detectedPart:'Entered part',
  parsed:'Extracted keywords',
  noParsed:'No capacity or interface keyword extracted',
  unknownBrand:'Brand not detected',
 },
 actions:{
  requestSample:'Request sample / quote',requestDatasheet:'Request datasheet',submitQuery:'Submit part query',
  uploadDatasheet:'Upload datasheet',askFae:'Request FAE support',openProduct:'Product page',
  copy:'Copy part number',copied:'Part number copied',openOfficial:'Official datasheet',openSource:'Specification source',
  viewDocs:'View public datasheet',help:'Not found? Submit the part',
 },
 detail:{
  eyebrow:'SPECIFICATION FILE',
  title:'Specification overview',
  keyTitle:'Key electrical & performance parameters',
  keyEyebrow:'KEY SPECIFICATIONS',
  notesTitle:'Verification notes',
  verifiedAt:'Verified at',
  noNotes:'No additional verification note. Refer to the original datasheet.',
  capabilityNote:'Specifications support shortlisting only. Confirm the latest official datasheet, orderable suffix and system validation before design freeze.',
  diffTitle:'Compared with your input',
  diffNote:'Differences are informational only; they do not prove incompatibility or compatibility.',
  diffNoSpec:'The input contains only a part number, with no capacity, interface or temperature. Check the candidate specifications directly; the system never infers specifications or compatibility from a similar part number.',
  same:'Same',different:'Different',unknown:'Not provided',
  target:'Input',candidate:'Candidate',
  fieldCapacity:'Capacity',fieldInterface:'Interface',fieldTemperature:'Temperature',fieldPackage:'Package',
 },
 params:{
  category:'Product type',capacity:'Capacity',interface:'Interface',protocol:'Protocol',nand:'NAND / media',
  temperature:'Operating temperature',package:'Package',voltage:'Voltage',dimensions:'Dimensions',dataRate:'Data rate / frequency',applications:'Applications',
 },
 fallback:{
  title:'Not found? You can still continue.',
  desc:'These entry points go straight to the FAE workflow. Uploaded datasheets are stored privately and visible to authorized staff only.',
  queryTitle:'Submit a part query',
  queryDesc:'Leave the target part, brand and application; an FAE will verify the original documentation.',
  uploadTitle:'Upload a datasheet PDF',
  uploadDesc:'Add the original datasheet to help identify and verify the part.',
  faeTitle:'Request FAE support',
  faeDesc:'Describe a selection, replacement or validation issue for an engineer to follow up.',
 },
 benefits:[
  {title:'Reliability first',desc:'Verified specifications only'},
  {title:'No inferred compatibility',desc:'Similar models marked reference only'},
  {title:'Multi-brand lookup',desc:'FORESEE and major manufacturers'},
  {title:'Records can be enriched',desc:'Upload the original datasheet'},
  {title:'FAE support',desc:'Identification and alternative assessment'},
 ],
 form:{
  'model-query':{title:'Submit a part query',desc:'Leave the target part, brand and application. An FAE verifies the original documentation; specifications are never inferred from similar models.'},
  'datasheet-upload':{title:'Upload datasheet / enrich the record',desc:'The original PDF enters the enrichment workflow. Files are stored privately and visible to authorized staff only.'},
  datasheet:{title:'Request a datasheet',desc:'After verifying the part, an FAE will email the available documents or explain how to obtain them.'},
  sample:{title:'Request a sample / quote',desc:'Add your application, expected volume and schedule so an FAE can propose samples or supply.'},
  fae:{title:'Request FAE support',desc:'Describe the specific selection, replacement or validation question and an engineer will follow up.'},
  defaultRequirement:'Target part: {model} ({brand}).\nProject requirements: ',
  model:'Part number',modelPlaceholder:'e.g. FEMDRW064G-88A19',
  brand:'Brand',brandPlaceholder:'e.g. FORESEE / Samsung',
  company:'Company / R&D project',contact:'Contact name',email:'Work email',phone:'Phone (optional)',
  application:'Application',requirement:'Project requirements / question',
  requirementPlaceholder:'Describe the target device, interface/capacity, environment and expected volume (at least 10 characters).',
  file:'Datasheet PDF',fileHint:'PDF only, up to 20 MB. The file is not public.',
  chooseFile:'Choose PDF file',fileSelected:'Selected: {name} · {size} MB',fileRequired:'Please choose a PDF file to upload.',
  fileTooLarge:'PDF must not exceed 20 MB.',reqTooShort:'Please describe your project in at least 10 characters.',
  consentA:'I have read and agree to the',privacy:'Privacy Policy',consentB:', and consent to Fundamental contacting me about this selection.',
  submit:'Submit request',submitting:'Submitting...',cancel:'Cancel',
  successTitle:'Request submitted',successDesc:'Your request is in the FAE queue. We will contact you using the email or phone you provided.',
  error:'Submission failed. Please try again later.',modelPending:'Part number to be confirmed',
 },
 apps:{automotive:'Automotive',industrial:'Industrial control',security:'Security & surveillance',medical:'Medical devices',consumer:'Consumer electronics'} as Record<ApplicationKey,string>,
 brands:{FORESEE:'FORESEE',Samsung:'Samsung',Kioxia:'Kioxia',Micron:'Micron','SK hynix':'SK hynix','SanDisk / WD':'SanDisk / WD',YMTC:'YMTC',Winbond:'Winbond',Macronix:'Macronix',Other:'Other'} as Record<string,string>,
}

const VI:Copy={
 crumbProducts:'Sản phẩm',
 crumbSelf:'Trung tâm tuyển chọn',
 kicker:'ENGINEERING SELECTION',
 title:'Trung tâm tuyển chọn bộ nhớ nhúng',
 intro:'Nhập mã của bất kỳ hãng nào để tra cứu thông số đã xác minh. Nếu chưa có dữ liệu, hãy gửi mã để FAE bổ sung hồ sơ.',
 searchPlaceholder:'Nhập mã linh kiện, ví dụ FEMDRW064G-88A19',
 searchButton:'Tra cứu',
 searchLabel:'Tra cứu mã linh kiện',
 clear:'Xóa',
 resultTitle:'Tra cứu mã và thông số',
 nearTitle:'Mã gần giống cùng hãng · chỉ để tham khảo',
 loadMore:'Hiện thêm 20 mã',
 tableScrollHint:'Vuốt ngang để xem đầy đủ thông số',
 thPart:'Mã linh kiện / hãng',
 thType:'Loại',
 thCapacity:'Dung lượng',
 thInterface:'Giao tiếp / tốc độ',
 thTemp:'Nhiệt độ hoạt động',
 thPackage:'Đóng gói',
 thApplication:'Ứng dụng',
 thAction:'Chi tiết',
 view:'Xem thông số',
 filters:{
  label:'Bộ lọc',
  category:'Tất cả loại sản phẩm',capacity:'Tất cả dung lượng',temperature:'Tất cả nhiệt độ',source:'Tất cả nguồn',
  foresee:'Chỉ FORESEE',cross:'Đa hãng',reset:'Đặt lại bộ lọc',
  viewTable:'Dạng bảng phẳng',viewSplit:'Dạng mã / thông số',
  hint:'Thư viện đa hãng chỉ hiển thị bản ghi đã xác minh và xuất bản; dòng FORESEE có trạng thái xác nhận riêng.',
 },
 split:{
  parts:'Mã sản phẩm',params:'Thông số chi tiết',
  pickHint:'Chọn mã ở cột trái để nhảy tới thẻ thông số tương ứng.',
  noSpec:'Chờ xác nhận thông số',
 },
 status:{
  exact:'Khớp chính xác',similar:'Mã tham khảo',cross:'Đa hãng đã xác minh',pending:'Chờ xác nhận thông số',ref:'Chỉ tham khảo',
  confirmed:'Đã xác nhận thông số',partPending:'Chờ xác nhận mã',sourceForesee:'FORESEE',sourceCross:'Đa hãng',
 },
 banner:{
  exactTitle:'Đã tìm thấy mã khớp chính xác',
  exactDesc:'Thông số lấy từ hồ sơ sản phẩm đã xác nhận. Trước khi chốt thiết kế, hãy đối chiếu Datasheet chính thức, hậu tố đặt hàng, độ bền và tình trạng cung ứng.',
  similarTitle:'Không có mã khớp chính xác, nhưng có mã tương tự',
  similarDesc:'Các mã dưới đây chỉ để tham khảo. Thông số không hoàn toàn giống mã bạn nhập và không đại diện cho khả năng thay thế hoặc tương thích.',
  crossExactTitle:'Mã này đã có trong thư viện đa hãng',
  crossExactDesc:'Bản ghi đã được xác minh thủ công. Luôn đối chiếu Datasheet gốc và hậu tố đặt hàng; hệ thống không tự suy đoán mã thay thế.',
  crossMissingTitle:'Chưa lưu mã của hãng này',
  crossMissingDesc:'Hệ thống đã nhận diện hãng theo cấu trúc mã và trích xuất từ khóa. Hãy gửi mã hoặc tải Datasheet gốc để FAE xác minh và bổ sung.',
  noneTitle:'Không tìm thấy mã này',
  noneDesc:'Cơ sở dữ liệu chưa có bản ghi phù hợp. Bạn vẫn có thể gửi mã, tải Datasheet PDF hoặc yêu cầu FAE.',
  brandTitle:'Đang xem các mã đã xác minh của {brand}',
  brandDesc:'Chỉ hiển thị bản ghi đã xác minh và xuất bản của hãng này. Dùng các lối vào bên dưới để bổ sung mã còn thiếu.',
  idleTitle:'Tra mã trước, rồi đối chiếu thông số',
  idleDesc:'Chỉ dữ liệu đã xác nhận mới được công bố. Mã chưa có không được tự động điền bằng suy đoán tương tự.',
  detectedBrand:'Hãng nhận diện',
  detectedPart:'Mã đã nhập',
  parsed:'Từ khóa đã trích xuất',
  noParsed:'Chưa trích xuất dung lượng hoặc giao tiếp',
  unknownBrand:'Chưa nhận diện hãng',
 },
 actions:{
  requestSample:'Yêu cầu mẫu / báo giá',requestDatasheet:'Yêu cầu Datasheet',submitQuery:'Gửi mã cần tra cứu',
  uploadDatasheet:'Tải Datasheet',askFae:'Yêu cầu FAE',openProduct:'Trang sản phẩm',
  copy:'Sao chép mã',copied:'Đã sao chép mã',openOfficial:'Datasheet chính thức',openSource:'Nguồn thông số',
  viewDocs:'Xem Datasheet công khai',help:'Không thấy mã? Hãy gửi yêu cầu',
 },
 detail:{
  eyebrow:'SPECIFICATION FILE',
  title:'Tổng quan thông số',
  keyTitle:'Thông số điện & hiệu năng chính',
  keyEyebrow:'KEY SPECIFICATIONS',
  notesTitle:'Ghi chú xác minh',
  verifiedAt:'Xác minh lúc',
  noNotes:'Không có ghi chú bổ sung. Vui lòng tham chiếu Datasheet gốc.',
  capabilityNote:'Thông số chỉ dùng để lựa chọn sơ bộ. Hãy xác nhận Datasheet mới nhất, hậu tố đặt hàng và kết quả thử nghiệm hệ thống trước khi chốt thiết kế.',
  diffTitle:'Đối chiếu với mã bạn nhập',
  diffNote:'Khác biệt chỉ mang tính thông tin; không chứng minh tương thích hoặc không tương thích.',
  diffNoSpec:'Bạn chỉ nhập mã, chưa có dung lượng, giao tiếp hoặc nhiệt độ. Hãy đối chiếu trực tiếp thông số của mã ứng viên; hệ thống không suy đoán thông số hay khả năng tương thích từ mã tương tự.',
  same:'Giống',different:'Khác',unknown:'Chưa có',
  target:'Đầu vào',candidate:'Mã trong dữ liệu',
  fieldCapacity:'Dung lượng',fieldInterface:'Giao tiếp',fieldTemperature:'Nhiệt độ',fieldPackage:'Đóng gói',
 },
 params:{
  category:'Loại sản phẩm',capacity:'Dung lượng',interface:'Giao tiếp',protocol:'Giao thức',nand:'NAND / vật liệu',
  temperature:'Nhiệt độ hoạt động',package:'Đóng gói',voltage:'Điện áp',dimensions:'Kích thước',dataRate:'Tốc độ dữ liệu / tần số',applications:'Ứng dụng',
 },
 fallback:{
  title:'Không tìm thấy? Bạn vẫn có thể tiếp tục.',
  desc:'Các lối vào dưới đây đi thẳng vào quy trình FAE. Datasheet tải lên được lưu riêng tư và chỉ nhân sự được cấp quyền xem.',
  queryTitle:'Gửi mã cần tra cứu',
  queryDesc:'Để lại mã, hãng và ứng dụng; FAE sẽ đối chiếu tài liệu gốc.',
  uploadTitle:'Tải Datasheet PDF',
  uploadDesc:'Bổ sung Datasheet gốc để hỗ trợ nhận diện và xác minh mã.',
  faeTitle:'Yêu cầu hỗ trợ FAE',
  faeDesc:'Mô tả vấn đề chọn mã, thay thế hoặc xác minh để kỹ sư theo dõi.',
 },
 benefits:[
  {title:'Ưu tiên độ tin cậy',desc:'Chỉ thông số đã xác minh'},
  {title:'Không suy đoán tương thích',desc:'Mã tương tự được gắn nhãn tham khảo'},
  {title:'Tra cứu đa hãng',desc:'FORESEE và các hãng lớn'},
  {title:'Có thể bổ sung hồ sơ',desc:'Tải Datasheet gốc trực tiếp'},
  {title:'FAE đồng hành',desc:'Nhận diện mã và đánh giá thay thế'},
 ],
 form:{
  'model-query':{title:'Gửi mã cần tra cứu',desc:'Để lại mã, hãng và ứng dụng. FAE sẽ đối chiếu tài liệu gốc; không suy đoán thông số từ mã tương tự.'},
  'datasheet-upload':{title:'Tải Datasheet / bổ sung hồ sơ',desc:'PDF gốc sẽ vào quy trình bổ sung hồ sơ. Tệp được lưu riêng tư và chỉ nhân sự được cấp quyền xem.'},
  datasheet:{title:'Yêu cầu Datasheet',desc:'Sau khi xác minh mã, FAE sẽ gửi tài liệu khả dụng hoặc hướng dẫn cách nhận.'},
  sample:{title:'Yêu cầu mẫu / báo giá',desc:'Bổ sung ứng dụng, sản lượng và tiến độ để FAE đề xuất mẫu hoặc phương án cung ứng.'},
  fae:{title:'Yêu cầu hỗ trợ FAE',desc:'Mô tả câu hỏi cụ thể về chọn mã, thay thế hoặc xác minh để kỹ sư liên hệ.'},
  defaultRequirement:'Mã mục tiêu: {model} ({brand}).\nYêu cầu dự án: ',
  model:'Mã linh kiện',modelPlaceholder:'Ví dụ FEMDRW064G-88A19',
  brand:'Hãng',brandPlaceholder:'Ví dụ FORESEE / Samsung',
  company:'Công ty / dự án R&D',contact:'Người liên hệ',email:'Email công việc',phone:'Điện thoại (không bắt buộc)',
  application:'Lĩnh vực ứng dụng',requirement:'Yêu cầu dự án / câu hỏi',
  requirementPlaceholder:'Mô tả thiết bị, giao tiếp/dung lượng, môi trường và sản lượng dự kiến (ít nhất 10 ký tự).',
  file:'Datasheet PDF',fileHint:'Chỉ nhận PDF, tối đa 20 MB. Tệp không hiển thị công khai.',
  chooseFile:'Chọn tệp PDF',fileSelected:'Đã chọn: {name} · {size} MB',fileRequired:'Vui lòng chọn tệp PDF để tải lên.',
  fileTooLarge:'PDF không được vượt quá 20 MB.',reqTooShort:'Vui lòng mô tả dự án ít nhất 10 ký tự.',
  consentA:'Tôi đã đọc và đồng ý với',privacy:'Chính sách quyền riêng tư',consentB:', đồng ý để Fundamental liên hệ về yêu cầu này.',
  submit:'Gửi yêu cầu',submitting:'Đang gửi...',cancel:'Hủy',
  successTitle:'Đã gửi yêu cầu',successDesc:'Yêu cầu đã vào hàng đợi FAE. Chúng tôi sẽ liên hệ qua email hoặc điện thoại bạn cung cấp.',
  error:'Gửi thất bại. Vui lòng thử lại sau.',modelPending:'Mã sẽ được xác nhận',
 },
 apps:{automotive:'Ô tô điện tử',industrial:'Điều khiển công nghiệp',security:'An ninh giám sát',medical:'Thiết bị y tế',consumer:'Điện tử tiêu dùng'} as Record<ApplicationKey,string>,
 brands:{FORESEE:'FORESEE',Samsung:'Samsung',Kioxia:'Kioxia',Micron:'Micron','SK hynix':'SK hynix','SanDisk / WD':'SanDisk / WD',YMTC:'YMTC',Winbond:'Winbond',Macronix:'Macronix',Other:'Hãng khác'} as Record<string,string>,
}

const COPY:Record<'zh'|'en'|'vi',Copy>={zh:ZH,en:EN,vi:VI}

const fill=(template:string,vars:Record<string,string|number>)=>template.replace(/\{(\w+)\}/g,(_,key:string)=>String(vars[key]??''))

function seriesNameOf(product:Product){
 return typeof product.series==='object'&&product.series?product.series.name:''
}

export default function SelectionCenter({products=[],crossBrandParts=[],documents=[],query}:SelectionCenterProps){
 const {locale}=useI18n()
 const copy=COPY[locale]
 const [input,setInput]=useState(query.q||'')
 const [applied,setApplied]=useState(query.q||'')
 const [category,setCategory]=useState('')
 const [capacity,setCapacity]=useState('')
 const [temperature,setTemperature]=useState('')
 const [source,setSource]=useState('')
 const [selectedKey,setSelectedKey]=useState<string|null>(null)
 const [limit,setLimit]=useState(20)
 const [view,setView]=useState<'table'|'split'>('table')
 const cardRefs=useRef<Record<string,HTMLElement|null>>({})
 const [toast,setToast]=useState('')
 const [formKind,setFormKind]=useState<FormKind|null>(null)
 const [busy,setBusy]=useState(false)
 const [done,setDone]=useState(false)
 const [formError,setFormError]=useState('')
 const [consent,setConsent]=useState(false)
 const [file,setFile]=useState<File|null>(null)
 const [form,setForm]=useState({brand:'',modelNumber:'',companyName:'',contactName:'',email:'',phone:'',application:'automotive' as ApplicationKey,requirement:''})
 const submissionRef=useRef('')

 const applicationLabels=(apps?:string[]|null)=>(apps||[]).map(key=>copy.apps[key as ApplicationKey]).filter(Boolean).join(' ')
 const brandLabel=(brand:string)=>(copy.brands as Record<string,string>)[brand]||brand||copy.banner.unknownBrand

 const rows=useMemo(()=>{
  const own=products
   .filter(product=>product.recordType!=='overview')
   .slice()
   .sort((a,b)=>Number(!a.modelNumber)-Number(!b.modelNumber))
   .map(product=>foreseeRow(product,applicationLabels(product.applications),seriesNameOf(product)))
  const cross=crossBrandParts.map(part=>crossBrandRow(part,applicationLabels(part.applications)))
  return [...own,...cross]
 },[products,crossBrandParts,locale])

 const match=useMemo(()=>matchSelection(applied,rows),[applied,rows])

 const stateRows=useMemo(()=>{
  switch(match.state){
   case 'exact':case 'cross-exact':return match.exact?[match.exact]:[]
   case 'similar':case 'cross-missing':return match.similar.map(candidate=>candidate.row)
   case 'keyword':return match.keywordRows
   case 'brand':return match.brandRows
   case 'idle':return rows
   default:return []
  }
 },[match,rows])

 const capacities=useMemo(()=>[...new Set(rows.map(row=>row.capacity).filter((value):value is string=>Boolean(value)))].sort(),[rows])
 const temperatureOptions=useMemo(()=>[...new Set(rows.map(row=>row.temperature).filter((value):value is string=>Boolean(value)))].sort(),[rows])

 const filteredRows=useMemo(()=>stateRows.filter(row=>
  (!category||row.category===category)&&
  (!capacity||row.capacity===capacity)&&
  (!temperature||row.temperature===temperature)&&
  (!source||row.source===source)
 ),[stateRows,category,capacity,temperature,source])

 useEffect(()=>{setSelectedKey(null);setLimit(20)},[applied,category,capacity,temperature,source])

 const selected=useMemo(()=>filteredRows.find(row=>row.key===selectedKey)||filteredRows[0]||null,[filteredRows,selectedKey])
 const visibleRows=filteredRows.slice(0,limit)
 const noFilterMatches=stateRows.length>0&&filteredRows.length===0
 const similarReason=(key:string)=>match.similar.find(candidate=>candidate.row.key===key)?.reason

 useEffect(()=>{
  if(!toast)return
  const timer=window.setTimeout(()=>setToast(''),2600)
  return ()=>window.clearTimeout(timer)
 },[toast])

 const formDialogRef=useModalDialog(Boolean(formKind),()=>setFormKind(null),busy)

 const applyQuery=(next:string)=>{
  const value=next.trim()
  setInput(value)
  setApplied(value)
  setCategory('')
  setCapacity('')
  setTemperature('')
  setSource('')
  const url=new URL(window.location.href)
  if(value)url.searchParams.set('q',value)
  else url.searchParams.delete('q')
  window.history.replaceState(null,'',url.toString())
  window.requestAnimationFrame(()=>document.getElementById('sc-results')?.scrollIntoView({behavior:'smooth',block:'start'}))
 }

 const resetFilters=()=>{setCategory('');setCapacity('');setTemperature('');setSource('')}

 const copyPart=async()=>{
  if(!selected?.modelNumber)return
  try{await navigator.clipboard.writeText(selected.modelNumber)}catch{}
  setToast(copy.actions.copied)
 }

 const openForm=(kind:FormKind,row?:SelectionRow|null)=>{
  const target=row??selected
  const model=target?.modelNumber||applied||copy.form.modelPending
  const brand=target?.brand||match.brand||''
  setFormKind(kind)
  setFile(null)
  setConsent(false)
  setDone(false)
  setFormError('')
  submissionRef.current=crypto.randomUUID()
  setForm({
   brand,
   modelNumber:model,
   companyName:'',
   contactName:'',
   email:'',
   phone:'',
   application:'automotive',
   requirement:fill(copy.form.defaultRequirement,{model,brand:brand||copy.banner.unknownBrand}),
  })
 }

 const submitForm=async(event:FormEvent)=>{
  event.preventDefault()
  if(!formKind||busy)return
  if(formKind==='datasheet-upload'&&!file){setFormError(copy.form.fileRequired);return}
  if(form.requirement.trim().length<10){setFormError(copy.form.reqTooShort);return}
  setBusy(true)
  setFormError('')
  try{
   const body=new FormData()
   body.set('kind',formKind)
   body.set('brand',form.brand.trim())
   body.set('modelNumber',form.modelNumber.trim())
   body.set('companyName',form.companyName.trim())
   body.set('contactName',form.contactName.trim())
   body.set('email',form.email.trim())
   body.set('phone',form.phone.trim())
   body.set('application',form.application)
   body.set('requirement',form.requirement.trim())
   body.set('consent',consent?'true':'false')
   body.set('submissionId',submissionRef.current)
   body.set('landingPath',(window.location.pathname+window.location.search).slice(0,300))
   if(file)body.set('file',file)
   const res=await fetch('/api/part-query',{method:'POST',body})
   const payload=await res.json().catch(()=>({}))
   if(!res.ok)throw new Error(payload?.error||copy.form.error)
   submissionRef.current=''
   setDone(true)
  }catch(error){
   setFormError(error instanceof Error?error.message:copy.form.error)
  }finally{
   setBusy(false)
  }
 }

 const selectedDoc=selected?.productId
  ? documents.find(doc=>doc.distribution==='public'&&doc.url&&doc.products?.some(id=>Number(id)===selected.productId))
  : undefined
 const selectedLink=selected?.source==='cross'?selected.datasheetUrl:selectedDoc?.url
 const selectedSource=selected?.source==='cross'?selected.sourceUrl:null

 const paramRows=selected?([
  [copy.params.category,selected.category],
  [copy.params.capacity,selected.capacity||''],
  [copy.params.interface,selected.interface||''],
  [copy.params.protocol,selected.protocol||''],
  [copy.params.nand,selected.nandFlash||''],
  [copy.params.temperature,selected.temperature||''],
  [copy.params.package,selected.package||''],
  [copy.params.voltage,selected.voltage||''],
  [copy.params.dimensions,selected.dimensions||''],
  [copy.params.dataRate,selected.dataRate||''],
  [copy.params.applications,applicationLabels(selected.applications)],
 ].filter(([,value])=>Boolean(value)) as Array<[string,string]>):[]

 const hasComparableQuery=Boolean(match.parsed.capacity||match.parsed.interfaceHint||match.parsed.temperatureHint)
 const diffs=selected&&hasComparableQuery&&(match.state==='similar'||match.state==='cross-missing')?compareWithQuery(match.parsed,selected):[]
 const tableTitle=match.state==='cross-missing'&&match.similar.length>0?copy.nearTitle:copy.resultTitle
 const showFallback=match.state==='none'||match.state==='cross-missing'
 const showDetails=Boolean(selected)&&match.state!=='none'

 const bannerIcon=match.state==='exact'||match.state==='cross-exact'
  ? <BadgeCheck size={22}/>
  : match.state==='similar'
   ? <AlertTriangle size={22}/>
   : match.state==='none'
    ? <SearchX size={22}/>
    : match.state==='cross-missing'
     ? <FileQuestion size={22}/>
     : match.state==='brand'
      ? <Search size={22}/>
      : <ShieldCheck size={22}/>

 const bannerTitle=match.state==='exact'?copy.banner.exactTitle
  :match.state==='similar'?copy.banner.similarTitle
  :match.state==='cross-exact'?copy.banner.crossExactTitle
  :match.state==='cross-missing'?copy.banner.crossMissingTitle
  :match.state==='none'?copy.banner.noneTitle
  :match.state==='brand'?fill(copy.banner.brandTitle,{brand:brandLabel(match.brand||'')})
  :copy.banner.idleTitle

 const bannerDesc=match.state==='exact'?copy.banner.exactDesc
  :match.state==='similar'?copy.banner.similarDesc
  :match.state==='cross-exact'?copy.banner.crossExactDesc
  :match.state==='cross-missing'?copy.banner.crossMissingDesc
  :match.state==='none'?copy.banner.noneDesc
  :match.state==='brand'?copy.banner.brandDesc
  :copy.banner.idleDesc

 const formCopy=formKind?copy.form[formKind]:null

 return (
  <div className="sc-page">
   <section className="sc-hero" aria-labelledby="sc-title">
    <div className="sc-hero-inner">
     <div className="sc-hero-copy">
      <div className="sc-crumb">
       <Link href="/products">{copy.crumbProducts}</Link>
       <span>/</span>
       <span>{copy.crumbSelf}</span>
      </div>
      <div className="sc-kicker"><b>01</b><span>{copy.kicker}</span></div>
      <h1 id="sc-title" className="sc-title">{copy.title}</h1>
      <p className="sc-intro">{copy.intro}</p>

      <form className="sc-search-form" role="search" onSubmit={event=>{event.preventDefault();applyQuery(input)}}>
       <Search size={19} aria-hidden="true" className="sc-search-icon"/>
       <input
        className="sc-search-input"
        value={input}
        onChange={event=>setInput(event.target.value)}
        placeholder={copy.searchPlaceholder}
        aria-label={copy.searchLabel}
        autoComplete="off"
        spellCheck={false}
       />
       {input&&(
        <button type="button" className="sc-search-clear" onClick={()=>applyQuery('')} aria-label={copy.clear}><X size={15}/></button>
       )}
       <button type="submit" className="sc-search-go">{copy.searchButton}<ArrowRight size={16}/></button>
      </form>
     </div>
    </div>
   </section>

   <div className="sc-body" id="sc-results">
    {match.state!=='keyword'&&(
    <section className={`sc-banner is-${match.state}`} aria-live="polite">
     <span className="sc-banner-icon">{bannerIcon}</span>
     <div className="sc-banner-body">
      <h3>{bannerTitle}</h3>
      <p>{bannerDesc}</p>

      {match.state==='cross-missing'&&(
       <div className="sc-identify">
        <span><small>{copy.banner.detectedBrand}</small><b>{brandLabel(match.brand||'')}</b></span>
        <span><small>{copy.banner.detectedPart}</small><b className="sc-mono">{match.query||'—'}</b></span>
        {match.parsed.category&&<span><small>{copy.params.category}</small><b>{match.parsed.category}</b></span>}
        {match.parsed.capacity&&<span><small>{copy.params.capacity}</small><b>{match.parsed.capacity}</b></span>}
        {match.parsed.interfaceHint&&<span><small>{copy.params.interface}</small><b>{match.parsed.interfaceHint}</b></span>}
        {match.parsed.temperatureHint&&typeof match.parsed.temperatureHint==='string'&&<span><small>{copy.params.temperature}</small><b>{match.parsed.temperatureHint}</b></span>}
       </div>
      )}

      {(match.state==='exact'||match.state==='cross-exact')&&match.exact&&(
       <div className="sc-banner-badges">
        <span className="sc-badge is-ok">{copy.status.exact}</span>
        <span className="sc-badge">{brandLabel(match.exact.brand)}</span>
        {match.exact.source==='cross'&&<span className="sc-badge is-cross">{copy.status.cross}</span>}
        {match.exact.specConfirmed&&<span className="sc-badge is-ok">{copy.status.confirmed}</span>}
       </div>
      )}

      {match.state==='similar'&&(
       <div className="sc-banner-badges">
        <span className="sc-badge is-warn">{copy.status.similar}</span>
        <span className="sc-badge is-warn">{copy.status.ref}</span>
       </div>
      )}

      {(match.state==='exact'||match.state==='cross-exact'||match.state==='similar')&&(
       <div className="sc-banner-actions">
        {match.state==='similar'?(
         <>
          <button type="button" className="sc-btn sc-btn-primary" onClick={()=>openForm('model-query')}><Send size={15}/>{copy.actions.submitQuery}</button>
          <button type="button" className="sc-btn sc-btn-ghost" onClick={()=>openForm('fae')}><LifeBuoy size={15}/>{copy.actions.askFae}</button>
         </>
        ):(
         <>
          <button type="button" className="sc-btn sc-btn-primary" onClick={()=>openForm('sample')}><Send size={15}/>{copy.actions.requestSample}</button>
          <button type="button" className="sc-btn sc-btn-ghost" onClick={()=>openForm('datasheet')}><FileText size={15}/>{copy.actions.requestDatasheet}</button>
          {match.exact?.source==='cross'&&match.exact.datasheetUrl&&(
           <a className="sc-btn sc-btn-ghost" href={match.exact.datasheetUrl} target="_blank" rel="noreferrer"><ExternalLink size={15}/>{copy.actions.openOfficial}</a>
          )}
         </>
        )}
       </div>
      )}
     </div>
    </section>
    )}

    {stateRows.length>1&&(
     <section className="sc-search-panel" aria-label={copy.filters.label}>
      <div className="sc-filter-row">
       <label className="sc-field">
        <select value={category} onChange={event=>setCategory(event.target.value)} aria-label={copy.thType}>
         <option value="">{copy.filters.category}</option>
         {storageCategories.map(item=><option key={item} value={item}>{item}</option>)}
        </select>
        <ChevronDown size={14} aria-hidden="true"/>
       </label>
       <label className="sc-field">
        <select value={capacity} onChange={event=>setCapacity(event.target.value)} aria-label={copy.thCapacity}>
         <option value="">{copy.filters.capacity}</option>
         {capacities.map(item=><option key={item} value={item}>{item}</option>)}
        </select>
        <ChevronDown size={14} aria-hidden="true"/>
       </label>
       <label className="sc-field">
        <select value={temperature} onChange={event=>setTemperature(event.target.value)} aria-label={copy.thTemp}>
         <option value="">{copy.filters.temperature}</option>
         {temperatureOptions.map(item=><option key={item} value={item}>{item}</option>)}
        </select>
        <ChevronDown size={14} aria-hidden="true"/>
       </label>
       <label className="sc-field">
        <select value={source} onChange={event=>setSource(event.target.value)} aria-label={copy.thPart}>
         <option value="">{copy.filters.source}</option>
         <option value="foresee">{copy.filters.foresee}</option>
         <option value="cross">{copy.filters.cross}</option>
        </select>
        <ChevronDown size={14} aria-hidden="true"/>
       </label>
       <div className="sc-view-toggle" role="group" aria-label={copy.filters.viewTable}>
        <button
         type="button"
         className={`sc-view-btn${view==='table'?' is-active':''}`}
         aria-pressed={view==='table'}
         title={copy.filters.viewTable}
         onClick={()=>setView('table')}
        >
         <Table2 size={15} aria-hidden="true"/>{copy.filters.viewTable}
        </button>
        <button
         type="button"
         className={`sc-view-btn${view==='split'?' is-active':''}`}
         aria-pressed={view==='split'}
         title={copy.filters.viewSplit}
         onClick={()=>setView('split')}
        >
         <LayoutPanelLeft size={15} aria-hidden="true"/>{copy.filters.viewSplit}
        </button>
       </div>
       <button type="button" className="sc-reset" onClick={resetFilters}>{copy.filters.reset}</button>
      </div>
      <p className="sc-filter-hint">{copy.filters.hint}</p>
     </section>
    )}

    {showFallback&&(
     <section className="sc-fallback">
      <div className="sc-fallback-head">
       <div><h3>{copy.fallback.title}</h3><p>{copy.fallback.desc}</p></div>
      </div>
      <div className="sc-fallback-grid">
       <button type="button" className="sc-fallback-card" onClick={()=>openForm('model-query')}>
        <span className="sc-fallback-icon"><FileQuestion size={21}/></span>
        <div><h4>{copy.fallback.queryTitle}</h4><p>{copy.fallback.queryDesc}</p></div>
        <ArrowUpRight size={17} className="sc-fallback-arrow"/>
       </button>
       <button type="button" className="sc-fallback-card" onClick={()=>openForm('datasheet-upload')}>
        <span className="sc-fallback-icon"><Upload size={21}/></span>
        <div><h4>{copy.fallback.uploadTitle}</h4><p>{copy.fallback.uploadDesc}</p></div>
        <ArrowUpRight size={17} className="sc-fallback-arrow"/>
       </button>
       <button type="button" className="sc-fallback-card" onClick={()=>openForm('fae')}>
        <span className="sc-fallback-icon"><LifeBuoy size={21}/></span>
        <div><h4>{copy.fallback.faeTitle}</h4><p>{copy.fallback.faeDesc}</p></div>
        <ArrowUpRight size={17} className="sc-fallback-arrow"/>
       </button>
      </div>
     </section>
    )}

    {view==='table'&&visibleRows.length>0&&(
     <div className="sc-table-shell">
      <p className="sc-table-scroll">{copy.tableScrollHint}</p>
      <div className="sc-table-wrap">
       <table className="sc-table" aria-label={tableTitle}>
        <thead>
         <tr>
          <th>{copy.thPart}</th>
          <th>{copy.thType}</th>
          <th>{copy.thCapacity}</th>
          <th>{copy.thInterface}</th>
          <th>{copy.thTemp}</th>
          <th>{copy.thPackage}</th>
          <th>{copy.thApplication}</th>
          <th>{copy.thAction}</th>
         </tr>
        </thead>
        <tbody>
         {visibleRows.map(row=>{
          const reason=similarReason(row.key)
          const active=selected?.key===row.key
          return (
           <tr
            key={row.key}
            className={active?'is-selected':''}
            tabIndex={0}
            aria-selected={active}
            onClick={()=>setSelectedKey(row.key)}
            onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setSelectedKey(row.key)}}}
           >
            <td>
             <span className="sc-part-cell">
              <span className="sc-brand-tag">{brandLabel(row.brand)}</span>
              <strong className={`sc-part ${row.modelNumber?'':'is-pending'}`}>{row.modelNumber||copy.status.partPending}</strong>
              <span className="sc-row-name">{row.name}</span>
              <span className="sc-row-flags">
               <em className={row.source==='cross'?'is-cross':''}>{row.source==='cross'?copy.status.sourceCross:copy.status.sourceForesee}</em>
               {row.specConfirmed?<em className="is-ok">{copy.status.confirmed}</em>:<em className="is-pending">{copy.status.pending}</em>}
               {reason&&<em className="is-warn">{copy.status.ref}</em>}
              </span>
             </span>
            </td>
            <td><span className="sc-tag">{row.category}</span></td>
            <td className="sc-mono">{row.capacity||'—'}</td>
            <td>{row.interface||row.protocol||'—'}</td>
            <td>{row.temperature||'—'}</td>
            <td>{row.package||'—'}</td>
            <td>{applicationLabels(row.applications)||'—'}</td>
            <td><span className="sc-view">{copy.view}<ArrowRight size={13}/></span></td>
           </tr>
          )
         })}
        </tbody>
       </table>
      </div>

      {filteredRows.length>visibleRows.length&&(
       <div className="sc-load-more">
        <button type="button" onClick={()=>setLimit(prev=>prev+20)}>{copy.loadMore} <ArrowRight size={14}/></button>
       </div>
      )}
     </div>
    )}

    {view==='split'&&visibleRows.length>0&&(
     <div className="sc-split">
      <aside className="sc-split-parts" aria-label={copy.split.parts}>
       <h3 className="sc-split-head"><span>{copy.split.parts}</span><b className="sc-mono">{filteredRows.length}</b></h3>
       <ul className="sc-split-list">
        {visibleRows.map(row=>(
         <li key={row.key}>
          <button
           type="button"
           className={`sc-split-part${selected?.key===row.key?' is-active':''}`}
           aria-pressed={selected?.key===row.key}
           onClick={()=>{
            setSelectedKey(row.key)
            cardRefs.current[row.key]?.scrollIntoView({behavior:'smooth',block:'center'})
           }}
          >
           <span className="sc-brand-tag">{brandLabel(row.brand)}</span>
           <strong className={`sc-split-part-no sc-mono${row.modelNumber?'':' is-pending'}`}>{row.modelNumber||copy.status.partPending}</strong>
           <span className="sc-split-part-name">{row.name}</span>
          </button>
         </li>
        ))}
       </ul>
       {filteredRows.length>visibleRows.length&&(
        <div className="sc-load-more">
         <button type="button" onClick={()=>setLimit(prev=>prev+20)}>{copy.loadMore} <ArrowRight size={14}/></button>
        </div>
       )}
      </aside>

      <div className="sc-split-cards">
       <p className="sc-split-hint">{copy.split.pickHint}</p>
       <div className="sc-card-grid">
        {visibleRows.map(row=>{
         const reason=similarReason(row.key)
         const specs=[
          [copy.params.category,row.category],
          [copy.params.capacity,row.capacity],
          [copy.params.interface,row.interface||row.protocol],
          [copy.params.temperature,row.temperature],
          [copy.params.package,row.package],
          [copy.params.dataRate,row.dataRate],
          [copy.params.voltage,row.voltage],
          [copy.params.dimensions,row.dimensions],
          [copy.params.nand,row.nandFlash],
          [copy.params.applications,applicationLabels(row.applications)],
         ].filter(([,value])=>Boolean(value))
         return (
          <article
           key={row.key}
           ref={(node)=>{cardRefs.current[row.key]=node}}
           className={`sc-spec-card${selected?.key===row.key?' is-active':''}`}
           onClick={()=>setSelectedKey(row.key)}
          >
           <header className="sc-card-head">
            <span className="sc-brand-tag">{brandLabel(row.brand)}</span>
            <strong className={`sc-card-no sc-mono${row.modelNumber?'':' is-pending'}`}>{row.modelNumber||copy.status.partPending}</strong>
            <span className="sc-card-name">{row.name}</span>
            <span className="sc-row-flags">
             <em className={row.source==='cross'?'is-cross':''}>{row.source==='cross'?copy.status.sourceCross:copy.status.sourceForesee}</em>
             {row.specConfirmed?<em className="is-ok">{copy.status.confirmed}</em>:<em className="is-pending">{copy.status.pending}</em>}
             {reason&&<em className="is-warn">{copy.status.ref}</em>}
            </span>
           </header>
           {specs.length?(
            <dl className="sc-card-specs">
             {specs.map(([label,value])=>(
              <div key={label} className="sc-card-spec">
               <dt>{label}</dt><dd>{value}</dd>
              </div>
             ))}
            </dl>
           ):(
            <p className="sc-card-empty">{copy.split.noSpec}</p>
           )}
           {row.href&&(
            <Link className="sc-card-link" href={row.href}>{copy.view}<ArrowRight size={13}/></Link>
           )}
          </article>
         )
        })}
       </div>
      </div>
     </div>
    )}

    {noFilterMatches&&(
     <div className="sc-empty is-standalone">
      <SearchX size={26}/>
      <p>{copy.filters.hint}</p>
      <button type="button" className="sc-btn sc-btn-ghost" onClick={resetFilters}>{copy.filters.reset}</button>
     </div>
    )}

    {!visibleRows.length&&!showFallback&&!noFilterMatches&&(
     <div className="sc-empty is-standalone">
      <SearchX size={26}/>
      <p>{copy.banner.noneDesc}</p>
      <div className="sc-banner-actions">
       <button type="button" className="sc-btn sc-btn-primary" onClick={()=>openForm('model-query')}><Send size={15}/>{copy.actions.submitQuery}</button>
       <button type="button" className="sc-btn sc-btn-ghost" onClick={()=>openForm('datasheet-upload')}><Upload size={15}/>{copy.actions.uploadDatasheet}</button>
      </div>
     </div>
    )}

    {showDetails&&selected&&(
     <div className="sc-detail-grid">
      <article className="sc-detail-card">
       <div className="sc-detail-head">
        <div>
         <span className="sc-detail-brand">{brandLabel(selected.brand)}</span>
         <h3 className={selected.modelNumber?'sc-mono':''}>{selected.modelNumber||copy.status.partPending}</h3>
         <p>{selected.name}</p>
        </div>
        <span className={`sc-status ${selected.specConfirmed?'is-ok':'is-pending'}`}>
         {selected.specConfirmed?copy.status.confirmed:copy.status.pending}
        </span>
       </div>

       <div className="sc-stat-grid">
        <div className="sc-stat"><label>{copy.params.capacity}</label><strong>{selected.capacity||'—'}</strong></div>
        <div className="sc-stat"><label>{copy.params.interface}</label><strong>{selected.interface||selected.protocol||'—'}</strong></div>
        <div className="sc-stat"><label>{copy.params.temperature}</label><strong>{selected.temperature||'—'}</strong></div>
        <div className="sc-stat"><label>{copy.params.package}</label><strong>{selected.package||'—'}</strong></div>
       </div>

       {(match.state==='similar'||match.state==='cross-missing')&&(diffs.length>0?(
        <div className="sc-diff">
         <div className="sc-diff-title">
          <strong>{copy.detail.diffTitle}</strong>
          <span>{copy.banner.detectedPart}: <b className="sc-mono">{match.query}</b></span>
         </div>
         {diffs.map(diff=>(
          <div className="sc-diff-row" key={diff.field}>
           <span>{copy.detail[`field${diff.field.charAt(0).toUpperCase()}${diff.field.slice(1)}` as 'fieldCapacity'|'fieldInterface'|'fieldTemperature'|'fieldPackage']}</span>
           <b>{diff.target}</b>
           <ArrowRight size={12} aria-hidden="true"/>
           <b>{diff.candidate}</b>
           <em className={diff.same===true?'is-same':diff.same===false?'is-different':'is-unknown'}>
            {diff.same===true?copy.detail.same:diff.same===false?copy.detail.different:copy.detail.unknown}
           </em>
          </div>
         ))}
         <p>{copy.detail.diffNote}</p>
        </div>
       ):(
        <div className="sc-diff is-note">
         <div className="sc-diff-title">
          <strong>{copy.detail.diffTitle}</strong>
          <span>{copy.banner.detectedPart}: <b className="sc-mono">{match.query}</b></span>
         </div>
         <p>{copy.detail.diffNoSpec}</p>
        </div>
       ))}

       <div className="sc-detail-actions">
        <button type="button" className="sc-btn sc-btn-small" onClick={copyPart} disabled={!selected.modelNumber}><ClipboardCopy size={14}/>{copy.actions.copy}</button>
        <button type="button" className="sc-btn sc-btn-small sc-btn-primary" onClick={()=>openForm('sample')}><Send size={14}/>{copy.actions.requestSample}</button>
        {selected.href&&<Link href={selected.href} className="sc-btn sc-btn-small sc-btn-ghost">{copy.actions.openProduct}<ArrowRight size={14}/></Link>}
        {selectedLink&&<a href={selectedLink} target="_blank" rel="noreferrer" className="sc-btn sc-btn-small sc-btn-ghost">{selected.source==='cross'?copy.actions.openOfficial:copy.actions.viewDocs}<ExternalLink size={13}/></a>}
       </div>

       <div className="sc-note">
        <strong>{copy.detail.notesTitle}</strong>
        <p>{selected.notes||copy.detail.noNotes}</p>
        {selectedSource&&<a href={selectedSource} target="_blank" rel="noreferrer">{copy.actions.openSource}<ExternalLink size={12}/></a>}
       </div>
      </article>

      <article className="sc-detail-card">
       <div className="sc-detail-head">
        <div>
         <span className="sc-modal-eyebrow">{copy.detail.keyEyebrow}</span>
         <h3>{copy.detail.keyTitle}</h3>
         <p>{copy.detail.eyebrow} · {brandLabel(selected.brand)}</p>
        </div>
        <span className={`sc-status ${selected.specConfirmed?'is-ok':'is-pending'}`}>
         {selected.source==='cross'?copy.status.cross:copy.status.sourceForesee}
        </span>
       </div>

       <dl className="sc-param-table">
        {paramRows.map(([label,value])=>(
         <div className="sc-param-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
       </dl>

       <div className="sc-detail-foot">
        <ShieldCheck size={14}/><span>{copy.detail.capabilityNote}</span>
       </div>
      </article>
     </div>
    )}

    <section className="sc-benefits">
     {copy.benefits.map((benefit,index)=>{
      const icons=[ShieldCheck,BadgeCheck,Search,Upload,LifeBuoy]
      const Icon=icons[index]||BadgeCheck
      return (
       <div className="sc-benefit" key={benefit.title}>
        <span className="sc-benefit-icon"><Icon size={19}/></span>
        <div><strong>{benefit.title}</strong><small>{benefit.desc}</small></div>
       </div>
      )
     })}
    </section>
   </div>

   {formKind&&formCopy&&(
    <dialog ref={formDialogRef} className="sc-modal-backdrop" aria-labelledby="sc-form-title" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setFormKind(null)}}>
     <div className="sc-modal">
      <div className="sc-modal-head">
       <div>
        <span className="sc-modal-eyebrow">FAE / SELECTION SUPPORT</span>
        <h3 id="sc-form-title">{formCopy.title}</h3>
        <p>{formCopy.desc}</p>
       </div>
       <button type="button" className="sc-modal-close" data-modal-autofocus onClick={()=>setFormKind(null)} disabled={busy} aria-label={copy.form.cancel}><X size={18}/></button>
      </div>

      {done?(
       <div className="sc-form-success">
        <CheckCircle2 size={36}/>
        <h4>{copy.form.successTitle}</h4>
        <p>{copy.form.successDesc}</p>
        <button type="button" className="sc-btn sc-btn-primary" onClick={()=>setFormKind(null)}>{copy.form.cancel}</button>
       </div>
      ):(
       <form className="sc-form" onSubmit={submitForm}>
        <div className="sc-form-grid">
         <label>
          <span>{copy.form.model} *</span>
          <input required type="text" maxLength={120} value={form.modelNumber} placeholder={copy.form.modelPlaceholder} onChange={event=>setForm({...form,modelNumber:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.brand}</span>
          <input type="text" maxLength={80} value={form.brand} placeholder={copy.form.brandPlaceholder} onChange={event=>setForm({...form,brand:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.company} *</span>
          <input required type="text" minLength={2} maxLength={120} value={form.companyName} onChange={event=>setForm({...form,companyName:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.contact} *</span>
          <input required type="text" maxLength={80} value={form.contactName} onChange={event=>setForm({...form,contactName:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.email} *</span>
          <input required type="email" maxLength={180} value={form.email} onChange={event=>setForm({...form,email:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.phone}</span>
          <input type="tel" maxLength={40} value={form.phone} onChange={event=>setForm({...form,phone:event.target.value})}/>
         </label>
         <label>
          <span>{copy.form.application} *</span>
          <select required value={form.application} onChange={event=>setForm({...form,application:event.target.value as ApplicationKey})}>
           {(Object.keys(copy.apps) as ApplicationKey[]).map(key=><option key={key} value={key}>{copy.apps[key]}</option>)}
          </select>
         </label>
         {formKind==='datasheet-upload'&&(
          <label className="sc-form-file">
           <span>{copy.form.file} *</span>
           <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={event=>{
             const next=event.target.files?.[0]||null
             if(next&&next.size>20*1024*1024){setFormError(copy.form.fileTooLarge);setFile(null);event.target.value='';return}
             setFormError('')
             setFile(next)
            }}
           />
           <small>{copy.form.fileHint}</small>
           {file&&<em>{fill(copy.form.fileSelected,{name:file.name,size:(file.size/1024/1024).toFixed(1)})}</em>}
          </label>
         )}
         <label className="sc-form-full">
          <span>{copy.form.requirement} *</span>
          <textarea required minLength={10} maxLength={5000} rows={4} placeholder={copy.form.requirementPlaceholder} value={form.requirement} onChange={event=>setForm({...form,requirement:event.target.value})}/>
         </label>
        </div>

        <label className="sc-consent">
         <input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/>
         <span>{copy.form.consentA} <Link href="/privacy" target="_blank" rel="noreferrer">{copy.form.privacy}</Link>{copy.form.consentB}</span>
        </label>

        {formError&&<p className="sc-form-error" role="alert">{formError}</p>}

        <div className="sc-form-actions">
         <button type="button" className="sc-btn sc-btn-ghost" onClick={()=>setFormKind(null)} disabled={busy}>{copy.form.cancel}</button>
         <button type="submit" className="sc-btn sc-btn-primary" disabled={busy||!consent}>
          {busy?<Loader2 size={16} className="sc-spin"/>:<Send size={15}/>}
          <span>{busy?copy.form.submitting:copy.form.submit}</span>
         </button>
        </div>
        <input className="sc-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
       </form>
      )}
     </div>
    </dialog>
   )}

   {toast&&<div className="sc-toast" role="status">{toast}</div>}
  </div>
 )
}
