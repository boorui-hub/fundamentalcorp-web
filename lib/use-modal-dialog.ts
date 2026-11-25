'use client'
import {useEffect,useRef} from 'react'

export function useModalDialog(open:boolean,onClose:()=>void,blocked=false){
 const dialogRef=useRef<HTMLDialogElement>(null)
 const closeRef=useRef(onClose)
 const blockedRef=useRef(blocked)
 closeRef.current=onClose
 blockedRef.current=blocked
 useEffect(()=>{
  const dialog=dialogRef.current
  if(!open||!dialog)return
  const returnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null
  const previousOverflow=document.body.style.overflow
  dialog.showModal()
  document.body.style.overflow='hidden'
  const onCancel=(event:Event)=>{event.preventDefault();if(!blockedRef.current)closeRef.current()}
  const onKeyDown=(event:KeyboardEvent)=>{
   if(event.key!=='Tab')return
   const focusable=[...dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>element.tabIndex>=0&&element.getClientRects().length>0)
   const first=focusable[0],last=focusable[focusable.length-1]
   if(!first||!last)return
   const active=document.activeElement
   if(!dialog.contains(active)||(!event.shiftKey&&active===last)||(event.shiftKey&&active===first)){
    event.preventDefault()
    const target=event.shiftKey?last:first
    target.focus()
   }
  }
  dialog.addEventListener('cancel',onCancel)
  document.addEventListener('keydown',onKeyDown)
  dialog.querySelector<HTMLElement>('[data-modal-autofocus]')?.focus()
  return()=>{
   dialog.removeEventListener('cancel',onCancel)
   document.removeEventListener('keydown',onKeyDown)
   if(dialog.open)dialog.close()
   document.body.style.overflow=previousOverflow
   returnFocus?.focus()
  }
 },[open])
 return dialogRef
}
