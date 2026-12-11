'use client'
import {Cpu,Menu} from 'lucide-react'
import {useEffect} from 'react'
import Link from 'next/link'
import {useNav,usePreferences} from '@payloadcms/ui'
import {PREFERENCE_KEYS} from 'payload/shared'

export function AdminHeader(){
 const {hydrated,navOpen,setNavOpen}=useNav()
 const {setPreference}=usePreferences()
 useEffect(()=>{
  if(!hydrated)return
  if(window.innerWidth>800&&!navOpen){
   setNavOpen(true)
   void setPreference(PREFERENCE_KEYS.NAV,{open:true},true)
  }
  const closeOnNarrowScreen=()=>{if(window.innerWidth<=800)setNavOpen(false)}
  window.addEventListener('resize',closeOnNarrowScreen)
  return ()=>window.removeEventListener('resize',closeOnNarrowScreen)
 },[hydrated,navOpen,setNavOpen,setPreference])
 return <header className="ic-admin-topbar">
  <Link className="ic-admin-topbar__brand" href="/admin" aria-label="Fundamental 工作台首页"><span className="ic-admin-topbar__mark"><Cpu size={22} aria-hidden="true"/></span><span>Fundamental 工作台</span></Link>
  <span className="ic-admin-topbar__section">销售与内容管理</span>
  <nav aria-label="后台快捷入口"><Link href="/admin">概览</Link><Link href="/admin/pipeline">销售管道</Link><Link href="/admin/globals/site-builder">模板与设计</Link><Link href="/" target="_blank" rel="noopener noreferrer">访问官网 ↗</Link></nav>
  <button type="button" className="ic-admin-nav-toggle" aria-expanded={navOpen} aria-label={navOpen?'收起导航':'打开导航'} onClick={()=>setNavOpen(!navOpen)}><Menu size={20}/></button>
 </header>
}
