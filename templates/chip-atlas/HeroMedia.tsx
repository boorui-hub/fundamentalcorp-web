'use client'
import Image from 'next/image'
import {useEffect,useRef,useState} from 'react'
import {Pause,Play} from 'lucide-react'
import {validHeroVideo} from '@/lib/hero-media'
export default function HeroMedia({videoURL,poster,alt,mobilePoster,captions}:{videoURL?:string|null;poster:string;alt:string;mobilePoster?:string|null;captions?:string|null}){
 const host=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null)
 const [visible,setVisible]=useState(false),[allowed,setAllowed]=useState(false),[ready,setReady]=useState(false),[paused,setPaused]=useState(false),[failed,setFailed]=useState(false)
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setAllowed(!media.matches&&!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData);update();media.addEventListener('change',update);const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));if(host.current)observer.observe(host.current);return()=>{observer.disconnect();media.removeEventListener('change',update)}},[])
 useEffect(()=>{const el=video.current;if(!el)return;if(allowed&&visible&&!paused){void el.play().catch((error:DOMException)=>{if(error.name!=='AbortError'){setPaused(true);setReady(false)}})}else el.pause()},[allowed,visible,paused,videoURL])
 const hasVideo=!!videoURL&&validHeroVideo(videoURL)&&allowed&&!failed
 return <><div className={'hero-media'+(mobilePoster?' has-mobile-poster':'')} ref={host}><Image className="industry-hero-image hero-desktop-image" src={poster} alt={alt} fill priority fetchPriority="high" sizes="100vw"/>{mobilePoster&&<Image className="industry-hero-image hero-mobile-image" src={mobilePoster} alt={alt} fill sizes="100vw"/>}{hasVideo&&<video ref={video} className={ready?'hero-video ready':'hero-video'} src={videoURL} muted loop playsInline preload="none" onPlaying={()=>setReady(true)} onError={()=>{setFailed(true);setReady(false)}} aria-hidden="true">{captions&&<track kind="captions" srcLang="zh" label="中文" src={'data:text/vtt;charset=utf-8,'+encodeURIComponent(captions)}/>}</video>}</div>{hasVideo&&visible&&<button className="hero-video-toggle" onClick={()=>setPaused(p=>!p)} aria-label={paused?'播放背景视频':'暂停背景视频'}>{paused?<Play size={15}/>:<Pause size={15}/>}<span>{paused?'播放':'暂停'}</span></button>}</>
}
