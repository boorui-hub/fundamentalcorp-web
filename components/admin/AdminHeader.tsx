'use client'
import {Cpu} from 'lucide-react'
import {useEffect} from 'react'
import Link from 'next/link'
import {useNav} from '@payloadcms/ui'

export function AdminHeader(){
 const {hydrated,setNavOpen}=useNav()
 useEffect(()=>{
  if(!hydrated)return
  if(window.innerWidth>=1200)setNavOpen(true)
  const closeOnNarrowScreen=()=>{if(window.innerWidth<=800)setNavOpen(false)}
  window.addEventListener('resize',closeOnNarrowScreen)
  return ()=>window.removeEventListener('resize',closeOnNarrowScreen)
 },[hydrated,setNavOpen])
 return <header className="ic-admin-topbar">
  <Link className="ic-admin-topbar__brand" href="/admin" aria-label="IC 芯存工作台首页"><span className="ic-admin-topbar__mark"><Cpu size={22} aria-hidden="true"/></span><span>芯存工作台</span></Link>
  <span className="ic-admin-topbar__section">销售与内容管理</span>
  <nav aria-label="后台快捷入口"><Link href="/admin">概览</Link><Link href="/admin/pipeline">销售管道</Link><Link href="/admin/globals/site-builder">模板与设计</Link><Link href="/" target="_blank" rel="noopener noreferrer">访问官网 ↗</Link></nav>
 </header>
}
