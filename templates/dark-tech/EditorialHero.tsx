'use client'

import Image from 'next/image'
import Link from 'next/link'
import {ArrowDown,ArrowUpRight} from 'lucide-react'
import HeroMedia from './HeroMedia'
import type {Media,SiteSetting} from '@/payload-types'
import {useI18n} from './i18n'

export default function EditorialHero({brand='Fundamental',videoURL,poster,settings}:{brand?:string;videoURL?:string|null;poster?:number|Media|null;settings?:SiteSetting}){
  const {t, locale} = useI18n()
  const displayBrand = locale === 'zh' ? (brand || 'Fundamental') : 'Fundamental'
  const media=typeof poster==='object'?poster:null
  const video=typeof settings?.heroVideo==='object'?settings.heroVideo:null
  const custom=!!(media?.url||video?.url||videoURL)

  const line1 = locale === 'zh' ? (settings?.heroTitleLine1||'方寸之间，') : 'Precision in Every Layer,'
  const line2 = locale === 'zh' ? (settings?.heroTitleLine2||'承载无限可能。') : 'Powering Next-Gen Intelligence.'
  const desc = locale === 'zh' ? (settings?.heroDescription||'从系统启动到数据保存，为下一款智能设备选择合适的存储。') : 'From system boot to high-reliability data persistence, tailored for next-generation intelligence.'

  return (
    <section className={'memory-hero'+(custom?' memory-hero--media':'')} aria-label={locale === 'zh' ? 'IC 嵌入式存储' : 'IC Embedded Memory'}>
      {custom && (
        <HeroMedia
          videoURL={video?.url||videoURL}
          poster={media?.url||'/images/industry/circuit.jpg'}
          alt={media?.alt || (locale === 'zh' ? '精密电路与芯片场景' : 'Precision circuit scene')}
          mobilePoster={typeof settings?.heroMobilePoster==='object'?settings.heroMobilePoster?.url:null}
          captions={video?.captions}
        />
      )}
      <div className="memory-hero-main">
        <div className="memory-hero-copy">
          <p className="memory-overline">
            {locale === 'zh' ? 'EMBEDDED MEMORY / 嵌入式存储' : 'EMBEDDED MEMORY ECOSYSTEM'}
          </p>
          <div className="memory-brand"><b>IC</b><span>{displayBrand}</span></div>
          <h1>{line1}<br/>{line2}</h1>
          <p className="memory-description">{desc}</p>
          <div className="memory-actions">
            <Link href="/products" className="industry-button">
              {locale === 'zh' ? '探索存储产品' : (locale === 'vi' ? 'Khám phá sản phẩm' : 'Explore Products')} <ArrowUpRight size={19}/>
            </Link>
            <Link href="/inquiry" className="memory-consult">
              {locale === 'zh' ? '与工程师讨论' : (locale === 'vi' ? 'Tư vấn kỹ sư' : 'Consult an Engineer')} <ArrowUpRight size={17}/>
            </Link>
          </div>
        </div>
        {!custom && (
          <div className="memory-hero-visual">
            <span className="memory-visual-type" aria-hidden="true">MEMORY<br/>MATTERS.</span>
            <Image
              src="/images/chip.png"
              alt={locale === 'zh' ? 'IC 嵌入式存储芯片通用封装示意' : 'IC storage package diagram'}
              width={1400}
              height={1200}
              priority
              sizes="(max-width:760px) 90vw, 62vw"
            />
            <small>IC / EMBEDDED MEMORY<span>{locale === 'zh' ? '通用封装示意' : 'Package Illustration'}</span></small>
          </div>
        )}
      </div>
      <div className="memory-hero-footer">
        <a href="#products" aria-label={locale === 'zh' ? '向下探索产品系列' : 'Explore Product Series'}>
          <ArrowDown size={18}/> {locale === 'zh' ? '探索产品系列' : 'Explore Series'}
        </a>
        <nav aria-label={locale === 'zh' ? '快速选择产品系列' : 'Quick select series'}>
          {['eMMC','UFS','ePOP'].map((c,i)=>(
            <Link href={'/products?category='+encodeURIComponent(c)} key={c}>
              <small>0{i+1}</small>{c}<ArrowUpRight size={16}/>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
