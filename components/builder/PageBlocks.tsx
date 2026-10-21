import type {ReactNode} from 'react'
import type {SiteBuilder} from '@/payload-types'
import type {PageBlock} from '@/lib/builder'
import {safeSiteLink} from '@/lib/builder'
import Image from 'next/image'
import Link from 'next/link'
export function PageBlocks({builder,renderPreset}:{builder:SiteBuilder;renderPreset:(block:PageBlock)=>ReactNode}){
 return <div className="builder-page">{builder.layout?.filter(b=>b.enabled!==false).map((b,i)=>{
  const custom=['text','image','imageText'].includes(b.blockType)
  const media='image' in b&&typeof b.image==='object'?b.image:null
  return <div key={b.id||i} id={b.anchor||undefined} data-block={b.blockType} className={`builder-block builder-tone-${b.tone||'inherit'} builder-space-${b.spacing||'inherit'} builder-align-${b.alignment||'left'}`}>
   {custom?<section className={`builder-content builder-content-${b.blockType} ${'imageSide' in b&&b.imageSide==='right'?'image-right':''}`}>
    {media?.url&&<Image src={media.url} alt={media.alt||''} width={media.width||1200} height={media.height||900} sizes="(max-width:760px) 100vw, 50vw"/>}
    {(b.title||b.text||b.subtitle)&&<div className="builder-copy">{b.subtitle&&<p className="eyebrow">{b.subtitle}</p>}{b.title&&<h2>{b.title}</h2>}{b.text&&<p className="builder-prose">{b.text}</p>}</div>}
   </section>:renderPreset(b)}
   {b.blockType!=='hero'&&b.buttonLabel&&safeSiteLink(b.buttonURL)&&<div className="builder-extra-action"><Link href={b.buttonURL!} className="builder-button">{b.buttonLabel} →</Link></div>}
  </div>
 })}</div>
}
