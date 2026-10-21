'use client'
import {useEffect} from 'react'
import {usePathname} from 'next/navigation'
export default function Effects(){const path=usePathname();useEffect(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches)return
 const targets=document.querySelectorAll<HTMLElement>('.industry-heading,.industry-process>div,.industry-news>a')
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('anim-rise');observer.unobserve(entry.target)}}),{threshold:.08})
 targets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el)})
 return()=>{observer.disconnect();targets.forEach(el=>el.classList.remove('reveal-ready','anim-rise'))}
 },[path]);return null}
