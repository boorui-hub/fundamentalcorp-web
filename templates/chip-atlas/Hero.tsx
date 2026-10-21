'use client'
import Image from 'next/image'
import Link from 'next/link'
import {useCallback,useEffect,useRef,useState,type KeyboardEvent as ReactKeyboardEvent} from 'react'
import {ArrowRight,ArrowUpRight,Pause,Play,Sliders} from 'lucide-react'
import HeroMedia from './HeroMedia'
import type {Media,SiteSetting} from '@/payload-types'
import {useI18n} from './i18n'

const AUTOPLAY_MS=6500

type Slide={
  key:string
  tab:string
  tabTitle:string
  tabSubtitle:string
  titleLine1:string
  titleLine2?:string
  titleHighlight:string
  description:string
  ctaLabel:string
  ctaHref:string
}

export default function Hero({
  brand='芯存科技',
  videoURL,
  poster,
  settings
}:{
  brand?:string
  videoURL?:string|null
  poster?:number|Media|null
  settings?:SiteSetting
}){
  const {t, locale} = useI18n()
  const media=poster&&typeof poster==='object'?poster:null
  const video=typeof settings?.heroVideo==='object'?settings.heroVideo:null
  const activeVideoURL = videoURL || (video && typeof video === 'object' && video.url ? video.url : null) || settings?.heroVideoURL || null
  const isPosterExplicitlyCleared = (settings as any)?.heroPoster === null || (settings as any)?.heroPoster === '' || (poster as any) === null || (poster as any) === ''
  const activePosterURL = isPosterExplicitlyCleared
    ? null
    : ((media && typeof media === 'object' && media.url ? media.url : null) || (settings?.heroPoster && typeof settings.heroPoster === 'object' && settings.heroPoster.url ? settings.heroPoster.url : null) || (typeof settings?.heroPoster === 'string' && settings.heroPoster ? settings.heroPoster : null) || '/videos/sy.webp')
  const posterFit = ((settings as any)?.heroPosterFit as string) || 'cover'
  const captionsText = video && typeof video === 'object' && video.captions ? video.captions : null
  const hasCustomMedia=!!(media?.url||video?.url||videoURL)

  const sAny = settings as any
  const customSlides = sAny?.heroSlides
  const hasCustomSlides = Array.isArray(customSlides) && customSlides.length > 0

  const defaultSlides: Slide[] = locale === 'zh' ? [
    {
      key:'industrial',
      tab:'工业物联',
      tabTitle:'工业物联网 · 高可靠闪存',
      tabSubtitle:'-40°C~+105°C 宽温与硬件级 PLP',
      titleLine1: sAny?.heroTitleLine1 || '面向工业现场的',
      titleLine2: sAny?.heroTitleLine2 ?? '稳定存储基石',
      titleHighlight: sAny?.heroTitleHighlight || '为严苛环境而生',
      description: sAny?.heroDescription || '为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。',
      ctaLabel: sAny?.heroCtaLabel || '了解工业方案',
      ctaHref: sAny?.heroCtaHref || '/applications/industrial-pc'
    },
    {
      key:'aios',
      tab:'智能汽车',
      tabTitle:'智能汽车 · 车规级存储',
      tabSubtitle:'AEC-Q100 UFS 3.1 & eMMC 5.1',
      titleLine1:'全场景智能车规存储',
      titleLine2:'智能座舱核心记忆',
      titleHighlight:'为智慧出行而生',
      description:'面向智能座舱、车路协同与高阶辅助驾驶，以 AEC-Q100 严苛车规标准，提供零延迟读取与极端工况下的数据安全。',
      ctaLabel:'探索车规存储',
      ctaHref:'/products?category=UFS'
    },
    {
      key:'iot',
      tab:'智能终端',
      tabTitle:'智能终端 · 超低功耗待机',
      tabSubtitle:'SPI NAND & 微型微封装闪存',
      titleLine1:'高集成度微型闪存',
      titleLine2:'微安级超低功耗待机',
      titleHighlight:'赋能百亿智能终端',
      description:'广泛应用于穿戴设备、智能平板、视讯会议及工业手持终端，在方寸空间内实现超大容量与极速冷启动。',
      ctaLabel:'查看产品规格',
      ctaHref:'/products'
    },
    {
      key:'ai_cloud',
      tab:'AI 算力',
      tabTitle:'AI 算力中心 · 存储矩阵',
      tabSubtitle:'高吞吐高带宽支撑大模型并发',
      titleLine1:'面向 AI 算力与大模型',
      titleLine2:'高并发企业级存储',
      titleHighlight:'释放下一代算力潜能',
      description:'为边缘 AI 服务器、视觉计算中心与工业算力集群打造，提供 PCIe NVMe 高速闪存矩阵，保证 7×24 小时高并发任务长期稳定。',
      ctaLabel:'查看企业方案',
      ctaHref:'/products'
    }
  ] : locale === 'vi' ? [
    {
      key:'industrial',
      tab:'IoT công nghiệp',
      tabTitle:'IoT công nghiệp · Tin cậy cao',
      tabSubtitle:'-40°C~+105°C & Bảo vệ PLP phần cứng',
      titleLine1:'Nền tảng lưu trữ vững chắc',
      titleLine2:'cho hiện trường công nghiệp',
      titleHighlight:'Sinh ra cho môi trường khắc nghiệt',
      description:'Dành cho máy tính công nghiệp, lưới điện thông minh, đường sắt và máy chủ biên với bảo vệ mất điện phần cứng PLP.',
      ctaLabel:'Khám phá giải pháp công nghiệp',
      ctaHref:'/applications/industrial-pc'
    },
    {
      key:'aios',
      tab:'Ô tô thông minh',
      tabTitle:'Ô tô thông minh · Chuẩn ô tô',
      tabSubtitle:'AEC-Q100 UFS 3.1 & eMMC 5.1',
      titleLine1:'Bộ nhớ nhúng ô tô thông minh',
      titleLine2:'Kiến trúc xe hơi toàn diện',
      titleHighlight:'Sinh ra cho di chuyển thông minh',
      description:'Dành cho buồng lái thông minh, V2X và ADAS cao cấp. Đạt chuẩn AEC-Q100 đảm bảo truy xuất không độ trễ và an toàn dữ liệu.',
      ctaLabel:'Khám phá bộ nhớ ô tô',
      ctaHref:'/products?category=UFS'
    },
    {
      key:'iot',
      tab:'Thiết bị thông minh',
      tabTitle:'Thiết bị thông minh · Tiết kiệm',
      tabSubtitle:'SPI NAND & Đóng gói vi mô BGA/WSON',
      titleLine1:'Flash vi mô tích hợp cao',
      titleLine2:'Tiêu thụ điện năng cực thấp',
      titleHighlight:'Cung cấp năng lượng cho hàng tỷ thiết bị',
      description:'Ứng dụng rộng rãi trong thiết bị đeo AR/VR, máy tính bảng, hội nghị truyền hình với dải sản phẩm SPI NAND và eMMC.',
      ctaLabel:'Xem thông số sản phẩm',
      ctaHref:'/products'
    },
    {
      key:'ai_cloud',
      tab:'Trung tâm AI',
      tabTitle:'Trung tâm AI · Ma trận bộ nhớ',
      tabSubtitle:'Băng thông cao cho máy chủ AI & biên',
      titleLine1:'Bộ nhớ doanh nghiệp cho AI',
      titleLine2:'Mô hình lớn & máy chủ biên',
      titleHighlight:'Giải phóng tiềm năng tính toán',
      description:'Dành cho máy chủ AI biên, trung tâm xử lý thị giác và cụm công nghiệp, cung cấp PCIe NVMe và bộ nhớ Flash ổn định 24/7.',
      ctaLabel:'Xem giải pháp doanh nghiệp',
      ctaHref:'/products'
    }
  ] : [
    {
      key:'industrial',
      tab:'eMMC & UFS',
      tabTitle:'Industrial & Automotive Flash',
      tabSubtitle:'-40°C~+105°C & AEC-Q100 Qualified',
      titleLine1:'High-Reliability',
      titleLine2:'Embedded Storage Solutions',
      titleHighlight:'Industrial & Automotive Grade',
      description:'Industrial & Automotive Grade eMMC 5.1 | UFS 2.2 / 3.1 | SPI NAND Flash. -40°C to 105°C extreme environment survival with hardware PLP and extended P/E endurance.',
      ctaLabel:'Explore Products',
      ctaHref:'/products'
    },
    {
      key:'aios',
      tab:'Automotive UFS',
      tabTitle:'Automotive UFS 3.1 & eMMC 5.1',
      tabSubtitle:'AEC-Q100 Grade 2 & Zero-Defect Quality',
      titleLine1:'Mission-Critical Automotive',
      titleLine2:'Storage Architecture',
      titleHighlight:'AEC-Q100 Qualified Flash',
      description:'Engineered for smart cockpits, V2X telematics, and ADAS domain controllers. AEC-Q100 Grade 2 certified with zero-latency random read and deterministic write endurance.',
      ctaLabel:'View Automotive Specs',
      ctaHref:'/products?category=UFS'
    },
    {
      key:'iot',
      tab:'SPI NAND Flash',
      tabTitle:'SPI NAND & Compact BGA/WSON',
      tabSubtitle:'Ultra-Low µA Standby Power',
      titleLine1:'High-Density SPI NAND',
      titleLine2:'Flash Memory for IoT',
      titleHighlight:'Ultra-Low Power Standby',
      description:'Cost-effective, compact 1Gb-8Gb SPI NAND flash memory in WSON8 and BGA24 packages. Ideal for edge AI vision, smart meters, robotics, and battery-constrained IoT devices.',
      ctaLabel:'Explore SPI NAND',
      ctaHref:'/products?category=SPI+NAND'
    },
    {
      key:'ai_cloud',
      tab:'Custom Storage & FAE',
      tabTitle:'Custom Firmware & Direct FAE',
      tabSubtitle:'pSLC Mode & Pin-to-Pin Replacement',
      titleLine1:'Custom Firmware Tuning',
      titleLine2:'& Engineering Support',
      titleHighlight:'Tailored for Your Hardware',
      description:'Direct support from senior field application engineers (FAE). Customizable pSLC endurance mode, customized CID/register profiling, and pin-to-pin replacement for EOL parts.',
      ctaLabel:'Request Engineering Quote',
      ctaHref:'/inquiry'
    }
  ]

  const slides: Slide[] = (hasCustomSlides && locale === 'zh')
    ? customSlides.map((s: any, idx: number) => ({
        key: `custom-slide-${idx}`,
        tab: s.tab || `0${idx + 1}`,
        tabTitle: s.tabTitle || s.tab || '',
        tabSubtitle: s.tabSubtitle || '',
        titleLine1: s.titleLine1 || '',
        titleLine2: s.titleLine2 || undefined,
        titleHighlight: s.titleHighlight || '',
        description: s.description || '',
        ctaLabel: s.ctaLabel || (locale === 'zh' ? '了解更多' : 'Learn More'),
        ctaHref: s.ctaHref || '/products'
      }))
    : defaultSlides

  const [index,setIndex]=useState(0)
  const [animKey,setAnimKey]=useState(0)
  const [playing,setPlaying]=useState(true)
  const [interacting,setInteracting]=useState(false)
  const [blurMode,setBlurMode]=useState<'sharp'|'cinematic'|'soft'>('cinematic')
  const blurPx=blurMode==='sharp'?0:blurMode==='cinematic'?5:14
  const blurBrightness=blurMode==='sharp'?0.86:blurMode==='cinematic'?0.74:0.62
  const total=slides.length

  const go=useCallback((nextIdx:number)=>{
    setIndex(((nextIdx%total)+total)%total)
    setAnimKey(k=>k+1)
  },[total])

  const next=useCallback(()=>go(index+1),[go,index])
  const prev=useCallback(()=>go(index-1),[go,index])

  useEffect(()=>{
    if(!playing||interacting)return
    if(typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const timer=setTimeout(()=>{
      setIndex(i=>(i+1)%total)
      setAnimKey(k=>k+1)
    },AUTOPLAY_MS)
    return()=>clearTimeout(timer)
  },[playing,interacting,total,index])

  const onKeyDown=useCallback((event:ReactKeyboardEvent<HTMLElement>)=>{
    if(event.key==='ArrowLeft'){event.preventDefault();prev()}
    else if(event.key==='ArrowRight'){event.preventDefault();next()}
  },[next,prev])

  const current=slides[index]

  return (
    <section
      className="ts-hero relative min-h-screen h-screen min-h-[100svh] h-[100svh] bg-gradient-to-br from-[#07182D] via-[#091E38] to-[#040D1A] text-white flex flex-col justify-between overflow-hidden pt-16 sm:pt-20 lg:pt-20"
      aria-roledescription="carousel"
      aria-label={locale === 'zh' ? 'IC 存储科技首屏' : 'IC Storage Hero'}
      onKeyDown={onKeyDown}
      onMouseEnter={()=>setInteracting(true)}
      onMouseLeave={()=>setInteracting(false)}
    >
      {/* 晶体科技动态背景视频/动图层 (铺满首屏，符合主流网站视频播放与景深模糊标准) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {activeVideoURL ? (
          <video
            src={activeVideoURL}
            poster={activePosterURL || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center will-change-transform scale-[1.03]"
            style={{
              filter: `blur(${blurPx}px) brightness(${blurBrightness}) contrast(1.15) saturate(1.1)`,
              opacity: 0.88,
              transition: 'filter 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease'
            }}
          >
            {captionsText && (
              <track
                kind="captions"
                srcLang="zh"
                label="中文"
                src={'data:text/vtt;charset=utf-8,' + encodeURIComponent(captionsText)}
              />
            )}
          </video>
        ) : activePosterURL ? (
          <Image
            src={activePosterURL}
            alt={locale === 'zh' ? '芯片晶体动力背景' : 'Chip Dynamic Background'}
            fill
            unoptimized
            priority
            sizes="100vw"
            className={`${posterFit === 'contain' ? 'object-contain' : 'object-cover'} object-center will-change-transform scale-[1.03]`}
            style={{
              filter: `blur(${blurPx}px) brightness(${blurBrightness}) contrast(1.15) saturate(1.1)`,
              opacity: 0.82,
              transition: 'filter 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease'
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#060D1A] via-[#0B1E38] to-[#040C18]" />
        )}

        {/* 电影级微渐变与景深压暗（确保文字极致可读、芯片立体突出） */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#07182D]/90 via-[#07182D]/55 to-[#040D1A]/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040D1A] via-transparent to-[#07182D]/75" />

        {/* 动态极光氛围呼吸光晕 */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[130px] animate-aurora-glow" aria-hidden="true"/>
        <div className="absolute bottom-1/3 right-1/4 w-[450px] h-[450px] bg-[#E60012]/20 rounded-full blur-[140px] animate-aurora-glow" style={{ animationDelay: '-6s' }} aria-hidden="true"/>

        {/* 精密科技微网格 */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
          aria-hidden="true"
        />
      </div>

      {/* 如果配置了自定义视频或大图封面 */}
      {hasCustomMedia && (
        <div className="absolute inset-0 z-0 opacity-30 mix-blend-luminosity pointer-events-none">
          <HeroMedia
            videoURL={(video?.url)||videoURL||null}
            poster={media?.url||'/images/industry/circuit.jpg'}
            alt={media?.alt||'芯片精密场景'}
            mobilePoster={typeof settings?.heroMobilePoster==='object'?settings.heroMobilePoster?.url:null}
            captions={video?.captions}
          />
        </div>
      )}

      {/* 首屏主体内容：纯净高冲击力文案排版（响应式适配各种高度与分辨率） */}
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 my-auto py-3 sm:py-6 lg:py-10 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl">
          {/* 主标题：使用 clamp 结合屏幕宽度和高度自适应缩放 */}
          <h1
            className="font-extrabold tracking-tight text-white mb-2 sm:mb-4 lg:mb-5 leading-[1.15]"
            style={{ fontSize: 'clamp(22px, min(4.2vw, 5.5vh), 56px)' }}
            data-builder-field="title"
          >
            <span>{current.titleLine1}</span>
            {current.titleLine2 && <br />}
            {current.titleLine2 && <span>{current.titleLine2}</span>}
            <br />
            <span className="text-[#00a2ff] drop-shadow-[0_0_24px_rgba(0,162,255,0.4)]" data-builder-field="titleHighlight">
              {current.titleHighlight}
            </span>
          </h1>

          {/* 简介正文：自适应紧凑字号与间距 */}
          <p
            className="text-white/80 max-w-2xl leading-relaxed mb-4 sm:mb-6 lg:mb-8 font-normal"
            style={{ fontSize: 'clamp(12px, min(1.4vw, 2.2vh), 18px)' }}
            data-builder-field="text"
          >
            {current.description}
          </p>

          {/* 行动按钮组：弹性适配 */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <Link
              href={current.ctaHref}
              data-builder-field="buttonLabel"
              className="rounded-full bg-[#E60012] hover:bg-[#CC0010] text-white px-5 sm:px-8 py-2 sm:py-3.5 font-semibold text-xs sm:text-sm lg:text-base shadow-xl shadow-red-500/25 flex items-center gap-2 transition-all hover:scale-[1.02] focus:outline-none"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href={sAny?.heroSecondaryCtaHref || "/inquiry"}
              data-builder-field="secondaryButtonLabel"
              className="rounded-full border border-sky-400/50 hover:border-sky-400 bg-[#07192f]/70 hover:bg-[#0c2444] text-white px-5 sm:px-8 py-2 sm:py-3.5 font-medium text-xs sm:text-sm lg:text-base backdrop-blur-md transition-all flex items-center gap-2 focus:outline-none shadow-lg shadow-sky-950/40 hover:scale-[1.02]"
            >
              <span>{(locale === 'zh' && sAny?.heroSecondaryCtaLabel) || (locale === 'zh' ? '申请对应型号样品' : (locale === 'vi' ? 'Yêu cầu báo giá & mẫu' : 'Request a Quote / Samples'))}</span>
              <ArrowUpRight size={15} className="text-sky-300" />
            </Link>
          </div>
        </div>
      </div>

      {/* 首屏底栏：新一代旗舰产品进度条轮播矩阵（自适应所有高度与屏幕） */}
      <div className="w-full relative z-20 border-t border-white/10 bg-[#040c18]/85 backdrop-blur-xl py-2 sm:py-3 lg:py-3.5">
        {/* 内嵌高精度平滑动画样式 */}
        <style>{`
          @keyframes heroProgressLine {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `}</style>
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-4">
          
          {/* 四列进度条轮播项 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-6 flex-1 items-start" role="tablist" aria-label={locale === 'zh' ? '核心存储轮播导航' : 'Hero Slide Navigation'}>
            {slides.map((s, i) => {
              const isTabActive = i === index
              return (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => go(i)}
                  className="flex flex-col text-left group cursor-pointer focus:outline-none transition-all py-0.5 sm:py-1 min-w-0"
                >
                  {/* 顶部进度条轨道 */}
                  <div className="w-full h-[2px] bg-white/20 rounded-full overflow-hidden mb-1.5 transition-colors group-hover:bg-white/30 relative">
                    {isTabActive ? (
                      <div
                        key={`hero-bar-${index}-${animKey}`}
                        className="h-full bg-[#0088ff] rounded-full shadow-[0_0_10px_#0088ff]"
                        style={{
                          animation: `heroProgressLine ${AUTOPLAY_MS}ms linear forwards`,
                          animationPlayState: playing && !interacting ? 'running' : 'paused'
                        }}
                      />
                    ) : (
                      <div className="h-full w-0 bg-transparent" />
                    )}
                  </div>

                  {/* 第一行：加粗主标题 */}
                  <div
                    style={{ color: isTabActive ? '#ffffff' : 'rgba(255, 255, 255, 0.65)' }}
                    className={`text-[11px] sm:text-xs lg:text-[13px] tracking-wide transition-colors truncate ${
                      isTabActive ? 'font-bold' : 'font-medium group-hover:text-white'
                    }`}
                  >
                    {s.tabTitle}
                  </div>

                  {/* 第二行：副标题说明 / 链接文案 */}
                  <div
                    style={{ color: isTabActive ? '#00a2ff' : 'rgba(255, 255, 255, 0.4)' }}
                    className="text-[10px] sm:text-[11px] lg:text-xs transition-colors truncate mt-0.5 leading-snug group-hover:text-white/70"
                  >
                    {s.tabSubtitle}
                  </div>
                </button>
              )
            })}
          </div>

          {/* 右侧控制区：播放/暂停控制 + 视效模糊胶囊 */}
          <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-white/10 md:border-l md:border-white/10 md:pl-5 flex-shrink-0">
            {/* 播放 / 暂停切换 */}
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? (locale === 'zh' ? '暂停自动轮播' : 'Pause Autoplay') : (locale === 'zh' ? '继续自动轮播' : 'Resume Autoplay')}
              className="flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-white/40 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </button>

            {/* 视效模糊胶囊 */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0a1829]/90 border border-white/20 backdrop-blur-md text-xs shadow-lg">
              <Sliders size={12} className="text-[#E60012] mr-0.5" />
              <span className="text-[11px] text-white/70 select-none mr-1">{t('hero.blur_label', '视效模糊：')}</span>
              {(['sharp', 'cinematic', 'soft'] as const).map((m) => {
                const labels = {
                  sharp: t('hero.blur_sharp', '清晰'),
                  cinematic: t('hero.blur_normal', '标准'),
                  soft: t('hero.blur_soft', '柔和')
                }
                const isActive = blurMode === m
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBlurMode(m)}
                    style={{
                      backgroundColor: isActive ? '#E60012' : 'transparent',
                      color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
                      fontWeight: isActive ? 600 : 400,
                    }}
                    className={`px-2 py-0.5 rounded-full text-[11px] transition-all cursor-pointer ${
                      isActive ? 'shadow-md shadow-red-600/30 ring-1 ring-red-400/40' : 'hover:text-white hover:bg-white/10'
                    }`}
                    aria-pressed={isActive}
                  >
                    {labels[m]}
                  </button>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
