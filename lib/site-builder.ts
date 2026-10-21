import {cache} from 'react'
import {draftMode,headers} from 'next/headers'
import {cms} from './payload'
import {isEditor} from './access'
import {getServerLocale,type SiteLocale} from './locale'
export const siteBuilder=cache(async(locale?:SiteLocale)=>{
 const L=locale??await getServerLocale()
 const p=await cms();let preview=false
 try{if((await draftMode()).isEnabled){const {user}=await p.auth({headers:await headers()});preview=isEditor(user)}}catch{/* CLI callers have no request context. */}
 // No public REST access to this global. Public rendering explicitly reads the published version.
 const builder=await p.findGlobal({slug:'site-builder',draft:preview,overrideAccess:true,depth:1,locale:L})
 return {builder,preview}
})
