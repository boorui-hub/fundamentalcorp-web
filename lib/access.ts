import type {Access,FieldAccess,PayloadRequest,Where} from 'payload'
export const idOf=(v:any):number|undefined=>typeof v==='object'&&v?v.id:typeof v==='number'?v:undefined
export const isAdmin=(user:any)=>user?.role==='admin'&&user?.approved!==false
export const isManager=(user:any)=>user?.role==='manager'&&user?.approved!==false
export const isSales=(user:any)=>['admin','manager','sales'].includes(user?.role)&&user?.approved!==false
export const isEditor=(user:any)=>['admin','editor'].includes(user?.role)&&user?.approved!==false
export const admin:Access=({req})=>isAdmin(req.user)
export const contentAccess:Access=({req})=>isEditor(req.user)
export const salesAccess:Access=({req})=>isSales(req.user)
export const adminField:FieldAccess=({req})=>isAdmin(req.user)
export function ownership(user:any,prefix=''):boolean|Where{
 if(isAdmin(user))return true
 if(!isSales(user))return false
 if(isManager(user)&&idOf(user.team))return {[prefix+'team']:{equals:idOf(user.team)}}
 return {[prefix+'assignedTo']:{equals:user.id}}
}
export const leadAccess:Access=({req})=>ownership(req.user)
export const relatedLeadAccess:Access=({req})=>ownership(req.user,'lead.')
export const publishedAccess:Access=({req})=>isEditor(req.user)?true:{publicationStatus:{equals:'published'}}
export const userAccess:Access=({req}):boolean|Where=>isAdmin(req.user)?true:!req.user?false:isManager(req.user)&&idOf(req.user.team)?{or:[{id:{equals:req.user.id}},{team:{equals:idOf(req.user.team)}}]}:{id:{equals:req.user.id}}
export const documentAccess:Access=({req}):boolean|Where=>isEditor(req.user)?true:isSales(req.user)?{publicationStatus:{equals:'published'}}:{and:[{publicationStatus:{equals:'published'}},{distribution:{equals:'public'}}]}
export async function accessibleLead(req:PayloadRequest,value:any){
 return req.payload.findByID({collection:'leads',id:idOf(value)!,req,overrideAccess:!req.user,depth:0})
}
