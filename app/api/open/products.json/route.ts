import {cms} from '@/lib/payload'
import {publicOrigin} from '@/lib/seo'
import {openCatalog} from '@/lib/open-data'
export const dynamic='force-dynamic'

/* 公开产品目录：只读、无鉴权、不含联系方式。收录规则与字段白名单在 lib/open-data.ts。 */
export async function GET(){
 const p=await cms()
 const [products,series]=await Promise.all([
  p.find({collection:'products',overrideAccess:false,where:{publicationStatus:{equals:'published'}},limit:500,depth:0,sort:'name'}),
  p.find({collection:'series',overrideAccess:false,where:{publicationStatus:{equals:'published'}},limit:100,depth:0,sort:'sortOrder'}),
 ])
 const body=openCatalog({
  origin:publicOrigin(),
  generatedAt:new Date().toISOString(),
  products:products.docs,
  series:series.docs,
 })
 return Response.json(body,{headers:{
  'Access-Control-Allow-Origin':'*',
  'Cache-Control':'public, max-age=300',
 }})
}
