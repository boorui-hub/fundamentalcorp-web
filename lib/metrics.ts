import {statuses} from './lead'

export type MetricLead={createdAt:string;status:string;bantScore?:number|null;application?:string|null;source?:string|null;utmSource?:string|null;stageHistory?:{status?:string|null;at?:string|null}[]|null}
export function monthWindow(now=new Date()){
 const china=new Date(now.getTime()+8*60*60*1000)
 const year=china.getUTCFullYear(),month=china.getUTCMonth()
 return {start:new Date(Date.UTC(year,month,1,-8)).toISOString(),previous:new Date(Date.UTC(year,month-1,1,-8)).toISOString(),end:new Date(Date.UTC(year,month+1,1,-8)).toISOString(),label:`${year}年${month+1}月`}
}
export function summarizeLeads(leads:MetricLead[],now=new Date()){
 const window=monthWindow(now)
 const current=leads.filter(l=>l.createdAt>=window.start&&l.createdAt<window.end)
 const previous=leads.filter(l=>l.createdAt>=window.previous&&l.createdAt<window.start).length
 const bySource:Record<string,{count:number;score:number;won:number}>={}
 const byApplication:Record<string,number>={}
 const byStage:Record<string,number>=Object.fromEntries(statuses.map(s=>[s,0]))
 const funnel=[{key:'new',label:'新线索',count:current.length},{key:'contacted',label:'已联系',count:0},{key:'quoted',label:'已报价',count:0},{key:'closed_won',label:'已成交',count:0}]
 for(const lead of current){
  const source=lead.utmSource||lead.source||'direct'
  const row=bySource[source]??={count:0,score:0,won:0};row.count++;row.score+=lead.bantScore||0;if(lead.status==='closed_won')row.won++
  if(lead.application)byApplication[lead.application]=(byApplication[lead.application]||0)+1
  byStage[lead.status]=(byStage[lead.status]||0)+1
  // Count only observed transitions in order; skipped stages are not invented.
  let cursor=1
  for(const event of lead.stageHistory||[]){if(cursor<funnel.length&&event.status===funnel[cursor].key){funnel[cursor].count++;cursor++}}
 }
 return {window,total:leads.length,pending:leads.filter(lead=>lead.status==='new').length,current:current.length,previous,change:previous?Math.round((current.length-previous)/previous*100):null,bySource,byApplication,byStage,funnel}
}

export function stageHistoryForChange(original:{status?:string;stageHistory?:unknown[]}|undefined,status:string|undefined,created:boolean,now=new Date()){
 const history=created?[]:[...(original?.stageHistory||[])]
 if(status&&(created||status!==original?.status))history.push({status,at:now.toISOString()})
 return history
}
