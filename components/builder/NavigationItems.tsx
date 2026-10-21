'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import type {SiteBuilder} from '@/payload-types'
import {safeSiteLink} from '@/lib/builder'
export function NavigationItems({items,onNavigate}:{items:SiteBuilder['navigation'];onNavigate?:()=>void}){
 const path=usePathname()
 const close=(e:React.MouseEvent<HTMLAnchorElement>)=>{e.currentTarget.closest('details')?.removeAttribute('open');onNavigate?.()}
 return <>{items?.map((item,i)=>item.children?.length?<details className="builder-nav-group" key={item.id||i} onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus()}}}>
  <summary>{item.label}<span aria-hidden="true">⌄</span></summary><div className="builder-submenu"><Link href={safeSiteLink(item.url)?item.url:'/'} onClick={close}>查看{item.label} →</Link>{item.children.map((child,j)=><Link key={child.id||j} href={safeSiteLink(child.url)?child.url:'/'} onClick={close} aria-current={path===child.url?'page':undefined}>{child.label}</Link>)}</div>
 </details>:<Link key={item.id||i} href={safeSiteLink(item.url)?item.url:'/'} onClick={close} aria-current={path===item.url?'page':undefined}>{item.label}</Link>)}</>
}
