import {cms} from '@/lib/payload'
import path from 'node:path'
import fs from 'node:fs/promises'
export async function GET(_req:Request,{params}:{params:Promise<{token:string}>}){
 const {token}=await params;if(!/^[a-f0-9]{64}$/.test(token))return new Response('链接无效',{status:404})
 const p=await cms();const {docs}=await p.find({collection:'document-requests',where:{and:[{token:{equals:token}},{status:{equals:'approved'}},{expiresAt:{greater_than:new Date().toISOString()}}]},depth:0,limit:1})
 if(!docs[0])return new Response('链接无效或已过期',{status:404})
 const id=typeof docs[0].document==='object'?docs[0].document.id:docs[0].document
 const doc=await p.findByID({collection:'documents',id,depth:0})
 if(doc.publicationStatus!=='published'||!doc.filename)return new Response('资料已下架',{status:404})
 try{const bytes=await fs.readFile(path.join(process.cwd(),'private/documents',path.basename(doc.filename)));return new Response(bytes,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(doc.filename)}`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})}catch{return new Response('文件暂时不可用，请联系工程师',{status:503})}
}
