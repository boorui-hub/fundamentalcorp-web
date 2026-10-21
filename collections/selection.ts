import {APIError,type CollectionConfig,type Field,type Where} from 'payload'
import {admin,contentAccess,isEditor,relatedLeadAccess,salesAccess} from '../lib/access'
import {applications,applicationLabels} from '../lib/lead'
import {inlineSpecText,storageCategories} from '../lib/product-catalog'
import {publicationField} from './content-fields'

export const crossBrandOptions = [
  {label:'Samsung / 三星',value:'Samsung'},
  {label:'Kioxia / 铠侠',value:'Kioxia'},
  {label:'Micron / 美光',value:'Micron'},
  {label:'SK hynix / 海力士',value:'SK hynix'},
  {label:'SanDisk / WD 闪迪',value:'SanDisk / WD'},
  {label:'YMTC / 长江存储',value:'YMTC'},
  {label:'Winbond / 华邦',value:'Winbond'},
  {label:'Macronix / 旺宏',value:'Macronix'},
  {label:'其他品牌',value:'Other'},
] as const

const clean = (value:unknown) => (typeof value === 'string' ? inlineSpecText(value) || null : value)

// 跨品牌资料库只收录人工核验过的型号；相似型号不能自动升级为等价参数。
export const CrossBrandParts:CollectionConfig={
  slug:'cross-brand-parts',
  labels:{singular:'跨品牌型号',plural:'跨品牌资料库'},
  admin:{
    group:'网站内容',
    useAsTitle:'modelNumber',
    defaultColumns:['modelNumber','brand','category','verified','publicationStatus','updatedAt'],
    description:'工程师选型中心的跨品牌已验证型号。只有「已核验 + 已发布」的记录会进入公开查询；未核验记录不会对外展示。'
  },
  access:{
    read:({req})=>isEditor(req.user)?true:({and:[{publicationStatus:{equals:'published'}},{verified:{equals:true}}]} as Where),
    create:contentAccess,
    update:contentAccess,
    delete:admin
  },
  versions:{maxPerDoc:20},
  hooks:{
    beforeValidate:[({data})=>{
      if(!data)return data
      for(const key of ['modelNumber','capacity','interface','temperature','package','protocol','voltage','dimensions','dataRate','nandFlash','notes']){
        if(key in data)data[key]=clean(data[key])
      }
      const compact=String(data.modelNumber||'').toUpperCase().replace(/[^A-Z0-9]/g,'')
      data.normalizedKey=compact?`${String(data.brand||'other').toLowerCase()}:${compact}`:null
      return data
    }],
    beforeChange:[({data,originalDoc})=>{
      const merged={...originalDoc,...data}
      if(merged.publicationStatus==='published'&&!merged.verified)throw new APIError('跨品牌型号必须完成参数核验后才能发布。',400)
      if(merged.verified&&!merged.verifiedAt)data.verifiedAt=new Date().toISOString()
      if(!merged.verified)data.verifiedAt=null
      return data
    }]
  },
  fields:[
    publicationField,
    {name:'brand',label:'品牌',type:'select',options:[...crossBrandOptions],required:true,index:true},
    {name:'modelNumber',label:'原厂型号 / 料号',type:'text',required:true,index:true},
    {name:'normalizedKey',label:'归一化键（自动）',type:'text',unique:true,index:true,admin:{hidden:true}},
    {name:'category',label:'产品类型',type:'select',options:storageCategories,required:true,index:true},
    {name:'capacity',label:'容量',type:'text'},
    {name:'interface',label:'接口',type:'text'},
    {name:'protocol',label:'协议',type:'text'},
    {name:'temperature',label:'工作温度',type:'text'},
    {name:'package',label:'封装',type:'text'},
    {name:'voltage',label:'工作电压',type:'text'},
    {name:'dimensions',label:'尺寸',type:'text'},
    {name:'dataRate',label:'数据速率 / 频率',type:'text'},
    {name:'nandFlash',label:'NAND / 介质类型',type:'text'},
    {name:'applications',label:'适用领域',type:'select',hasMany:true,options:applications.map(value=>({label:applicationLabels[value],value}))},
    {name:'datasheetUrl',label:'官方 Datasheet / 产品页',type:'text',validate:(value:unknown)=>!value||/^https?:\/\//i.test(String(value))||'请填写 http(s) 链接。'},
    {name:'sourceUrl',label:'参数来源链接',type:'text',validate:(value:unknown)=>!value||/^https?:\/\//i.test(String(value))||'请填写 http(s) 链接。'},
    {name:'verified',label:'参数已人工核验',type:'checkbox',defaultValue:false,index:true,admin:{description:'核验前请逐项对照原厂 Datasheet；禁止凭型号相似度推断参数。'}},
    {name:'verifiedAt',label:'核验时间',type:'date',admin:{readOnly:true}},
    {name:'notes',label:'核验说明 / 适用边界',type:'textarea',admin:{description:'记录版本、来源与仍需实机确认的事项。'}},
    {name:'sortOrder',label:'显示顺序',type:'number',defaultValue:0}
  ] as Field[]
}

export const PartQueries:CollectionConfig={
  slug:'part-queries',
  labels:{singular:'型号查询',plural:'型号查询与资料补充'},
  admin:{
    group:'销售业务',
    useAsTitle:'modelNumber',
    defaultColumns:['modelNumber','brand','kind','email','status','createdAt'],
    description:'工程师选型中心提交的型号查询、FAE 支持与客户上传的 Datasheet PDF。文件存于私有目录，仅销售与管理员可访问。'
  },
  upload:{staticDir:'private/part-queries',mimeTypes:['application/pdf'],filesRequiredOnCreate:false},
  access:{read:relatedLeadAccess,create:salesAccess,update:relatedLeadAccess,delete:admin},
  hooks:{
    beforeValidate:[({data,req})=>{
      if(!data)return data
      if(req.file){
        if(req.file.size>20*1024*1024)throw new APIError('PDF 不能超过 20 MB。',400)
        const head=Buffer.from(req.file.data).subarray(0,5).toString('latin1')
        if(head!=='%PDF-')throw new APIError('请上传有效的 PDF 文件。',400)
      }
      for(const key of ['modelNumber','brand','companyName','contactName','email','phone','requirement','landingPath'])if(key in data)data[key]=clean(data[key])
      return data
    }]
  },
  fields:[
    {name:'lead',label:'关联客户线索',type:'relationship',relationTo:'leads',required:true,index:true},
    {name:'submissionId',label:'提交编号',type:'text',unique:true,index:true,admin:{hidden:true}},
    {name:'kind',label:'提交类型',type:'select',required:true,defaultValue:'model-query',options:[
      {label:'型号查询',value:'model-query'},
      {label:'上传 Datasheet',value:'datasheet-upload'},
      {label:'申请规格书',value:'datasheet'},
      {label:'申请样品',value:'sample'},
      {label:'FAE 技术支持',value:'fae'}
    ]},
    {name:'brand',label:'品牌',type:'text'},
    {name:'modelNumber',label:'型号 / 料号',type:'text',required:true},
    {name:'companyName',label:'公司名称',type:'text',required:true},
    {name:'contactName',label:'联系人',type:'text',required:true},
    {name:'email',label:'电子邮箱',type:'email',required:true},
    {name:'phone',label:'联系电话',type:'text'},
    {name:'application',label:'应用领域',type:'select',options:applications.map(value=>({label:applicationLabels[value],value})),required:true},
    {name:'requirement',label:'查询说明 / 项目需求',type:'textarea'},
    {name:'status',label:'处理状态',type:'select',defaultValue:'pending',required:true,options:[
      {label:'待处理',value:'pending'},
      {label:'处理中',value:'processing'},
      {label:'已完成',value:'resolved'}
    ]},
    {name:'note',label:'处理备注',type:'textarea'},
    {name:'source',label:'来源',type:'text',defaultValue:'selection-center'},
    {name:'landingPath',label:'来源页面',type:'text'},
    {name:'consentAt',label:'同意时间',type:'date'}
  ] as Field[]
}
