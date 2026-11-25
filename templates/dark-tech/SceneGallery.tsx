'use client'

import Image from 'next/image'
import Link from 'next/link'
import {useId,useRef,useState} from 'react'
import {motion,useReducedMotion,useScroll,useTransform} from 'framer-motion'
import {ArrowDown,ArrowUpRight} from 'lucide-react'
import type {Application,Product} from '@/payload-types'
import {applicationImage} from '@/lib/application-content'
import {useI18n} from './i18n'
import './scene-gallery.css'

const number=(n:number)=>String(n).padStart(2,'0')

function getAppInfo(app: Application, locale: string) {
  if (locale === 'zh') return { title: app.title, headline: app.headline || app.title, desc: app.description }
  const mapping: Record<string, { en: { title: string; headline: string; desc: string }; vi: { title: string; headline: string; desc: string } }> = {
    'smart-car': {
      en: { title: 'Smart Cockpit', headline: 'From Startup to Every Journey', desc: 'Wide-temperature storage for clusters and IVI, with reliability parameters confirmed per ordering code.' },
      vi: { title: 'Buồng lái thông minh', headline: 'Từ lúc khởi động đến mọi hành trình', desc: 'Bộ nhớ dải nhiệt rộng cho cụm đồng hồ và IVI, thông số độ tin cậy xác nhận theo mã hàng.' }
    },
    'industrial-pc': {
      en: { title: 'Industrial PC & Automation', headline: 'Hardware-Level PLP & Anti-Sulfuration', desc: 'Guarding against strong vibration and grid dips for 24/7 uninterrupted industrial operations.' },
      vi: { title: 'Máy tính công nghiệp & Tự động hóa', headline: 'Bảo vệ mất điện phần cứng PLP & chống lưu huỳnh', desc: 'Chống rung lắc và sụt áp điện lưới cho hoạt động liên tục 24/7.' }
    },
    'xr-ar': {
      en: { title: 'XR / AR Wearables', headline: 'Ultra-Compact Form Factor & Microsecond Burst', desc: 'Engineered for spatial computing with deep sleep modes and high burst read performance.' },
      vi: { title: 'Thiết bị đeo XR / AR', headline: 'Đóng gói siêu nhỏ gọn & tốc độ micro giây', desc: 'Thiết kế cho điện toán không gian với chế độ ngủ sâu và tốc độ truy xuất cao.' }
    }
  }
  const item = mapping[app.slug]
  if (!item) return { title: app.title, headline: app.headline || app.title, desc: app.description }
  const localized = locale === 'vi' ? item.vi : item.en
  return { title: localized.title, headline: localized.headline, desc: localized.desc }
}

function Scene({
  app,
  products,
  index,
  total,
  id,
  nextId,
  animate
}:{
  app:Application;
  products:Product[];
  index:number;
  total:number;
  id:string;
  nextId?:string;
  animate:boolean
}){
  const {t, locale} = useI18n()
  const host=useRef<HTMLElement>(null)
  const {scrollYProgress}=useScroll({target:host,offset:['start end','end start']})
  const y=useTransform(scrollYProgress,[0,1],['-4%','4%'])
  const media=applicationImage(app,true)
  const related=products.filter(p=>p.applications?.some(a=>a===app.industry)||p.scenarios?.some(a=>(typeof a==='object'?a.id:a)===app.id))
  const info = getAppInfo(app, locale)

  return (
    <article className="scene-story" id={id} ref={host} aria-labelledby={id+'-title'}>
      <div className="scene-frame">
        <motion.div className="scene-image" style={animate?{y}:undefined}>
          <Image src={media.src} alt={media.alt} fill sizes="100vw" quality={85}/>
        </motion.div>
        <div className="scene-shade" aria-hidden="true"/>
        <div className="scene-topline">
          <span>{number(index+1)} / {number(total)} <i/> {app.eyebrow||'EMBEDDED APPLICATION'}</span>
          {media.illustration && <small>{t('apps.illustration', '应用场景示意')}</small>}
        </div>
        <div className="scene-copy">
          <span className="scene-category">{info.title}</span>
          <h3 id={id+'-title'}>{info.headline}</h3>
          {info.desc && <p>{info.desc}</p>}
          <Link className="scene-detail" href={'/applications/'+app.slug}>
            {locale === 'zh' ? `探索${info.title}` : `Explore ${info.title}`} <ArrowUpRight size={21} aria-hidden="true"/>
          </Link>
        </div>
        <div className="scene-bottomline">
          <div className="scene-related">
            {related.length ? related.slice(0,3).map(p=>(
              <Link href={'/products/'+p.slug} key={p.id}>
                {p.category}
                {p.isSample ? (locale === 'zh' ? ' · 参考配置' : ' · Reference') : ''}
                <ArrowUpRight size={14} aria-hidden="true"/>
              </Link>
            )) : (
              <span>{locale === 'zh' ? '具体产品适配请咨询工程师' : (locale === 'vi' ? 'Liên hệ kỹ sư để xác nhận' : 'Consult engineers for compatibility')}</span>
            )}
          </div>
          {nextId ? (
            <a href={'#'+nextId} className="scene-next">
              {locale === 'zh' ? '下一个场景' : (locale === 'vi' ? 'Kịch bản tiếp theo' : 'Next Application')} <ArrowDown size={17} aria-hidden="true"/>
            </a>
          ) : (
            <Link href="/applications" className="scene-next">
              {locale === 'zh' ? '全部应用' : (locale === 'vi' ? 'Tất cả ứng dụng' : 'All Applications')} <ArrowUpRight size={17} aria-hidden="true"/>
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

export default function SceneGallery({applications,products}:{applications:Application[];products:Product[]}){
  const {t, locale} = useI18n()
  const id=useId().replace(/:/g,'')
  const reduced=useReducedMotion()
  const [effects,setEffects]=useState(true)
  const animate=effects&&!reduced
  const sceneId=(index:number)=>`scene-${id}-${index}`

  if(!applications.length) {
    return (
      <div className="scene-empty">
        {locale === 'zh' ? '应用资料整理中。' : 'Application docs being updated.'}
        <Link href="/inquiry">
          {t('apps.submit_proj', '提交应用需求')} <ArrowUpRight size={18}/>
        </Link>
      </div>
    )
  }

  const motionBtnText = reduced
    ? (locale === 'zh' ? '已减少动态效果' : 'Reduced Motion')
    : effects
      ? (locale === 'zh' ? '关闭画面动效' : 'Disable Motion')
      : (locale === 'zh' ? '开启动效' : 'Enable Motion')

  return (
    <div className="scene-gallery" data-motion={animate?'on':'off'}>
      <div className="scene-directory">
        <div className="scene-guide">
          <span>
            <ArrowDown size={17} aria-hidden="true"/>
            {locale === 'zh' ? ' 向下滚动，走进应用现场' : (locale === 'vi' ? ' Cuộn xuống để khám phá' : ' Scroll down to explore')}
          </span>
          <button type="button" aria-pressed={!effects||!!reduced} disabled={!!reduced} onClick={()=>setEffects(value=>!value)}>
            {motionBtnText}
          </button>
        </div>
        <nav aria-label={locale === 'zh' ? '跳转行业场景' : 'Jump to scene'}>
          {applications.map((app,index)=>{
            const info = getAppInfo(app, locale)
            return (
              <a href={'#'+sceneId(index)} key={app.id}>
                <small>{number(index+1)}</small>
                {info.title}
                <ArrowDown size={14} aria-hidden="true"/>
              </a>
            )
          })}
        </nav>
      </div>
      {applications.map((app,index)=>(
        <Scene
          key={app.id}
          app={app}
          products={products}
          index={index}
          total={applications.length}
          id={sceneId(index)}
          nextId={index<applications.length-1?sceneId(index+1):undefined}
          animate={!!animate}
        />
      ))}
    </div>
  )
}
