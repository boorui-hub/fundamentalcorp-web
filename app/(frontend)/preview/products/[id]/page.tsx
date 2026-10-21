import {headers} from 'next/headers'
import {notFound,redirect} from 'next/navigation'
import {cms} from '@/lib/payload'
import {getSiteTemplate} from '@/lib/site-template'
import {getServerLocale} from '@/lib/locale'
export async function generateMetadata(){const locale=await getServerLocale();return {title:locale==='zh'?'产品预览':'Product preview',robots:{index:false,follow:false}}}
export default async function Preview({params}:{params:Promise<{id:string}>}){
 const locale=await getServerLocale()
 const p=await cms()
 const {user}=await p.auth({headers:await headers()})
 if(!user)redirect('/admin/login')
 const id=Number((await params).id)
 if(!Number.isSafeInteger(id)||id<1)notFound()
 const result=await p.find({collection:'products',where:{id:{equals:id}},limit:1,user,overrideAccess:false,locale})
 const d=result.docs[0]
 if(!d)notFound()
 const {template}=await getSiteTemplate(locale)
 const View=template.pages.Product
 return <><div style={{padding:'115px 24px 20px',background:'#fff3d5',color:'#453a1e'}}>内部预览 · 保存后的内容 · 当前状态：{d.publicationStatus==='published'?'已发布':'草稿'}。<a href={`/admin/collections/products/${d.id}`}>返回编辑</a></div><View d={d}/></>
}
