import {AuthScreen} from '@/components/admin/AuthScreen'
import LocalTestLogin from '@/components/admin/LocalTestLogin'
import {headers} from 'next/headers'
import {localTestLoginEnabled} from '@/lib/local-test-login'
import {cms} from '@/lib/payload'
export const dynamic='force-dynamic'
export const metadata={title:'登录 | Fundamental 管理系统'}
export default async function Page({searchParams}:{searchParams:Promise<{manual?:string}>}){if((await searchParams).manual!=='1'&&localTestLoginEnabled((await headers()).get('host')))return <LocalTestLogin/>;const count=await (await cms()).count({collection:'users'});return <AuthScreen firstUser={count.totalDocs===0}/>}
