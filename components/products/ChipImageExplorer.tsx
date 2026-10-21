'use client'

import Image from 'next/image'
import {useEffect,useId,useRef,useState,type PointerEvent,type KeyboardEvent} from 'react'
import {Expand,Minus,Plus,RotateCcw,X} from 'lucide-react'
import type {Media,Product} from '@/payload-types'

type ProductInfo=Pick<Product,'name'|'category'|'package'|'interface'|'capacity'|'temperature'|'isSample'>
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value))

export default function ChipImageExplorer({product,image}:{product:ProductInfo;image?:Media|number|null}){
 const media=typeof image==='object'&&image?.url?image:null
 const src=media?.url||'/images/chip.png'
 const alt=media?.alt||'嵌入式存储芯片通用封装示意图'
 const id=useId(),dialog=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null)
 const drag=useRef<{pointer:number;x:number;y:number;px:number;py:number}|null>(null)
 const [active,setActive]=useState(0),[open,setOpen]=useState(false),[zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0}),[dragging,setDragging]=useState(false)
 const points=[
  {name:'封装',value:product.package||'封装规格待确认',detail:`工作温度：${product.temperature||'待确认'}。核对封装尺寸与焊盘定义后，再进行板级设计。`,x:'66%',y:'61%'},
  {name:'接口',value:product.interface||product.category,detail:'核对主控支持的接口、供电与时序要求，确认系统连接方案。',x:'31%',y:'64%'},
  {name:'容量',value:product.capacity||'容量范围待确认',detail:'结合系统、应用和数据空间需求，确认目标容量及可用空间。',x:'52%',y:'35%'},
 ]
 const point=points[active]
 useEffect(()=>{
  if(!open)return
  const previous=document.body.style.overflow
  document.body.style.overflow='hidden'
  return()=>{document.body.style.overflow=previous}
 },[open])
 function reset(){setZoom(1);setPan({x:0,y:0});setDragging(false);drag.current=null}
 function changeZoom(amount:number){setZoom(value=>clamp(Math.round((value+amount)*100)/100,1,3));setPan({x:0,y:0})}
 function openImage(){reset();dialog.current?.showModal();setOpen(true)}
 function move(x:number,y:number){const bounds=stage.current?.getBoundingClientRect();if(!bounds)return;setPan({x:clamp(x,-bounds.width*(zoom-1)/2,bounds.width*(zoom-1)/2),y:clamp(y,-bounds.height*(zoom-1)/2,bounds.height*(zoom-1)/2)})}
 function pointerDown(e:PointerEvent<HTMLDivElement>){if(zoom===1||!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={pointer:e.pointerId,x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};setDragging(true)}
 function pointerMove(e:PointerEvent<HTMLDivElement>){const d=drag.current;if(d&&d.pointer===e.pointerId)move(d.px+e.clientX-d.x,d.py+e.clientY-d.y)}
 function stopDrag(){drag.current=null;setDragging(false)}
 function keys(e:KeyboardEvent<HTMLDivElement>){
  if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault()
  if(e.key==='+'||e.key==='=')changeZoom(.5)
  if(e.key==='-')changeZoom(-.5)
  if(e.key==='0')reset()
  if(e.key==='ArrowLeft')move(pan.x+40,pan.y)
  if(e.key==='ArrowRight')move(pan.x-40,pan.y)
  if(e.key==='ArrowUp')move(pan.x,pan.y+40)
  if(e.key==='ArrowDown')move(pan.x,pan.y-40)
 }
 return <div className="chip-image-explorer" data-chip-explorer={product.category}>
  <div className="chip-image-scene">
   <span className="chip-image-wordmark" aria-hidden="true">{product.category}</span>
   <button className="chip-image-open" type="button" onClick={openImage} aria-label={`放大查看 ${product.name} 图片`} aria-haspopup="dialog">
    <Image src={src} alt={alt} width={media?.width||1400} height={media?.height||1200} sizes="(max-width:760px) 90vw, 50vw" draggable={false}/>
    <span className="chip-image-open-label"><Expand size={16} aria-hidden="true"/>放大查看</span>
   </button>
   <div className="chip-image-points" role="group" aria-label="图片信息标记">
    {points.map((p,i)=><button key={p.name} className="chip-image-point" type="button" style={{left:p.x,top:p.y}} aria-pressed={active===i} aria-controls={id+'-info'} aria-label={`${String(i+1).padStart(2,'0')} 查看${p.name}信息`} onClick={()=>setActive(i)}><span>{String(i+1).padStart(2,'0')}</span></button>)}
   </div>
   <span className="chip-image-caption">{media?'产品图片':'通用封装示意'} · 点击标记查看信息</span>
  </div>
  <div className="chip-image-info" id={id+'-info'} aria-live="polite" aria-atomic="true">
   <span className="chip-image-info-index">0{active+1} / {point.name}</span>
   <strong>{point.value}</strong>
   <p>{point.detail}</p>
   <small>{product.isSample?'系列示例，具体参数待确认。':'具体参数以确认后的产品规格书为准。'}</small>
  </div>
  <dialog ref={dialog} className="chip-image-dialog" aria-labelledby={id+'-title'} aria-describedby={id+'-help'} onClose={()=>{setOpen(false);reset()}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
   <div className="chip-image-viewer">
    <header><div><span>PRODUCT IMAGE</span><h2 id={id+'-title'}>{product.name}</h2></div><button type="button" className="chip-image-close" autoFocus aria-label="关闭图片预览" onClick={()=>dialog.current?.close()}><X size={23}/></button></header>
    <div ref={stage} className="chip-image-zoom-stage" role="region" aria-label="图片画布，使用加减键缩放、方向键移动，0 键复位" tabIndex={0} data-zoomed={zoom>1} data-dragging={dragging} onKeyDown={keys} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}>
     {open&&<Image src={src} alt={alt} width={media?.width||1400} height={media?.height||1200} sizes="90vw" draggable={false} style={{transform:`translate(${pan.x}px,${pan.y}px) scale(${zoom})`}}/>}
    </div>
    <footer><p id={id+'-help'}>放大后拖动查看细节；也可用方向键移动。<small>{media?'产品图片':'通用封装示意，非具体型号实物图'}</small></p><div className="chip-image-zoom-controls" role="group" aria-label="图片缩放"><button type="button" onClick={()=>changeZoom(-.5)} disabled={zoom===1} aria-label="缩小图片"><Minus size={20}/></button><output aria-live="polite" aria-label="缩放比例">{Math.round(zoom*100)}%</output><button type="button" onClick={()=>changeZoom(.5)} disabled={zoom===3} aria-label="放大图片"><Plus size={20}/></button><button type="button" onClick={reset} aria-label="复位图片"><RotateCcw size={19}/></button></div></footer>
   </div>
  </dialog>
 </div>
}
