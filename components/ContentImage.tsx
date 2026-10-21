import Image from 'next/image'
import type {Media} from '@/payload-types'

export default function ContentImage({image,fallback=false}:{image?:number|Media|null;fallback?:boolean}){
 const media=image&&typeof image==='object'?image:null
 if(!media?.url&&!fallback)return null
 return <Image src={media?.url||'/images/chip.png'} alt={media?.alt||''} width={media?.width||1400} height={media?.height||1200} sizes="(max-width: 760px) 90vw, 600px" className="content-image"/>
}
