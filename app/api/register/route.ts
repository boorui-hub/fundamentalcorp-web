import {cms} from '@/lib/payload'
import {acceptRequest} from '@/lib/request'
import {registrationSchema} from '@/lib/registration'
export async function POST(req:Request){
 if(!acceptRequest(req,'registration',5))return Response.json({error:'请求过于频繁或来源无效，请稍后重试。'},{status:429})
 const raw=await req.text();if(raw.length>5000)return Response.json({error:'请求内容过长。'},{status:413})
 let input;try{input=JSON.parse(raw)}catch{return Response.json({error:'请求格式不正确。'},{status:400})}
 const parsed=registrationSchema.safeParse(input);if(!parsed.success)return Response.json({error:parsed.error.issues[0]?.message||'请检查注册资料。'},{status:400})
 try{const p=await cms();if(!(await p.count({collection:'users'})).totalDocs)return Response.json({error:'系统尚未初始化，请先由负责人创建首位管理员。'},{status:409})
 const {name,email,password}=parsed.data
 const existing=await p.count({collection:'users',where:{email:{equals:email}}})
 if(!existing.totalDocs){try{await p.create({collection:'users',context:{publicRegistration:true},data:{name,email,password,role:'sales',approved:false}})}catch(error){if(!(await p.count({collection:'users',where:{email:{equals:email}}})).totalDocs)throw error}}
 return Response.json({ok:true,message:'注册申请已受理。新账号需由管理员审核启用；已有账号可返回登录。'})
 }catch{return Response.json({error:'暂时无法注册，请稍后重试。'},{status:503})}
}
