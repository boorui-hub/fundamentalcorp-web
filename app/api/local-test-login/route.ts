import {NextResponse} from 'next/server'
import {cms} from '@/lib/payload'
import {localTestRequestAllowed} from '@/lib/local-test-login'
export async function POST(req:Request){if(!localTestRequestAllowed(req.headers))return NextResponse.json({error:'Not available'},{status:404});const email=process.env.LOCAL_TEST_EMAIL,password=process.env.LOCAL_TEST_PASSWORD;if(!email||!password)return NextResponse.json({error:'本地测试账号未配置'},{status:503});try{const result=await (await cms()).login({collection:'users',data:{email,password}});const res=NextResponse.json({ok:true});res.headers.set('Cache-Control','no-store');res.cookies.set('payload-token',result.token!,{httpOnly:true,sameSite:'lax',path:'/',maxAge:7200});return res}catch{return NextResponse.json({error:'本地测试登录失败，请使用正常登录。'},{status:401})}}

