import {cms} from './payload'
import {monthWindow,summarizeLeads,type MetricLead} from './metrics'
import {trafficAccumulator} from './traffic'

// Caller authenticates first. Cache is isolated by account and role.
export const dashboardSummary=async(userID:number,role:'admin'|'sales'|'manager'|'editor',month:string)=>{
 const p=await cms()
 const user=await p.findByID({collection:'users',id:userID,depth:0})
 if(user.role!==role)throw new Error('User role changed; reload the dashboard.')
 const authorized={...user,collection:'users' as const}
 const leads:MetricLead[]=[]
 let page=1,more=true
 while(more){const result=await p.find({collection:'leads',overrideAccess:false,user:authorized,depth:0,limit:500,page,sort:'id',select:{createdAt:true,status:true,bantScore:true,application:true,source:true,utmSource:true,stageHistory:true}});leads.push(...result.docs);more=result.hasNextPage;page++}
 const now=new Date(month),window=monthWindow(now),traffic=trafficAccumulator(now)
 page=1;more=true
 while(more&&role==='admin'){
  const result=await p.find({collection:'analytics',overrideAccess:false,user:authorized,depth:0,limit:500,page,sort:'id',where:{and:[{createdAt:{greater_than_equal:window.previous}},{createdAt:{less_than:window.end}}]},select:{channel:true,name:true,value:true,path:true,source:true,session:true,createdAt:true}})
  traffic.add(result.docs);more=result.hasNextPage;page++
 }
 const trafficSummary=traffic.result()
 return {...summarizeLeads(leads,now),views:trafficSummary.views,traffic:trafficSummary,generatedAt:new Date().toISOString()}
}


