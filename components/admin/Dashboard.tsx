import {headers} from 'next/headers'
import {cms} from '@/lib/payload'
import {dashboardSummary} from '@/lib/dashboard'
import {monthWindow} from '@/lib/metrics'
import {DashboardWorkspace} from './DashboardWorkspace'
export async function Dashboard(){const p=await cms();const {user}=await p.auth({headers:await headers()});if(!user)return null;if(user.role==='editor')return <main className="ic-workspace"><h1>网站内容管理</h1><p>维护产品、应用、新闻和图片，保存草稿后发布。</p><a href="/admin/collections/products">产品管理 →</a><br/><a href="/admin/image-guide">图片尺寸指南 →</a></main>;const summary=await dashboardSummary(user.id,user.role,monthWindow().start);return <DashboardWorkspace summary={summary}/>}
