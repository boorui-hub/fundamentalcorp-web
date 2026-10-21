import type {Field} from 'payload'
import {isEditor} from '../lib/access'
import {checkImage,imageRequirement,type ImagePurpose} from '../lib/media-specs'
export const publicationField:Field={name:'publicationStatus',label:'发布状态',type:'select',options:[{label:'草稿',value:'draft'},{label:'已发布',value:'published'}],defaultValue:'draft',required:true,index:true}
export function imageField(name:string,label:string,purpose:ImagePurpose,listCell?:string):Field{return {name,label,type:'upload',relationTo:'media',admin:{description:imageRequirement(purpose),...(listCell?{components:{Cell:listCell}}:{})},validate:async(value:any,{req}:any)=>{
 if(!value)return true
 const media=await req.payload.findByID({collection:'media',id:typeof value==='object'?value.id:value,req,depth:0})
 // Preserve legacy media while requiring dimensions on new uploads and replacements.
 if(!media.purpose||media.purpose==='legacy')return true
 return checkImage(purpose,media.width||0,media.height||0)
}}}
export const contentVersions={maxPerDoc:20}
