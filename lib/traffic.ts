import {channelLabels} from './attribution'
import {monthWindow} from './metrics'

export const vitalNames=['LCP','INP','CLS','FCP','TTFB'] as const
export type VitalName=typeof vitalNames[number]
export type TrafficEvent={name:string;createdAt:string;channel?:string|null;path?:string|null;source?:string|null;session?:string|null;value?:number|null}
const dayKey=(timestamp:number)=>new Date(timestamp+8*60*60*1000).toISOString().slice(0,10)

// Consume each database page without retaining full event records.
export function trafficAccumulator(now=new Date()){
 const window=monthWindow(now)
 const start=Date.parse(window.start),end=Date.parse(window.end),previous=Date.parse(window.previous)
 const days=new Map<string,number>()
 for(let time=start;time<end;time+=86400000)days.set(dayKey(time),0)
 const sessions=new Set<string>(),pages=new Map<string,number>(),sources=new Map<string,number>(),channels=new Map<string,number>()
 const values:Record<VitalName,number[]>={LCP:[],INP:[],CLS:[],FCP:[],TTFB:[]}
 let views=0,previousViews=0
 return {
  add(events:TrafficEvent[]){
   for(const event of events){
    const time=Date.parse(event.createdAt)
    if(!Number.isFinite(time)||time<previous||time>=end)continue
    if(time<start){if(event.name==='pageview')previousViews++;continue}
    if(event.name==='pageview'){
     views++;const channel=event.channel?channelLabels[event.channel]||event.channel:'历史记录／未归因';channels.set(channel,(channels.get(channel)||0)+1)
     if(event.session)sessions.add(event.session)
     const day=dayKey(time);days.set(day,(days.get(day)||0)+1)
     // Query strings and fragments are not separate pages.
     const path=event.path?.split(/[?#]/)[0]||'未记录页面'
     const source=event.source?.trim()||'direct'
     pages.set(path,(pages.get(path)||0)+1);sources.set(source,(sources.get(source)||0)+1)
    }else if(vitalNames.includes(event.name as VitalName)&&typeof event.value==='number'&&Number.isFinite(event.value)&&event.value>=0){
     values[event.name as VitalName].push(event.value)
    }
   }
  },
  result(){
   const ranked=(items:Map<string,number>)=>Array.from(items,([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label))
   return {views,previousViews,change:previousViews?Math.round((views-previousViews)/previousViews*100):null,sessions:sessions.size,
    channels:ranked(channels),daily:Array.from(days,([date,views])=>({date,views})),pages:ranked(pages).slice(0,10),sources:ranked(sources).slice(0,10),
    vitals:vitalNames.map(name=>{const sorted=[...values[name]].sort((a,b)=>a-b);return {name,samples:sorted.length,p75:sorted.length?sorted[Math.ceil(sorted.length*.75)-1]:null}})}
  }
 }
}
export type TrafficSummary=ReturnType<ReturnType<typeof trafficAccumulator>['result']>

