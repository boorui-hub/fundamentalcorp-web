import type {CSSProperties} from 'react'
import type {SiteBuilder} from '@/payload-types'
export function builderStyle(builder?:SiteBuilder):CSSProperties{
 if(!builder?.customStyles)return {}
 const s=builder.styles
 const color=(v:string|null|undefined,f:string)=>/^#[0-9a-f]{6}$/i.test(v||'')?v!:f
 const bounded=(v:number|null|undefined,f:number,min:number,max:number)=>Math.max(min,Math.min(max,Number.isFinite(v)?v!:f))
 return {'--primary':color(s?.primary,'#0065a8'),'--accent':color(s?.accent,'#eab44d'),'--builder-bg':color(s?.background,'#ffffff'),'--builder-font-size':bounded(s?.fontSize,16,14,20)+'px','--builder-width':bounded(s?.contentWidth,1320,960,1600)+'px','--builder-space':bounded(s?.sectionSpacing,80,32,144)+'px','--builder-heading':s?.headingScale==='small'?'36px':s?.headingScale==='large'?'60px':'48px','--builder-font':s?.font==='serif'?"Georgia,'Songti SC','SimSun',serif":"Arial,'Microsoft YaHei','PingFang SC',sans-serif"} as CSSProperties
}
