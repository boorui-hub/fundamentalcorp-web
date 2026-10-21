import {draftMode} from 'next/headers'
import {NextResponse} from 'next/server'
import {cms} from '@/lib/payload'
import {isEditor} from '@/lib/access'
export async function GET(req:Request){
 const url=new URL(req.url),mode=await draftMode()
 if(url.searchParams.get('exit')==='1'){mode.disable();return new NextResponse(null,{status:303,headers:{Location:'/'}})}
 const {user}=await (await cms()).auth({headers:req.headers})
 if(!isEditor(user))return new Response('请先使用管理员或内容编辑账号登录。',{status:403,headers:{'Cache-Control':'no-store'}})
 mode.enable();return new NextResponse(null,{status:303,headers:{Location:'/'}})
}
