import {APIError,type CollectionBeforeChangeHook,type CollectionAfterChangeHook} from 'payload'
import {idOf,isAdmin,isManager} from '../lib/access'
import {statuses} from '../lib/lead'
export const attachmentScope:CollectionBeforeChangeHook=async({data,originalDoc,req})=>{
 const d={...originalDoc,...data};for(const key of ['attachment','contract'])if(d[key]){const file=await req.payload.findByID({collection:'business-files',id:idOf(d[key])!,req,overrideAccess:!req.user,depth:0});if(idOf(file.lead)!==idOf(d.lead))throw new APIError('附件与单据必须属于同一客户。',400)}return data
}
export const paymentIntegrity:CollectionBeforeChangeHook=({data,originalDoc,req})=>{
 const merged={...originalDoc,...data}
 if(req.user&&!isAdmin(req.user)&&!isManager(req.user)&&merged.status!=='pending')throw new APIError('确认或冲销回款需要主管或管理员权限。',403)
 if(originalDoc?.status==='confirmed'){
  for(const key of ['amountCents','order','receivedAt','reference','number'])if(JSON.stringify(merged[key])!==JSON.stringify(originalDoc[key]))throw new APIError('已确认回款不能直接修改金额或凭证，请先冲销并重新登记。',400)
  if(merged.status!=='confirmed'&&merged.status!=='void')throw new APIError('已确认回款只能冲销。',400)
 }
 if(originalDoc?.status==='void'&&merged.status!=='void')throw new APIError('冲销记录不能重新启用。',400)
 if(merged.status==='void'&&!merged.note?.trim())throw new APIError('冲销时请填写原因。',400)
 return data
}
export function businessAutomation(kind:'quotes'|'samples'|'orders'):CollectionAfterChangeHook{return async({doc,previousDoc,req})=>{
 const triggers={quotes:'sent',samples:'shipped',orders:'confirmed'}
 if(doc.status!==triggers[kind]||previousDoc?.status===doc.status)return doc
 const stage=kind==='quotes'?'quoted':kind==='samples'?'sampling':'closed_won'
 const lead=await req.payload.findByID({collection:'leads',id:idOf(doc.lead)!,req,depth:0})
 if(!['closed_won','closed_lost'].includes(lead.status)&&statuses.indexOf(lead.status)<statuses.indexOf(stage))await req.payload.update({collection:'leads',id:lead.id,req,data:{status:stage}})
 const title=kind==='quotes'?`跟进报价 ${doc.number}`:kind==='samples'?`跟进样品验证 ${doc.number}`:`跟进订单交付 ${doc.number}`
 if(!(await req.payload.count({collection:'follow-ups',req,where:{and:[{lead:{equals:lead.id}},{title:{equals:title}}]}})).totalDocs)await req.payload.create({collection:'follow-ups',req,data:{lead:lead.id,title,status:'open',dueAt:kind==='quotes'?doc.validUntil:kind==='orders'&&doc.dueAt?doc.dueAt:new Date(Date.now()+7*86400000).toISOString()}})
 return doc
}}
