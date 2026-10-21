import {attributionSchema,classifyAttribution} from '@/lib/attribution'
import {z} from 'zod'
import {visitorMetadata,cleanReferrer} from '@/lib/visitor'
import {cms} from '@/lib/payload'
import {acceptRequest} from '@/lib/request'
import config from '@payload-config'
import {REST_GET,REST_DELETE} from '@payloadcms/next/routes'
// The public collector shares the collection URL; retain authenticated CMS reads/deletes.
export const GET=(req:Request)=>REST_GET(config)(req,{params:Promise.resolve({slug:['analytics']})})
export const DELETE=(req:Request)=>REST_DELETE(config)(req,{params:Promise.resolve({slug:['analytics']})})
const schema=z.object({name:z.enum(['pageview','LCP','INP','CLS','FCP','TTFB']),value:z.number().finite().nonnegative().optional(),path:z.string().startsWith('/').max(300),source:z.string().max(100),session:z.uuid(),attribution:attributionSchema.optional(),referrer:z.string().max(2000).optional()})
export async function POST(req:Request){if(!acceptRequest(req,'analytics',120))return new Response(null,{status:429});const raw=await req.text();if(raw.length>5000)return new Response(null,{status:413});try{const data=schema.safeParse(JSON.parse(raw));if(!data.success)return new Response(null,{status:400});const {attribution,...event}=data.data;const classified=classifyAttribution(attribution||{utmSource:event.source==='direct'?undefined:event.source,referrer:event.referrer},new URL(req.url).origin);await (await cms()).create({collection:'analytics',data:{...event,...classified,path:data.data.path.split(/[?#]/)[0],...(data.data.name==='pageview'?visitorMetadata(req):{}),referrer:data.data.name==='pageview'?cleanReferrer(classified.referrer||undefined):null}});return new Response(null,{status:204})}catch{return new Response(null,{status:503})}}
