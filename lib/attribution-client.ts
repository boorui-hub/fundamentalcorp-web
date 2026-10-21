'use client'
import {attributionSchema,type AttributionInput} from './attribution'
const KEY='ic-attribution-v1',TTL=30*60*1000
let memory:{data:AttributionInput;at:number;signature:string}|undefined
export function currentAttribution():AttributionInput{const now=Date.now(),u=new URL(location.href),query=u.searchParams;let old=memory;try{const stored=JSON.parse(sessionStorage.getItem(KEY)||'null');if(stored&&attributionSchema.safeParse(stored.data).success&&typeof stored.at==='number'&&typeof stored.signature==='string')old=stored}catch{}
 const marker=(['gclid','gbraid','wbraid','msclkid'] as const).find(k=>!!query.get(k));const tagged=!!(query.get('utm_source')||query.get('utm_medium')||query.get('utm_campaign')||marker);const signature=JSON.stringify([query.get('utm_source'),query.get('utm_medium'),query.get('utm_campaign'),marker]);let data:AttributionInput
 if(old&&now-old.at<TTL&&(!tagged||signature===old.signature))data=old.data;else{let referrer='';try{const ref=new URL(document.referrer);if(ref.origin!==u.origin&&['http:','https:'].includes(ref.protocol))referrer=(ref.origin+ref.pathname).slice(0,500)}catch{}data={utmSource:query.get('utm_source')?.slice(0,100),utmMedium:query.get('utm_medium')?.slice(0,100),utmCampaign:query.get('utm_campaign')?.slice(0,200),clickType:marker,referrer,landingPath:u.pathname.slice(0,300)}}
 memory={data,at:now,signature:tagged?signature:old?.signature||''};try{sessionStorage.setItem(KEY,JSON.stringify(memory))}catch{}return data}
