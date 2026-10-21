import {isIP} from 'node:net'

export function trustedClientIP(headers:Headers,proxyHeader=process.env.TRUST_PROXY_IP_HEADER){
 if(proxyHeader!=='x-forwarded-for')return null
 const value=headers.get('x-forwarded-for')?.split(',')[0]?.trim()
 return value&&isIP(value)?value:null
}
export function visitorMetadata(req:Request){
 let referrer:string|null=null
 // The Referer on an API request is the current page, not the acquisition source.
 return {ipAddress:trustedClientIP(req.headers),userAgent:req.headers.get('user-agent')?.slice(0,512)||null,referrer}
}
export function cleanReferrer(value:string|undefined){
 if(!value)return null
 try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?`${url.origin}${url.pathname}`.slice(0,500):null}catch{return null}
}
