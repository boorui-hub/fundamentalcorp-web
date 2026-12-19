'use client'
import Image from 'next/image'
import Link from 'next/link'
import {useCallback,useEffect,useRef,useState,type KeyboardEvent as ReactKeyboardEvent} from 'react'
import {ArrowRight,Pause,Play} from 'lucide-react'
import HeroMedia from './HeroMedia'
import {versionedHeroAsset} from '@/lib/hero-media'
import type {Media,SiteSetting} from '@/payload-types'
import {useI18n} from './i18n'

const AUTOPLAY_MS=6500
// Payload 的 /api/media/file 响应不带 Cache-Control/ETag，浏览器会启发式缓存同名 URL。
// 换过素材必须同时上调这个版本号，否则客户端仍看到旧图。
const ASSET_V='20261211-1'
const withVersion=(url:string)=>versionedHeroAsset(url,ASSET_V)
const LEGACY_POSTER_FALLBACK='/images/industry/circuit.jpg'
const DUAL_LINE_POSTER_URL=withVersion('/api/media/file/hero-dual-line.jpg')
// 产品海报分两版：宽屏用设计稿里已带标题文字的成品图（1:1 还原），窄屏换回无字展台图 ——
// 16:9 横向母版在竖屏会被 object-cover 裁成一条，标题只剩半截。
const TITLED_PRODUCT_POSTER_URL=withVersion('/api/media/file/hero-products-titled.jpg')
const WEARABLE_RING_POSTER_URL=withVersion('/api/media/file/hero-wearable-ring.jpg')
const SET_TOP_BOX_POSTER_URL=withVersion('/api/media/file/hero-set-top-box.jpg')
// 2.36:1 母版只在超宽窗口（>2.36）下产生纵向裁切。贴顶对齐把全部裁切让给画面底部——
// 那里本来就是页签条带和底部渐隐覆盖的区域，而电视机顶部必须尽量避开吸顶导航。
const TOP_ANCHORED_POSTERS=new Set([SET_TOP_BOX_POSTER_URL])
// 双线产品海报是浅色棚拍（白底 + 浅蓝渐变），默认遮罩在 38% 处就只剩 .36，
// 白字会糊在明亮的展台上；这一屏单独加深左侧文案列。
const STRONG_SCRIM_POSTERS=new Set([DUAL_LINE_POSTER_URL])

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
  secondaryCtaLabel?:string
  secondaryCtaHref?:string
  // 只显示海报：不叠标题/副标题/按钮，画面主体完整露出，改由中下部透明链接进入文章。
  bareImage?:boolean
  posterHref?:string
  // 主标题本身作为文章入口：标题渲染成链接，保留原有排版与字号。
  titleHref?:string
  // 浅色产品海报屏：文案改为居中深色排版，叠在展台上方的空白区，避免压暗画面。
  overlayCopy?:boolean
  // 海报素材自身已带标题/副标题像素：HTML 只叠按钮，不再重复排一遍文字。
  posterHasCopy?:boolean
}

export default function Hero({
  brand='Fundamental',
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
      tab:'合作模式',
      tabTitle:'亚洲合作伙伴网络',
      tabSubtitle:'渠道分销 / Design-In / 联合开发',
      titleLine1:'携手亚洲合作伙伴',
      titleLine2:'共建半导体供应链网络',
      titleHighlight:'分销 · Design-In · 本地技术支持|覆盖亚洲主要市场',
      description:'我们与亚洲各地的分销商、方案设计公司与整机厂商建立长期合作，把参考设计、样品支持、本地备货与工程升级通道整合为清晰的合作路径，帮助客户缩短 Design-In 周期，也让供应计划更可预期。',
      ctaLabel:'洽谈合作',
      ctaHref:'/inquiry',
      titleHref:'/partnership',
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
      tab:'Mô hình hợp tác',
      tabTitle:'Mạng lưới đối tác châu Á',
      tabSubtitle:'Phân phối / Design-In / Phát triển chung',
      titleLine1:'Mô hình hợp tác',
      titleLine2:'Cùng đối tác châu Á xây dựng chuỗi cung ứng bán dẫn',
      titleHighlight:'Phân phối · Design-In · Hỗ trợ kỹ thuật|Khắp châu Á',
      description:'Chúng tôi hợp tác dài hạn với nhà phân phối, công ty thiết kế giải pháp và nhà sản xuất thiết bị trên khắp châu Á, kết hợp thiết kế tham chiếu, hỗ trợ mẫu thử, tồn kho tại địa phương và kênh hỗ trợ kỹ thuật thành lộ trình hợp tác rõ ràng, giúp rút ngắn chu kỳ Design-In và ổn định kế hoạch cung ứng.',
      ctaLabel:'Trao đổi hợp tác',
      ctaHref:'/inquiry',
    },
    {
      key:'dual_line',
      tab:'Hai dòng sản phẩm',
      tabTitle:'Hai dòng · Nhúng + Tiêu chuẩn',
      tabSubtitle:'FORESEE · H-Flash · Thâm Quyến & HK',
      titleLine1:'Hai dòng sản phẩm',
      titleLine2:'Nhúng + Tiêu chuẩn',
      titleHighlight:'FORESEE nhúng + H-Flash tiêu chuẩn|Một đầu mối từ Thâm Quyến & Hồng Kông',
      description:'Dành cho thiết bị thông minh, điều khiển công nghiệp và edge AI: FORESEE lưu trữ nhúng phủ eMMC, UFS, LPDDR, ePOP và SPI NAND; H-Flash mô-đun tiêu chuẩn bổ sung SSD, DRAM cùng thẻ TF/SD. Kho Thâm Quyến – Hồng Kông gộp cả hai dòng vào một đầu mối mua sắm, giảm chi phí quản lý nhiều nhà cung cấp.',
      ctaLabel:'Xem hai dòng sản phẩm',
      ctaHref:'/products',
      poster:DUAL_LINE_POSTER_URL,
      bareImage:true,
      posterHref:'/news',
      secondaryCtaLabel:'Yêu cầu mẫu và tư vấn chọn linh kiện',
      secondaryCtaHref:'/inquiry'
    },
    {
      key:'smart_ring',
      tab:'Lưu trữ vi mô',
      tabTitle:'Lưu trữ vi mô · Đóng gói nhỏ nhất',
      tabSubtitle:'Nhẫn thông minh · IoT vi mô',
      titleLine1:'Lưu trữ vi mô',
      titleLine2:'cho nhẫn thông minh & IoT vi mô',
      titleHighlight:'Dòng chờ µA|Ghi liền mạch 24/7',
      description:'ePOP, eMMC BGA siêu nhỏ và SPI NAND cho nhẫn thông minh, thiết bị trợ thính và IoT vi mô: tối ưu diện tích bo mạch và duy trì ghi dữ liệu cảm biến liên tục.',
      ctaLabel:'Xem hướng dẫn chọn',
      ctaHref:'/products/selection',
      poster:WEARABLE_RING_POSTER_URL,
    },
    {
      key:'smart_stb',
      tab:'STB thông minh',
      tabTitle:'STB thông minh · Lưu trữ toàn phần',
      tabSubtitle:'eMMC 5.1 · SPI NAND · DDR',
      titleLine1:'Lưu trữ toàn phần',
      titleLine2:'cho STB 4K thông minh',
      titleHighlight:'eMMC 5.1 + SPI NAND + DDR|Tương thích SoC phổ biến',
      description:'eMMC 5.1 8–64GB cho Android TV, SPI/Parallel NAND cho khởi động IPTV, DDR3L/DDR4 cho bộ nhớ làm việc trên Amlogic, HiSilicon, Rockchip và Allwinner.',
      ctaLabel:'Xem chọn lựa STB',
      ctaHref:'/products/selection',
      poster:SET_TOP_BOX_POSTER_URL,
    }
  ] : [
    {
      key:'industrial',
      tab:'Industrial Tablets',
      tabTitle:'Asia Partner Network',
      tabSubtitle:'Distribution / Design-In / Joint Development',
      titleLine1:'Partnership Models',
      titleLine2:'The Asia Semiconductor Supply Chain, Together',
      titleHighlight:'Distribution · Design-In · Local Support|Across Asia',
      description:'We build long-term partnerships with distributors, design houses and OEMs across Asia — combining reference designs, sample support, local inventory and direct engineering escalation into clear partnership paths that shorten design-in cycles and make supply planning predictable.',
      ctaLabel:'Discuss a Partnership',
      ctaHref:'/inquiry',
      titleHref:'/partnership',
    },
    {
      key:'dual_line',
      tab:'Dual Product Lines',
      tabTitle:'Dual Lines · Embedded + Standard',
      tabSubtitle:'FORESEE · H-Flash · Shenzhen & HK',
      titleLine1:'Professional Storage Controller Chips & Solutions Provider',
      titleLine2: undefined,
      titleHighlight:'Providing High-Quality, High-Reliability, and High-Stability Storage Solutions',
      description:'Built for smart terminals, industrial control and edge AI. FORESEE embedded storage covers the board with eMMC, UFS, LPDDR, ePOP and SPI NAND, while H-Flash standard modules extend the design with SSD, DRAM, TF and SD cards. Combined Shenzhen–Hong Kong warehousing turns both lines into one-stop procurement and cuts multi-vendor overhead.',
      ctaLabel:'Explore Products & Specs',
      ctaHref:'/products',
      poster:TITLED_PRODUCT_POSTER_URL,
      // 浅色棚拍海报：画面自带标题与副标题，只在副标题下方留白处叠一个入口按钮。
      overlayCopy:true,
      posterHasCopy:true,
    },
    {
      key:'smart_ring',
      tab:'Micro Storage',
      tabTitle:'Micro Storage · Smallest Packages',
      tabSubtitle:'Smart Rings · Micro-IoT',
      titleLine1:'Micro-Engineered Storage',
      titleLine2:'for Smart Rings & Micro-IoT',
      titleHighlight:'µA-Level Standby|24/7 Deterministic Writes',
      description:'Engineered for smart rings, advanced hearables, and compact form factors with ultra-low standby power and high-density 3D integration. Delivering uncompromising performance and density to the world’s most compact wearable form factors. Our portfolio—spanning ultra-low-power ePOP, miniature BGA eMMC, and high-reliability SPI NAND/NOR Flash—is engineered to fit extreme PCB constraints without sacrificing capacity or endurance. Utilizing advanced 3D packaging and multi-chip stacking technologies, our embedded memory solutions optimize board space by up to 50% while operating on ultra-low micro-amp (µA) standby power. Designed to empower uninterrupted multi-sensor bio-logging, real-time edge processing, and extended battery cycles for next-generation smart rings and IoT innovations.',
      ctaLabel:'View Wearable Spec Guide',
      ctaHref:'/products/selection',
      poster:WEARABLE_RING_POSTER_URL,
    },
    {
      key:'smart_stb',
      tab:'Smart STB',
      tabTitle:'Smart STB · Full-Stack Storage',
      tabSubtitle:'eMMC 5.1 · SPI NAND · DDR',
      titleLine1:'Full-Stack Storage',
      titleLine2:'for 4K Smart Set-Top Boxes',
      titleHighlight:'eMMC 5.1 + SPI NAND + DDR|Across Mainstream SoCs',
      description:'Built for Android TV and custom-OS set-top boxes running apps with local caches: FORESEE eMMC 5.1 provides 8–64GB of reliable system storage with LDPC ECC and power-loss protection. Entry Linux/IPTV boxes pair SPI or Parallel NAND for boot and stream buffering, while DDR3L/DDR4 delivers low-latency working memory across Amlogic, HiSilicon, Rockchip and Allwinner SoC platforms.',
      ctaLabel:'View STB Storage Selection',
      ctaHref:'/products/selection',
      poster:SET_TOP_BOX_POSTER_URL,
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
        // 首屏主标题即合作模式文章入口；其余屏不挂链接，保持纯标题。
        titleHref: idx === 0 ? '/partnership' : undefined,
        poster: idx === 1 ? DUAL_LINE_POSTER_URL : idx === 2 ? WEARABLE_RING_POSTER_URL : idx === 3 ? SET_TOP_BOX_POSTER_URL : undefined,
        // 第 2 屏是双线产品矩阵海报：不叠文案，只在中下部留一块透明入口，
        // 链接沿用该屏的「主按钮跳转链接」字段，后台改这一栏即可换文章。
        bareImage: idx === 1,
        posterHref: idx === 1 ? (s.ctaHref || '/news') : undefined,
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
  const slidePosterURL=withVersion(current.poster||(index===0?(activePosterURL||LEGACY_POSTER_FALLBACK):LEGACY_POSTER_FALLBACK))
  // 手机端首屏（<640px）用 3:4 竖版封面，避免 16:9 横向母版在窄屏被裁成一条。
  const mobilePoster=settings?.heroMobilePoster
  const mobilePosterURL=index===0&&mobilePoster&&typeof mobilePoster==='object'&&mobilePoster.url?withVersion(mobilePoster.url):null
  const posterAnchor=TOP_ANCHORED_POSTERS.has(slidePosterURL)?'object-top':'object-center'
  const strongScrim=STRONG_SCRIM_POSTERS.has(slidePosterURL)
  // 只显示海报的屏：文案层、遮罩层、参数卡一并让位，只留中下部一块透明可点区域。
  const bareImage=!!current.bareImage
  // 浅色海报屏：保留海报原亮度，文案换成居中深色排版叠在上方留白处。
  const overlayCopy=!!current.overlayCopy
  const titleBody=(<>
    <span>{current.titleLine1}</span>
    {current.titleLine2 && <br />}
    {current.titleLine2 && <span>{current.titleLine2}</span>}
  </>)

  return (
    <section
      className="ts-hero relative min-h-screen h-screen min-h-[100svh] h-[100svh] bg-gradient-to-br from-[#07182D] via-[#091E38] to-[#040D1A] text-white flex flex-col justify-between overflow-hidden pt-16 sm:pt-20 lg:pt-20"
      aria-roledescription="carousel"
      aria-label={locale === 'zh' ? 'Fundamental 首屏' : 'Fundamental Hero'}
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
          <>
            {mobilePosterURL && (
              <Image
                key={`m-${mobilePosterURL}`}
                src={mobilePosterURL}
                alt={locale === 'zh' ? '亚洲合作伙伴网络背景' : 'Asia partner network background'}
                fill
                priority
                sizes="100vw"
                data-hero-poster="mobile"
                className={`ts-hero-poster-mobile ${posterFit === 'contain' ? 'object-contain' : 'object-cover'} object-center`}
              />
            )}
            <Image
              key={slidePosterURL}
              src={slidePosterURL}
              alt={locale === 'zh' ? '芯片晶体动力背景' : 'Chip Dynamic Background'}
              fill
              priority
              sizes="100vw"
              data-hero-poster="desktop"
              className={`${mobilePosterURL ? 'ts-hero-poster-desktop ' : ''}${posterFit === 'contain' ? 'object-contain' : 'object-cover'} ${posterAnchor}${overlayCopy && current.posterHasCopy ? ' ts-hero-poster-baked' : ''}`}
            />
          </>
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
        <div className="absolute bottom-1/3 right-1/4 w-[450px] h-[450px] bg-[#0066FF]/20 rounded-full blur-[140px] animate-aurora-glow" style={{ animationDelay: '-6s' }} aria-hidden="true"/>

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

      {/* 文案遮罩：桌面压在左侧文案列，52% 处已完全透明，主体画面不受影响；纯海报屏不压暗 */}
      {!bareImage && !overlayCopy && (
        <div
          data-hero-scrim="text"
          className={`ts-hero-scrim-text${strongScrim ? ' ts-hero-scrim-strong' : ''} absolute inset-0 z-[1] pointer-events-none`}
          aria-hidden="true"
        />
      )}

      {/* 首屏主体内容：纯净高冲击力文案排版（响应式适配各种高度与分辨率）；纯海报屏整块让位给画面 */}
      {!bareImage && !overlayCopy && (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 my-auto py-3 sm:py-6 lg:py-10 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl">
          {/* 主标题：极简大字排版（参考稿：超大字号、紧行距、强对比）；带 titleHref 时标题本身即文章入口 */}
          <h1 className="ts-hero-title" data-builder-field="title">
            {current.titleHref ? (
              <Link
                href={current.titleHref}
                className="ts-hero-title-link"
                data-hero-title-link
                aria-label={locale === 'zh' ? `查看${current.titleLine1}文章` : `Read the article: ${current.titleLine1}`}
              >
                {titleBody}
              </Link>
            ) : titleBody}
          </h1>

          {/* 副标题：至多两行短句，用 | 分行；不再铺长段落 */}
          {current.titleHighlight && (
            <div className="ts-hero-sub" data-builder-field="titleHighlight">
              {current.titleHighlight.split('|').map((line) => (
                <span key={line}>{line.trim()}</span>
              ))}
            </div>
          )}

          {/* 行动按钮：唯一主入口 */}
          <div className="flex flex-wrap items-center">
            <Link
              href={current.ctaHref}
              data-builder-field="buttonLabel"
              className="ts-hero-cta rounded-full px-5 sm:px-8 py-2 sm:py-3.5 font-semibold text-xs sm:text-sm lg:text-base flex items-center gap-2 transition-all hover:scale-[1.02] focus:outline-none"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* 浅色海报屏文案：桌面端素材自带标题/副标题，HTML 文字由 CSS 隐藏，只留副标题下方的按钮；
          窄屏素材被纵向裁切、带字区域不可读，CSS 会重新显示 HTML 文字并把素材裁到文字区以下。 */}
      {overlayCopy && (
        <div className="ts-hero-poster-stage" data-hero-poster-stage>
          <div className={`ts-hero-poster-copy${current.posterHasCopy ? ' ts-hero-poster-copy--cta-only' : ''}`} data-hero-poster-copy>
            <h2 className="ts-hero-poster-copy-title" data-builder-field="title">
              {current.titleLine1}
            </h2>
            {current.titleHighlight && (
              <p className="ts-hero-poster-copy-sub" data-builder-field="titleHighlight">
                {current.titleHighlight.split('|').map((line) => line.trim()).join(' ')}
              </p>
            )}
            {current.ctaLabel && current.ctaHref && (
              <Link
                href={current.ctaHref}
                data-hero-poster-cta
                className="ts-hero-poster-copy-cta"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 纯海报屏/浅色海报屏没有文案列撑高，用等量空段占位，底栏才会留在屏幕底部 */}
      {(bareImage || overlayCopy) && <div className="flex-1" aria-hidden="true" />}

      {/* 纯海报屏的透明入口：画面中下部整块可点，无底色、无描边、无文字，不改动展台任何像素 */}
      {bareImage && current.posterHref && (
        <Link
          href={current.posterHref}
          data-hero-hit="poster"
          aria-label={locale === 'zh' ? `查看${current.tabTitle}相关文章` : `Read the article: ${current.tabTitle}`}
          className="ts-hero-hit absolute left-1/2 -translate-x-1/2 z-[2]"
        />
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

