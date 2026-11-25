import type {Field} from 'payload'
import {isEditor} from '../lib/access'
import {checkImageAny,imageRequirement,type ImagePurpose} from '../lib/media-specs'
export const publicationField:Field={name:'publicationStatus',label:'发布状态',type:'select',options:[{label:'草稿',value:'draft'},{label:'已发布',value:'published'}],defaultValue:'draft',required:true,index:true}
// purpose 可以是单个规格，也可以是并列允许的多个规格（命中其一即通过）。
export function imageField(name:string,label:string,purpose:ImagePurpose|ImagePurpose[],listCell?:string):Field{const purposes=[...new Set(Array.isArray(purpose)?purpose:[purpose])];return {name,label,type:'upload',relationTo:'media',admin:{description:purposes.map(imageRequirement).join(' 或 '),...(listCell?{components:{Cell:listCell}}:{})},validate:async(value:any,{req}:any)=>{
 if(!value)return true
 const media=await req.payload.findByID({collection:'media',id:typeof value==='object'?value.id:value,req,depth:0})
 // Preserve legacy media while requiring dimensions on new uploads and replacements.
 if(!media.purpose||media.purpose==='legacy')return true
 return checkImageAny(purposes,media.width||0,media.height||0)
}}}
export function withSidebar(field:Field):Field{return {...field,admin:{...field.admin,position:'sidebar'}} as Field}
// 列表行的操作列：编辑 / 前台查看 / 删除，作为 UI 字段挂在 defaultColumns 末尾。
export function rowActionsField(viewBase:string):Field{return {name:'rowActions',label:'操作',type:'ui',admin:{components:{Cell:{path:'/components/admin/cells/RowActions#RowActionsCell',clientProps:{viewBase}},Field:'/components/admin/cells/RowActions#RowActionsField'}}}}
export const contentVersions={maxPerDoc:20}
