import {classifyAttribution} from '@/lib/attribution'
import {cms} from '@/lib/payload'
import {inquirySchema,richText} from '@/lib/lead'
import {acceptRequest} from '@/lib/request'
export async function POST(req:Request){
 if(!acceptRequest(req,'lead',10))return Response.json({error:'请求过于频繁或来源无效，请稍后重试。'},{status:429})
 const raw=await req.text();if(raw.length>20000)return Response.json({error:'内容过长。'},{status:413})
 let input;try{input=JSON.parse(raw)}catch{return Response.json({error:'请求格式无效。'},{status:400})}
 const parsed=inquirySchema.safeParse(input);if(!parsed.success)return Response.json({error:'请检查必填字段，需求至少 10 个字，并同意隐私政策。'},{status:400})
 const {consent,website,requirement,attribution,scenario,document,productId,...data}=parsed.data
 try{
  const p=await cms()
  const scene= scenario?(await p.find({collection:'applications',overrideAccess:false,where:{slug:{equals:scenario}},depth:0,limit:1})).docs[0]:undefined
  if(scenario&&!scene)return Response.json({error:'应用场景已下架，请刷新后重新选择。'},{status:400})
  if(document){const result=await p.find({collection:'documents',where:{and:[{id:{equals:Number(document)}},{publicationStatus:{equals:'published'}}]},depth:0,limit:1});if(!result.totalDocs)return Response.json({error:'所申请资料已下架。'},{status:400})}
  if(productId){const result=await p.find({collection:'products',overrideAccess:false,where:{id:{equals:Number(productId)}},depth:0,limit:1});if(!result.totalDocs)return Response.json({error:'所选产品已下架。'},{status:400})}
  let lead=(await p.find({collection:'leads',where:{submissionId:{equals:data.submissionId}},limit:1})).docs[0]
  if(!lead){try{
   const {source:acquisitionSource,referrer,...acquisition}=classifyAttribution(attribution||{utmSource:data.utmSource==='direct'?undefined:data.utmSource},new URL(req.url).origin)
   lead=await p.create({collection:'leads',data:{...data,application:scene?.industry||data.application,scenario:scene?.id,requestedProduct:productId?Number(productId):undefined,...acquisition,utmSource:acquisitionSource,acquisitionReferrer:referrer,requirement:richText(requirement),source:'website_inquiry',status:'new',consentAt:new Date().toISOString()}})
  }catch(error){lead=(await p.find({collection:'leads',where:{submissionId:{equals:data.submissionId}},limit:1})).docs[0];if(!lead)throw error}}
  if(document){const where={submissionId:{equals:data.submissionId}};if(!(await p.count({collection:'document-requests',where})).totalDocs){try{await p.create({collection:'document-requests',data:{lead:lead.id,document:Number(document),submissionId:data.submissionId,status:'pending'}})}catch(error){if(!(await p.count({collection:'document-requests',where})).totalDocs)throw error}}}
  return Response.json({ok:true})
 }catch(error){console.error('Inquiry persistence failed',error);return Response.json({error:'暂时无法提交，请稍后重试。'},{status:503})}
}
