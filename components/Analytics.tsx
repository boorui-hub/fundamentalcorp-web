'use client'
import {useReportWebVitals} from 'next/web-vitals'
import {currentAttribution} from '@/lib/attribution-client'
import {classifyAttribution} from '@/lib/attribution'
import {usePathname} from 'next/navigation'
import {useEffect} from 'react'
function send(name:string,value?:number){try{let session=sessionStorage.getItem('ic-session');if(!session){session=crypto.randomUUID();sessionStorage.setItem('ic-session',session)}const attribution=currentAttribution();const source=classifyAttribution(attribution,location.origin).source;sessionStorage.setItem('ic-source',source);navigator.sendBeacon('/api/analytics',new Blob([JSON.stringify({name,value,path:location.pathname,source,session,referrer:attribution.referrer,attribution})],{type:'application/json'}))}catch{}}
export default function Analytics(){const pathname=usePathname();useEffect(()=>send('pageview'),[pathname]);useReportWebVitals(metric=>send(metric.name,metric.value));return null}
