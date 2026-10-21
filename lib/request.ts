const buckets=new Map<string,{count:number;until:number}>()
export function acceptRequest(req:Request,kind:string,limit:number){
 const origin=req.headers.get('origin')
 if(origin){try{const url=new URL(origin);if(!['http:','https:'].includes(url.protocol)||url.host!==(req.headers.get('host')||new URL(req.url).host))return false}catch{return false}}
 // Forwarded headers are client controlled unless the ingress overwrites them.
 const forwarded=process.env.TRUST_PROXY_IP_HEADER==='x-forwarded-for'
  ? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  : undefined
 const key=kind+':'+(forwarded||'unidentified'),now=Date.now()
 for(const [k,v] of buckets)if(v.until<now)buckets.delete(k)
 const bucket=buckets.get(key)||{count:0,until:now+60000};bucket.count++;buckets.set(key,bucket);return bucket.count<=limit
}
