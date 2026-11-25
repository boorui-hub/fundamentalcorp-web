'use client'
import Image from 'next/image'
import Link from 'next/link'
import {useCallback,useEffect,useRef,useState,type KeyboardEvent as ReactKeyboardEvent} from 'react'
import {ArrowRight,ArrowUpRight,Pause,Play} from 'lucide-react'
import HeroMedia from './HeroMedia'
import type {Media,SiteSetting} from '@/payload-types'
import {useI18n} from './i18n'

const AUTOPLAY_MS=6500
// Payload 的 /api/media/file 响应不带 Cache-Control/ETag，浏览器会启发式缓存同名 URL。
// 换过素材必须同时上调这个版本号，否则客户端仍看到旧图。
const ASSET_V='20261023-1'
const withVersion=(url:string)=>`${url}${url.includes('?') ? '&' : '?'}v=${ASSET_V}`
const LEGACY_POSTER_FALLBACK='/images/industry/circuit.jpg'
const WEARABLE_POSTER_URL=withVersion('/api/media/file/hero-wearable-epop.jpg')
const WEARABLE_RING_POSTER_URL=withVersion('/api/media/file/hero-wearable-ring.jpg')
const SET_TOP_BOX_POSTER_URL=withVersion('/api/media/file/hero-set-top-box.jpg')
// 2.36:1 母版只在超宽窗口（>2.36）下产生纵向裁切。贴顶对齐把全部裁切让给画面底部——
// 那里本来就是页签条带和底部渐隐覆盖的区域，而电视机顶部必须尽量避开吸顶导航。
const TOP_ANCHORED_POSTERS=new Set([SET_TOP_BOX_POSTER_URL])

type SlideSpec={title:string;description:string}

const WEARABLE_SPECS_ZH:SlideSpec[]=[
  {title:'3D 立体封装 · 极致节省空间',description:'高度集成的 ePOP 架构，PCB 占用面积锐减，兼顾轻薄设计与功能拓展。'},
  {title:'微安级超低功耗待机',description:'深度优化睡眠电流，静态功耗极低，大幅延长穿戴设备续航周期。'},
  {title:'高频低延迟数据读写',description:'高速双通道传输，即时处理高采样率心率、血氧及 GPS 传感数据。'},
  {title:'严苛工规级可靠性测试',description:'耐冲击、抗震动、宽温域运行，专为极限运动与严苛日常工况打造。'},
]

const WEARABLE_SPECS_EN:SlideSpec[]=[
  {title:'3D Stacked Package',description:'Highly integrated ePOP architecture maximizes PCB space savings for thinner designs and more features.'},
  {title:'Ultra-Low µA Standby',description:'Deep-optimized sleep current extends battery life between charges.'},
  {title:'High-Speed, Low-Latency I/O',description:'Dual-channel throughput handles high-sample-rate heart rate, SpO₂ and GPS data in real time.'},
  {title:'Rugged Reliability',description:'Shock, vibration and wide-temperature operation for extreme sports and harsh daily use.'},
]

const RING_SPECS_ZH:SlideSpec[]=[
  {title:'Ultra-Compact BGA / ePOP 架构',description:'超小外形尺寸（Small Form Factor），大幅降低主板布线难度与空间占用，专为穿戴指环与微型设备严苛空间打造。'},
  {title:'微安级（μA）超低静态功耗',description:'支持深度睡眠与极速微秒唤醒，显著延长微型电池设备的整体续航周期。'},
  {title:'高耐用度与确定性写入',description:'内置先进坏块管理与损耗均衡算法（Wear Leveling），满足全天候 24/7 高频健康数据不间断采样与写入需求。'},
  {title:'工规级严苛可靠性与宽温支持',description:'支持宽温域运行与抗震抗跌落测试，确保日常佩戴、运动汗液与剧烈工况下的数据完整性与零丢失。'},
]

const RING_SPECS_EN:SlideSpec[]=[
  {title:'3D Stacked Micro-Packaging',description:'Ultra-small footprint designed to maximize internal space for batteries and advanced biosensor arrays.'},
  {title:'Ultra-Low Standby Power & Deep Sleep',description:'Optimized sleep/standby modes consume micro-amps of power to dramatically extend battery life.'},
  {title:'Deterministic Endurance & Wear-Leveling',description:'Enhanced endurance with built-in bad block management for continuous 24/7 biometrics and telemetry logging.'},
  {title:'Industrial-Grade Quality & Reliability',description:'Certified for robust thermal performance and physical resilience, ensuring zero data corruption in motion.'},
]

const SET_TOP_BOX_SPECS_ZH:SlideSpec[]=[
  {title:'eMMC 5.1 系统主存储',description:'8GB / 16GB / 32GB，入门 4GB、旗舰 64GB；FEMDNN / NCEMAS 系列 BGA 153-ball 封装，搭载自研 WM6000 或成熟商用主控，支持 LDPC 纠错与 PLP 掉电保护。'},
  {title:'SPI / Parallel NAND 启动盘',description:'1Gb / 2Gb / 4Gb（128MB / 256MB / 512MB）；F35SQA / F35UQA 系列 8-pin WSON8 8×6mm 或 6×5mm 封装，内置硬件 ECC，引脚更少，节省 PCB 与 BOM。'},
  {title:'DDR3L / DDR4 运行内存',description:'1GB / 2GB 低延迟系统内存，与 eMMC 或 NAND 组合，为 Android TV 应用运行与 4K 码流解码提供稳定缓存。'},
  {title:'主流 SoC 平台兼容',description:'适配晶晨 Amlogic S905、海思 HiSilicon Hi3798、瑞芯微 Rockchip RK3528 / RK3328、全志 Allwinner H6 / H616 等主控平台。'},
]

const SET_TOP_BOX_SPECS_EN:SlideSpec[]=[
  {title:'eMMC 5.1 System Storage',description:'8GB / 16GB / 32GB, with 4GB entry and 64GB flagship options; FEMDNN / NCEMAS BGA 153-ball packages with WM6000 or qualified commercial controllers, LDPC ECC and PLP.'},
  {title:'SPI / Parallel NAND Boot',description:'1Gb / 2Gb / 4Gb (128MB / 256MB / 512MB); F35SQA / F35UQA in 8-pin WSON8 8×6mm or 6×5mm, with hardware ECC for fewer pins and lower PCB/BOM cost.'},
  {title:'DDR3L / DDR4 Working Memory',description:'1GB / 2GB low-latency DRAM pairs with eMMC or NAND to buffer Android TV apps and 4K stream decoding.'},
  {title:'Mainstream SoC Compatibility',description:'Validated with Amlogic S905, HiSilicon Hi3798, Rockchip RK3528 / RK3328 and Allwinner H6 / H616 platforms.'},
]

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
  poster?:string
  specs?:SlideSpec[]
  secondaryCtaLabel?:string
  secondaryCtaHref?:string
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
      tabSubtitle:'UFS 3.1 & eMMC 5.1',
      titleLine1:'全场景智能车规存储',
      titleLine2:'智能座舱核心记忆',
      titleHighlight:'为智慧出行而生',
      description:'面向智能座舱、车路协同与高阶辅助驾驶，按型号标注温度区间与接口标准，参数与文件可在选型时逐项核对。',
      ctaLabel:'探索车规存储',
      ctaHref:'/products?category=UFS'
    },
    {
      key:'iot',
      tab:'智能终端',
      tabTitle:'智能终端 · 超低功耗待机',
      tabSubtitle:'ePOP 与微型封装存储',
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
      tabSubtitle:'UFS 3.1 & eMMC 5.1',
      titleLine1:'Bộ nhớ nhúng ô tô thông minh',
      titleLine2:'Kiến trúc xe hơi toàn diện',
      titleHighlight:'Sinh ra cho di chuyển thông minh',
      description:'Dành cho buồng lái thông minh, V2X và ADAS cao cấp. Dải nhiệt độ và chuẩn giao tiếp được ghi rõ theo từng mã hàng.',
      ctaLabel:'Khám phá bộ nhớ ô tô',
      ctaHref:'/products?category=UFS'
    },
    {
      key:'iot',
      tab:'Thiết bị thông minh',
      tabTitle:'Thiết bị thông minh · Tiết kiệm',
      tabSubtitle:'ePOP & Đóng gói vi mô BGA/WSON',
      titleLine1:'Flash vi mô tích hợp cao',
      titleLine2:'Tiêu thụ điện năng cực thấp',
      titleHighlight:'Cung cấp năng lượng cho hàng tỷ thiết bị',
      description:'Ứng dụng rộng rãi trong thiết bị đeo AR/VR, máy tính bảng, hội nghị truyền hình với dải sản phẩm ePOP và eMMC.',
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
      tab:'Industrial Tablets',
      tabTitle:'Industrial Flash & eMMC',
      tabSubtitle:'-40°C~+85°C/105°C & Wide-Temp Qualified',
      titleLine1:'High-Reliability Embedded Storage',
      titleLine2:'for Industrial Tablets & Rugged Handhelds',
      titleHighlight:'Industrial-Grade eMMC 5.1 / UFS 3.1 & LPDDR4x/5 Solutions',
      description:'Engineered for industrial tablet PCs, rugged handheld terminals, and smart warehouse devices. Delivering deterministic write endurance, zero-latency high-speed boot, and rock-solid reliability under extreme temperature shifts and continuous multi-task loads.',
      ctaLabel:'View Storage Specs',
      ctaHref:'/products/selection'
    },
    {
      key:'wearable',
      tab:'Wearable ePOP',
      tabTitle:'Wearable ePOP · 3D Stacked',
      tabSubtitle:'µA Standby & High-Speed I/O',
      titleLine1:'Ultra-Compact Architecture',
      titleLine2:'Limitless Potential',
      titleHighlight:'Next-Gen Flagship Wearables · Highly Integrated ePOP Storage',
      description:'Break through the size and power limits of wearable devices. Our highly integrated ePOP (Embedded Package on Package) 3D stacked packaging vertically integrates high-performance eMMC/UFS and LPDDR storage cores in a micron-scale architecture, freeing up to 60% of valuable PCB space for larger batteries and high-precision biometric sensors. Ultra-low quiescent power and millisecond instant wake-up provide a solid foundation for professional-grade health monitoring, standalone cellular connectivity, and fluid interaction.',
      ctaLabel:'View ePOP Specs & Selection Guide',
      ctaHref:'/products/series/epop',
      poster:WEARABLE_POSTER_URL,
      specs:WEARABLE_SPECS_EN,
      secondaryCtaLabel:'Request Samples & Dev Kits',
      secondaryCtaHref:'/inquiry'
    },
    {
      key:'smart_ring',
      tab:'Micro Storage',
      tabTitle:'Smart Ring · Micro Packaging',
      tabSubtitle:'ePOP / BGA eMMC / SPI NAND',
      titleLine1:'Micro-Engineered Storage',
      titleLine2:'for Next-Gen Wearables',
      titleHighlight:'Ultra-Compact Embedded Storage Solutions for Smart Wearables & Micro-IoT',
      description:'Engineered for smart rings, advanced hearables, and compact form factors with ultra-low standby power and high-density 3D integration. Delivering uncompromising performance and density to the world’s most compact wearable form factors. Our portfolio—spanning ultra-low-power ePOP, miniature BGA eMMC, and high-reliability SPI NAND/NOR Flash—is engineered to fit extreme PCB constraints without sacrificing capacity or endurance. Utilizing advanced 3D packaging and multi-chip stacking technologies, our embedded memory solutions optimize board space by up to 50% while operating on ultra-low micro-amp (µA) standby power. Designed to empower uninterrupted multi-sensor bio-logging, real-time edge processing, and extended battery cycles for next-generation smart rings and IoT innovations.',
      ctaLabel:'View Wearable Spec Guide',
      ctaHref:'/products/selection',
      poster:WEARABLE_RING_POSTER_URL,
      specs:RING_SPECS_EN,
      secondaryCtaLabel:'Request Samples & Reference Designs',
      secondaryCtaHref:'/inquiry'
    },
    {
      key:'smart_stb',
      tab:'Smart STB',
      tabTitle:'Smart STB · Full-Stack Storage',
      tabSubtitle:'eMMC 5.1 / SPI NAND / DDR3L·DDR4',
      titleLine1:'Full-Stack Storage',
      titleLine2:'for Smart Set-Top Boxes',
      titleHighlight:'Android TV System Drive · IPTV Boot Flash · Low-Latency DRAM',
      description:'Built for Android TV and custom-OS set-top boxes running apps with local caches: FORESEE eMMC 5.1 provides 8–64GB of reliable system storage with LDPC ECC and power-loss protection. Entry Linux/IPTV boxes pair SPI or Parallel NAND for boot and stream buffering, while DDR3L/DDR4 delivers low-latency working memory across Amlogic, HiSilicon, Rockchip and Allwinner SoC platforms.',
      ctaLabel:'View STB Storage Selection',
      ctaHref:'/products/selection',
      poster:SET_TOP_BOX_POSTER_URL,
      specs:SET_TOP_BOX_SPECS_EN,
      secondaryCtaLabel:'Request Samples & Technical Support',
      secondaryCtaHref:'/inquiry'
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
        ctaLabel: s.ctaLabel || t('common.learn_more'),
        ctaHref: s.ctaHref || '/products',
        poster: idx === 1 ? WEARABLE_POSTER_URL : idx === 2 ? WEARABLE_RING_POSTER_URL : idx === 3 ? SET_TOP_BOX_POSTER_URL : undefined,
        specs: idx === 1 ? WEARABLE_SPECS_ZH : idx === 2 ? RING_SPECS_ZH : idx === 3 ? SET_TOP_BOX_SPECS_ZH : undefined,
        secondaryCtaLabel: idx === 1 ? '申请样品与开发套件' : idx === 2 ? '索取样品与测试套件' : idx === 3 ? '申请样品与技术支持' : undefined,
        secondaryCtaHref: idx >= 1 && idx <= 3 ? '/inquiry' : undefined
      }))
    : defaultSlides

  const [index,setIndex]=useState(0)
  const [animKey,setAnimKey]=useState(0)
  const [playing,setPlaying]=useState(true)
  const [interacting,setInteracting]=useState(false)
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
  const slidePosterURL=current.poster||(index===0?(activePosterURL||LEGACY_POSTER_FALLBACK):LEGACY_POSTER_FALLBACK)
  const posterAnchor=TOP_ANCHORED_POSTERS.has(slidePosterURL)?'object-top':'object-center'
  const highlightWeight=[...current.titleHighlight].reduce((n,ch)=>n+(/[\u3400-\u9fff]/.test(ch)?2:1),0)
  const secondaryCtaLabel=current.secondaryCtaLabel||(locale==='zh'&&sAny?.heroSecondaryCtaLabel)||t('hero.secondary_cta')
  const secondaryCtaHref=current.secondaryCtaHref||sAny?.heroSecondaryCtaHref||'/inquiry'

  return (
    <section
      className="ts-hero relative min-h-screen h-screen min-h-[100svh] h-[100svh] bg-gradient-to-br from-[#07182D] via-[#091E38] to-[#040D1A] text-white flex flex-col justify-between overflow-hidden pt-16 sm:pt-20 lg:pt-20"
      aria-roledescription="carousel"
      aria-label={locale === 'zh' ? 'IC 存储科技首屏' : 'IC Storage Hero'}
      onKeyDown={onKeyDown}
      onMouseEnter={()=>setInteracting(true)}
      onMouseLeave={()=>setInteracting(false)}
    >
      {/* 背景大图/视频层（铺满首屏，保持素材原始清晰度） */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {activeVideoURL ? (
          <>
            <Image
              key={slidePosterURL}
              src={slidePosterURL}
              alt={locale === 'zh' ? '芯片晶体动力背景' : 'Chip Dynamic Background'}
              fill
              priority
              sizes="100vw"
              data-hero-poster
              className={`${posterFit === 'contain' ? 'object-contain' : 'object-cover'} ${posterAnchor}`}
            />
            <video
              src={activeVideoURL}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className={`w-full h-full object-cover ${posterAnchor}`}
            >
              {captionsText && (
                <track
                  kind="captions"
                  srcLang="zh"
                  label={t('hero.captions_label')}
                  src={'data:text/vtt;charset=utf-8,' + encodeURIComponent(captionsText)}
                />
              )}
            </video>
          </>
        ) : (
          <Image
            key={slidePosterURL}
            src={slidePosterURL}
            alt={locale === 'zh' ? '芯片晶体动力背景' : 'Chip Dynamic Background'}
            fill
            priority
            sizes="100vw"
            data-hero-poster
            className={`${posterFit === 'contain' ? 'object-contain' : 'object-cover'} ${posterAnchor}`}
          />
        )}

        {/* 底部渐隐：只压暗页签条带，画面主体保持素材原始亮度 */}
        <div
          data-hero-scrim="bottom"
          className="absolute inset-x-0 bottom-0 h-[26%] pointer-events-none"
          style={{background:'linear-gradient(to top, rgba(4,13,26,.86), rgba(4,13,26,0))'}}
          aria-hidden="true"
        />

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

      {/* 自定义视频层：背景大图已由上方 z-0 层直出，这里只补视频与其播放开关。
          无视频时不再叠一份 mix-blend 副本，避免二次编码与裁切位置不一致产生重影。 */}
      {hasCustomMedia && !!activeVideoURL && (
        <div className="absolute inset-0 z-0 opacity-30 mix-blend-luminosity pointer-events-none">
          <HeroMedia
            videoURL={(video?.url)||videoURL||null}
            poster={slidePosterURL}
            alt={media?.alt||t('hero.alt_fallback')}
            mobilePoster={index===0&&typeof settings?.heroMobilePoster==='object'?settings.heroMobilePoster?.url:null}
            captions={video?.captions}
          />
        </div>
      )}

      {/* 文案遮罩：桌面压在左侧文案列，52% 处已完全透明，主体画面不受影响 */}
      <div
        data-hero-scrim="text"
        className="ts-hero-scrim-text absolute inset-0 z-[1] pointer-events-none"
        aria-hidden="true"
      />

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
            {highlightWeight > 32 ? (
              <span
                className="mt-2 sm:mt-3 block font-semibold leading-snug text-[#00a2ff] drop-shadow-[0_0_18px_rgba(0,162,255,0.35)]"
                style={{ fontSize: 'clamp(14px, min(1.7vw, 2.6vh), 27px)', letterSpacing: '0.01em' }}
                data-builder-field="titleHighlight"
              >
                {current.titleHighlight}
              </span>
            ) : (
              <>
                <br />
                <span className="text-[#00a2ff] drop-shadow-[0_0_24px_rgba(0,162,255,0.4)]" data-builder-field="titleHighlight">
                  {current.titleHighlight}
                </span>
              </>
            )}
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
              href={secondaryCtaHref}
              data-builder-field="secondaryButtonLabel"
              className="rounded-full border border-sky-400/50 hover:border-sky-400 bg-[#07192f]/70 hover:bg-[#0c2444] text-white px-5 sm:px-8 py-2 sm:py-3.5 font-medium text-xs sm:text-sm lg:text-base backdrop-blur-md transition-all flex items-center gap-2 focus:outline-none shadow-lg shadow-sky-950/40 hover:scale-[1.02]"
            >
              <span>{secondaryCtaLabel}</span>
              <ArrowUpRight size={15} className="text-sky-300" />
            </Link>
          </div>
          {current.specs && (
            <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-x-4 gap-y-2 xl:hidden" data-hero-specs="compact">
              {current.specs.map((spec, i) => (
                <div key={spec.title} className="flex items-start gap-1.5 text-[10px] sm:text-[11px] leading-snug text-white/70 font-medium">
                  <span className="text-[#00a2ff] font-bold">0{i + 1}</span>
                  <span>{spec.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {current.specs && (
        <aside
          data-hero-specs="rail"
          className="hidden xl:flex absolute right-5 top-1/2 -translate-y-1/2 z-10 w-[260px] flex-col gap-3 rounded-2xl border border-white/15 bg-[#04101f]/70 p-4 backdrop-blur-md shadow-2xl shadow-black/40"
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-300/80">
            {locale === 'zh' ? '核心参数' : 'Core Specs'}
          </div>
          {current.specs.map((spec, i) => (
            <div key={spec.title} className={i === 0 ? 'pt-0' : 'border-t border-white/10 pt-2.5'}>
              <div className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#00a2ff]" />
                <span className="text-[11px] font-semibold tracking-wide text-white">{spec.title}</span>
              </div>
              <p className="mt-1 pl-3 text-[10px] leading-relaxed text-white/55">{spec.description}</p>
            </div>
          ))}
        </aside>
      )}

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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-6 flex-1 items-start" role="tablist" aria-label={t('hero.nav_aria')}>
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

          {/* 右侧控制区：播放/暂停控制 */}
          <div className="flex items-center justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-white/10 md:border-l md:border-white/10 md:pl-5 flex-shrink-0">
            {/* 播放 / 暂停切换 */}
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? t('hero.pause_autoplay') : t('hero.resume_autoplay')}
              className="flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-white/40 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </button>
          </div>

        </div>
      </div>
    </section>
  )
}
