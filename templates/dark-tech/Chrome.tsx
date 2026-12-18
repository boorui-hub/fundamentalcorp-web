'use client'
import Link from 'next/link'
import type {SiteBuilder} from '@/payload-types'
import type {CatalogMenuData} from '../contracts'
import {consentCopy} from '@/lib/consent-copy'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
import {Menu, X, Search, ChevronDown, ArrowUp, Phone} from 'lucide-react'
import {HOT_SEARCHES} from '@/lib/search-shared'
import type {ContactChannel} from '@/lib/contact-emails'
import {useI18n} from './i18n'
import LanguageSwitcher from './LanguageSwitcher'
import {NAV_UI, REQUEST_QUOTE_HREF, resolveHeaderNav, uiText, type NavItem} from './nav-config'

export function Header({
  brand='Fundamental',
  navigation:menuItems,
  catalogMenu
}:{
  brand?:string
  navigation?:SiteBuilder['navigation']
  catalogMenu?:CatalogMenuData
}){
  const {t, locale} = useI18n()
  const displayBrand = locale === 'zh' ? (brand || 'Fundamental') : 'Fundamental'
  const [open,setOpen]=useState(false)
  const [search,setSearch]=useState(false)
  const [openMenu,setOpenMenu]=useState<string|null>(null)
  const [mobileSection,setMobileSection]=useState<string|null>(null)
  const [scrolled,setScrolled]=useState(false)
  const [tucked,setTucked]=useState(false)
  const path=usePathname()
  const isHome = path === '/'
  const menuButton=useRef<HTMLButtonElement>(null)
  const searchButton=useRef<HTMLButtonElement>(null)
  const headerRef=useRef<HTMLElement>(null)
  const triggerRefs=useRef<Record<string, HTMLButtonElement | null>>({})
  const suppressFocusOpen=useRef(false)
  const closeTimer=useRef<number | null>(null)

  const effectiveNavItems: NavItem[] = resolveHeaderNav(menuItems, locale)
  const quoteLabel = uiText(NAV_UI.requestQuote, locale)

  const activeHref = effectiveNavItems.reduce((best, item) => {
    const matches = path === item.href || (item.href !== '/' && path.startsWith(`${item.href}/`))
    return matches && item.href.length > best.length ? item.href : best
  }, '')

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }
  const openMega = (id: string) => {
    cancelClose()
    setOpenMenu(id)
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => {
      setOpenMenu(null)
      closeTimer.current = null
    }, 160)
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    }
  }, [])

  // 点击头部之外关闭桌面 Mega Menu
  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openMenu])

  useEffect(() => {
    setOpen(false)
    setSearch(false)
    setOpenMenu(null)
    setMobileSection(null)
  }, [path])

  // 移动端抽屉打开时锁定背景滚动
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 15)
    update()
    window.addEventListener('scroll', update, {passive: true})
    return () => window.removeEventListener('scroll', update)
  }, [])

  /* 头部是覆盖在内容之上的固定栏。向下滚动时把头部收起、向上滚动时立刻放回。
     面板展开或焦点还在头部里时不收起，否则下拉菜单会跟着飞走。 */
  useEffect(() => {
    const LOCK_ABOVE = 90
    const Deltas = 6
    let lastY = window.scrollY

    const update = () => {
      const y = window.scrollY
      const delta = y - lastY
      if (Math.abs(delta) < Deltas) return

      const panelOpen = open || search || Boolean(openMenu)
      const focusInside = Boolean(headerRef.current && document.activeElement && headerRef.current.contains(document.activeElement))
      const next = !panelOpen && !focusInside && y > lastY && y > LOCK_ABOVE

      lastY = y
      setTucked((current) => (current === next ? current : next))
    }

    update()
    window.addEventListener('scroll', update, {passive: true})
    return () => window.removeEventListener('scroll', update)
  }, [open, search, openMenu])

  useEffect(() => {
    const root = document.documentElement
    if (tucked) root.setAttribute('data-header-tucked', '1')
    else root.removeAttribute('data-header-tucked')
    return () => root.removeAttribute('data-header-tucked')
  }, [tucked])

  // ESC 关闭搜索、Mega Menu 或移动端抽屉
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (search) {
        setSearch(false)
        searchButton.current?.focus()
      } else if (open) {
        setOpen(false)
        setMobileSection(null)
        menuButton.current?.focus()
      } else if (openMenu) {
        const id = openMenu
        setOpenMenu(null)
        suppressFocusOpen.current = true
        triggerRefs.current[id]?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, search, openMenu])

  // 处理导航链接点击（支持首页单页 Stage 直达与多页路由）
  const handleLinkClick = (e: React.MouseEvent, targetHref: string, targetStageId?: string) => {
    setOpen(false)
    setOpenMenu(null)
    setMobileSection(null)

    const stageId = targetStageId || (targetHref.startsWith('/#') ? targetHref.replace('/#', '') : undefined)

    if (isHome && stageId) {
      e.preventDefault()
      const normalizedId = stageId === 'solutions' ? 'applications' : stageId
      window.dispatchEvent(new CustomEvent('stage:goto', { detail: { id: normalizedId } }))
    }
  }

  const handleMegaToggle = (id: string) => {
    cancelClose()
    setOpenMenu((current) => (current === id ? null : id))
  }

  return (
    <header
      ref={headerRef}
      className="ts-header-wrap fixed left-0 right-0 top-0 z-50 bg-black/95 backdrop-blur-md border-b border-neutral-900 transition-colors"
      style={{
        fontFamily: 'Arial, Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "WenQuanYi Micro Hei", sans-serif',
        transform: tucked ? 'translateY(-100%)' : 'none',
        transition: 'transform .28s ease, background-color .25s, color .25s',
        pointerEvents: tucked ? 'none' : undefined,
      }}
    >
      {/* 顶部主导航栏 */}
      <div className="ts-header-bar w-full max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-10 2xl:px-12 h-16 flex items-center justify-between gap-3">

        {/* 左侧品牌 Logo */}
        <Link
          href="/"
          onClick={(e) => handleLinkClick(e, '/', 'hero')}
          className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          aria-label={`${displayBrand} ${t('nav.home')}`}
        >
          <img
            src="/brand/logo-horizontal-white.svg"
            alt={displayBrand}
            className="h-8 sm:h-9 xl:h-10 w-auto transition-transform duration-200"
          />
        </Link>

        {/* 桌面端：6 个一级菜单 + 独立询价按钮，悬停/点击展开 Mega Menu */}
        <nav className="ts-desktop-nav hidden xl:flex items-center" aria-label={t('nav.main_label')}>
          {effectiveNavItems.map((item) => {
            const isOpen = openMenu === item.id
            const isCurrentActive = activeHref === item.href
            const label = item.label
            return (
              <div
                key={item.id}
                className="ts-nav-item"
                onMouseEnter={() => openMega(item.id)}
                onMouseLeave={scheduleClose}
                onFocusCapture={() => {
                  if (suppressFocusOpen.current) {
                    suppressFocusOpen.current = false
                    return
                  }
                  openMega(item.id)
                }}
                onBlurCapture={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setOpenMenu((current) => (current === item.id ? null : current))
                  }
                }}
              >
                <Link
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isCurrentActive ? 'page' : undefined}
                  className="ts-nav-link"
                >
                  {label}
                </Link>
                <button
                  type="button"
                  ref={(el) => { triggerRefs.current[item.id] = el }}
                  className="ts-nav-toggle"
                  aria-label={`${uiText(isOpen ? NAV_UI.collapseSubmenu : NAV_UI.expandSubmenu, locale)} ${label}`}
                  aria-expanded={isOpen}
                  aria-controls={`ts-mega-${item.id}`}
                  aria-haspopup="true"
                  onClick={(e) => {
                    e.preventDefault()
                    handleMegaToggle(item.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation()
                      setOpenMenu(null)
                    }
                  }}
                >
                  <ChevronDown size={13} className={`ts-nav-chevron ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
                </button>

                {isOpen && (
                  <div
                    id={`ts-mega-${item.id}`}
                    className="ts-mega"
                    role="region"
                    aria-label={`${label} ${uiText(NAV_UI.menuSections, locale)}`}
                    onMouseEnter={cancelClose}
                  >
                    <div className="ts-mega-inner">
                      <div className="ts-mega-grid">
                        {item.groups.map((group) => (
                          <div key={group.id} className="ts-mega-col">
                            <p className="ts-mega-heading">{group.heading}</p>
                            <ul className="ts-mega-list">
                              {group.links.map((link, index) => (
                                <li key={`${link.href}-${index}`}>
                                  <Link
                                    href={link.href}
                                    className="ts-mega-link"
                                    onClick={(e) => handleLinkClick(e, link.href, link.stageId)}
                                  >
                                    <span className="ts-mega-link-title">{link.label}</span>
                                    {link.desc && <span className="ts-mega-link-desc">{link.desc}</span>}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="ts-mega-foot">
                        {item.note ? <p className="ts-mega-note">{item.note}</p> : <span />}
                        {item.footer && (
                          <Link
                            href={item.footer.href}
                            className="ts-mega-all"
                            onClick={(e) => handleLinkClick(e, item.footer!.href)}
                          >
                            {item.footer.label}
                            <span aria-hidden="true">→</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          <Link
            href={REQUEST_QUOTE_HREF}
            onClick={(e) => handleLinkClick(e, REQUEST_QUOTE_HREF)}
            className="ts-nav-cta ts-nav-cta--desktop"
          >
            {quoteLabel}
          </Link>
        </nav>

        {/* 右侧工具区：搜索、语言、移动端询价入口与抽屉开关 */}
        <div className="ts-header-tools flex items-center gap-2 sm:gap-3 xl:gap-5 shrink-0">
          <button
            ref={searchButton}
            type="button"
            aria-label={search ? (locale === 'en' ? 'Close Search' : locale === 'vi' ? 'Đóng tìm kiếm' : '关闭搜索') : (locale === 'en' ? 'Search Products & Tech' : locale === 'vi' ? 'Tìm kiếm sản phẩm' : '搜索产品与技术')}
            aria-controls="ts-site-search"
            aria-expanded={search}
            onClick={() => {
              setSearch(!search)
              setOpen(false)
              setOpenMenu(null)
            }}
            className="ts-header-search flex items-center gap-2 text-white hover:text-[#f37021] transition-colors focus:outline-none"
          >
            <Search size={16} strokeWidth={2} />
            <span className="hidden md:inline">
              {locale === 'en' ? 'Search' : locale === 'vi' ? 'Tìm kiếm' : '搜索'}
            </span>
          </button>

          <LanguageSwitcher variant="dark" />

          <Link
            href={REQUEST_QUOTE_HREF}
            onClick={(e) => handleLinkClick(e, REQUEST_QUOTE_HREF)}
            className="ts-nav-cta ts-nav-cta--compact xl:hidden"
          >
            {quoteLabel}
          </Link>

          <button
            ref={menuButton}
            type="button"
            className="ts-mobile-trigger xl:hidden text-white/90 hover:text-white p-1 focus:outline-none"
            aria-label={open ? t('nav.menu_close') : t('nav.menu_open')}
            aria-controls="ts-mobile-navigation"
            aria-expanded={open}
            onClick={() => {
              setOpen(!open)
              if (open) setMobileSection(null)
              setSearch(false)
              setOpenMenu(null)
            }}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* 站内搜索弹出框（全宽深色系） */}
      {search && (
        <div className="w-full bg-black/98 border-b border-white/15 py-7 px-6 sm:px-12 animate-in fade-in duration-150">
          <form id="ts-site-search" role="search" action="/search" className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 rounded-full border border-white/25 bg-white/5 py-1.5 pl-5 pr-1.5 transition-colors focus-within:border-[#0066FF]">
              <Search size={20} className="shrink-0 text-white/45" aria-hidden />
              <label htmlFor="nav-product-search" className="sr-only">{t('nav.search_label', '搜索产品与技术')}</label>
              <input
                id="nav-product-search"
                name="q"
                type="search"
                autoFocus
                placeholder={t('nav.search_placeholder', '搜索存储产品、接口或应用场景...')}
                className="w-full min-w-0 bg-transparent border-none text-base sm:text-lg text-white placeholder-white/30 focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
              />
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold tracking-wider px-6 py-2.5 transition-colors"
              >
                {t('nav.search_btn', '搜索')}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2.5">
              <span className="text-xs text-white/45 mr-1">{t('nav.hot_searches', '热门搜索：')}</span>
              {HOT_SEARCHES[locale].map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  onClick={() => setSearch(false)}
                  className="text-xs text-white/75 border border-white/20 rounded-full px-3 py-1 transition-colors hover:border-[#0066FF] hover:text-[#0066FF]"
                >
                  {tag}
                </Link>
              ))}
              <span className="ml-auto hidden sm:inline text-[11px] text-white/35">{t('nav.search_esc', '按 ESC 关闭')}</span>
            </div>
          </form>
        </div>
      )}

      {/* 移动端抽屉：固定视口高度，内容区可滚动，底部询价按钮始终可达 */}
      {open && (
        <div id="ts-mobile-navigation" className="ts-mobile-drawer xl:hidden">
          <div className="ts-mobile-scroll">
            <div className="ts-mobile-tools">
              <span>{t('nav.lang_switch', '切换语言')}</span>
              <LanguageSwitcher variant="dark" />
            </div>

            <form role="search" action="/search" className="ts-mobile-search">
              <div className="ts-mobile-search-row">
                <Search size={16} className="shrink-0 text-white/50" aria-hidden />
                <input
                  name="q"
                  type="search"
                  aria-label={t('nav.search_label', '搜索产品与技术')}
                  placeholder={t('nav.search_placeholder', '搜索存储产品...')}
                  className="ts-search-drawer-input w-full min-w-0 bg-transparent border-none text-sm text-white placeholder-white/30 focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
                />
                <button type="submit" className="ts-mobile-search-btn">
                  {t('nav.search_btn', '搜索')}
                </button>
              </div>
            </form>

            <div className="ts-mobile-hot">
              {HOT_SEARCHES[locale].map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  onClick={() => setOpen(false)}
                  className="ts-mobile-hot-link"
                >
                  {tag}
                </Link>
              ))}
            </div>

            <nav aria-label={t('nav.main_label')} className="ts-mobile-nav">
              {effectiveNavItems.map((item) => {
                const expanded = mobileSection === item.id
                return (
                  <div key={item.id} className="ts-mobile-group">
                    <div className="ts-mobile-row">
                      <Link
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.href)}
                        className="ts-mobile-link"
                        aria-current={activeHref === item.href ? 'page' : undefined}
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        className="ts-mobile-toggle"
                        aria-expanded={expanded}
                        aria-controls={`ts-mobile-panel-${item.id}`}
                        aria-label={`${uiText(expanded ? NAV_UI.collapseSubmenu : NAV_UI.expandSubmenu, locale)} ${item.label}`}
                        onClick={() => setMobileSection((current) => (current === item.id ? null : item.id))}
                      >
                        <ChevronDown size={18} className={`ts-nav-chevron ${expanded ? 'is-open' : ''}`} aria-hidden="true" />
                      </button>
                    </div>
                    {expanded && (
                      <div id={`ts-mobile-panel-${item.id}`} className="ts-mobile-panel">
                        {item.groups.map((group) => (
                          <div key={group.id} className="ts-mobile-subgroup">
                            <p className="ts-mobile-heading">{group.heading}</p>
                            <ul>
                              {group.links.map((link, index) => (
                                <li key={`${link.href}-${index}`}>
                                  <Link
                                    href={link.href}
                                    onClick={(e) => handleLinkClick(e, link.href, link.stageId)}
                                    className="ts-mobile-sublink"
                                  >
                                    <span>{link.label}</span>
                                    {link.desc && <small>{link.desc}</small>}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {item.note && <p className="ts-mobile-note">{item.note}</p>}
                        {item.footer && (
                          <Link
                            href={item.footer.href}
                            onClick={(e) => handleLinkClick(e, item.footer!.href)}
                            className="ts-mobile-all"
                          >
                            {item.footer.label}
                            <span aria-hidden="true">→</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </nav>
          </div>
          <div className="ts-mobile-cta">
            <Link
              href={REQUEST_QUOTE_HREF}
              onClick={(e) => handleLinkClick(e, REQUEST_QUOTE_HREF)}
              className="ts-nav-cta ts-nav-cta--block"
            >
              {quoteLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export function Footer({
  brand='Fundamental',
  tagline='面向智能汽车、工业控制与智能终端的高可靠嵌入式存储架构。',
  emails=[],
  phone,
  address,
  compact=false,
  ctaBanner,
  catalogMenu
}:{
  brand?:string
  tagline?:string
  emails?:Array<{channel:ContactChannel;address:string}>
  phone?:string|null
  address?:string|null
  compact?:boolean
  ctaBanner?:React.ReactNode
  catalogMenu?:CatalogMenuData
}){
  const {t, locale} = useI18n()
  const displayBrand = locale === 'zh' ? (brand || 'Fundamental') : 'Fundamental'
  const displayTagline = locale === 'zh' ? (tagline || t('footer.tagline')) : t('footer.tagline')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(()=>{
    const video = videoRef.current
    if(!video) return
    video.muted = true
    video.defaultMuted = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    let loaded = false
    const syncPlayback = () => {
      const saveData = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData
      if (!inView || reducedMotion.matches || saveData) {
        video.pause()
        return
      }
      if (!loaded && video.dataset.src) {
        video.src = video.dataset.src
        video.load()
        loaded = true
      }
      video.play().catch(()=>{})
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncPlayback()
    }, {rootMargin: '0px', threshold: 0.01})
    observer.observe(video)
    reducedMotion.addEventListener('change', syncPlayback)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncPlayback)
      video.pause()
    }
  },[])

  const colTitle = (label: React.ReactNode) => (
    <h4 className="mb-5 flex items-center gap-2 text-[15px] font-semibold tracking-normal text-white">
      {label}
    </h4>
  )

  /* 页脚类目跟随后台真实产品系列/应用场景：新增会补进来，取消发布或删除会自动消失。
     固定顺序保证运营调整后台顺序时页脚仍保持截图里的信息层级。 */
  const seriesBySlug = new Map((catalogMenu?.series || []).map(item => [item.slug, item]))
  const appBySlug = new Map((catalogMenu?.applications || []).map(item => [item.slug, item]))
  const productLinks = ([
    ['footer.prod_emmc', 'emmc'],
    ['footer.prod_ufs', 'ufs'],
    ['footer.prod_epop', 'epop'],
    ['footer.prod_auto', 'automotive-ufs'],
    ['footer.prod_ind', 'automotive-industrial-emmc']
  ] as const).flatMap(([key, slug]) => {
    const series = seriesBySlug.get(slug)
    return series ? [{label: t(key), href: `/products/series/${series.slug}`}] : []
  })
  const productNav = productLinks.length ? productLinks : [
    {label: t('footer.prod_emmc'), href: '/products/series/emmc'},
    {label: t('footer.prod_ufs'), href: '/products/series/ufs'},
    {label: t('footer.prod_epop'), href: '/products/series/epop'},
    {label: t('footer.prod_auto'), href: '/products/series/automotive-ufs'},
    {label: t('footer.prod_ind'), href: '/products/series/automotive-industrial-emmc'}
  ]
  const solutionLinks = ([
    ['footer.sol_car', 'smart-car'],
    ['footer.sol_ipc', 'industrial-pc'],
    ['footer.sol_xr', 'xr-ar'],
    ['footer.sol_edge', 'ai-edge'],
    ['footer.sol_net', 'networking']
  ] as const).flatMap(([key, slug]) => {
    const app = appBySlug.get(slug)
    return app ? [{label: t(key), href: `/applications/${app.slug}`}] : []
  })
  const solutionNav = solutionLinks.length ? solutionLinks : [
    {label: t('footer.sol_car'), href: '/applications/smart-car'},
    {label: t('footer.sol_ipc'), href: '/applications/industrial-pc'},
    {label: t('footer.sol_xr'), href: '/applications/xr-ar'},
    {label: t('footer.sol_edge'), href: '/applications/ai-edge'},
    {label: t('footer.sol_net'), href: '/applications/networking'}
  ]
  const supportLinks = [
    {label: t('footer.doc_download', '规格书下载'), href: '/documents'},
    {label: t('footer.eng_consult', '选型与技术咨询'), href: '/products/selection'},
    {label: t('footer.eng_sample', '工程样品申请'), href: '/inquiry?intent=sample'},
    {label: t('footer.eng_service', '品质与技术支持'), href: '/about#quality'},
    {label: t('footer.eng_faq', '常见问题'), href: '/#faq'}
  ]

  return (
    /* 深色大气页脚：地球仪动态背景 + 海军蓝渐变兜底 + 品牌红顶线 */
    <footer className={`ts-site-footer relative bg-gradient-to-br from-[#0A1F44] via-[#0A1F44] to-[#061A3D] text-white overflow-hidden ${compact ? 'w-full h-full flex flex-col justify-between items-center' : ''}`}>
      {/* 品牌红顶线 */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0066FF] via-[#0066FF]/40 to-transparent" aria-hidden="true"/>

      {/* 地球仪视频背景（静音循环；加载失败时退回海军蓝渐变兜底） */}
      <video
        ref={videoRef}
        id="footer-bg-video"
        className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        data-src="/videos/footer-bg.mp4"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* 暗色遮罩：保证视频之上文字对比度 */}
      <div className="absolute inset-0 bg-[#061A3D]/70 pointer-events-none" aria-hidden="true"/>

      {/* 细微网格 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '44px 44px'
        }}
      />

      {/* CTA（仅首页传入）：整幅铺开，底部一条极细分隔线 */}
      {ctaBanner && (
        <div className="relative z-10 w-full border-b border-white/[0.08]">
          <div className="container mx-auto px-4 sm:px-6 max-w-7xl py-16 lg:py-20">{ctaBanner}</div>
        </div>
      )}

      {/* 页脚主体：全站统一扁平排版，直接铺在地球仪背景上 */}
      <div className="relative container mx-auto px-4 sm:px-6 z-10 w-full py-12 lg:py-14 max-w-7xl">
        <div className="relative">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* 品牌与资质区 */}
            <div className="col-span-2 lg:col-span-3">
              <div className="mb-4">
                <img src="/brand/logo-horizontal-white.svg" alt={displayBrand} className="h-10 w-auto" />
              </div>

              <p className="mt-4 mb-8 max-w-sm text-[15px] leading-relaxed text-white/70">
                {displayTagline}
              </p>

              {/* 联系方式只在后台真的填了值时才出现；审核与用户都需要能验证的有效联系渠道，
                  所以绝不用示例号码或别人的号码占位。 */}
              {(emails.length > 0 || phone || address) && (
                <address className="mb-7 flex flex-col gap-2 text-[15px] not-italic leading-relaxed text-white/70">
                  {/* 三个邮箱各带用途标签，地址全部来自后台站点设置 */}
                  {emails.map((item) => (
                    <a key={item.channel} href={`mailto:${item.address}`} className="hover:text-white transition-colors">
                      <span className="block text-[11px] uppercase tracking-wider text-cyan-400">{t(`footer.email_${item.channel}`)}</span>
                      <span className="break-all">{item.address}</span>
                    </a>
                  ))}
                  {phone && (
                    <a href={`tel:${phone}`} className="hover:text-white transition-colors">{phone}</a>
                  )}
                  {address && <span>{address}</span>}
                </address>
              )}

              {/* 只写可由公开标准核对的接口规范；体系认证类声明需运营主体提供证书后再补 */}
              <div className="mb-7 flex flex-col items-start gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider whitespace-nowrap text-cyan-400">{t('footer.spec_label')}</div>
                  <div className="mt-1 whitespace-nowrap text-sm font-medium text-white/75">JEDEC JESD84-B51 / JESD220 / JESD209</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider whitespace-nowrap text-cyan-400">{t('footer.temp_label')}</div>
                  <div className="mt-1 whitespace-nowrap text-sm font-medium text-white/75">-40°C ~ +85°C / +105°C</div>
                </div>
              </div>
            </div>

            {/* 导航列 1：产品中心 */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_products', '产品矩阵'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {productNav.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors no-underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 导航列 2：行业解决方案 */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_solutions', '行业方案'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {solutionNav.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors no-underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 导航列 3：技术支持（规格书下载 + 工程师服务入口） */}
            <div className="col-span-1 lg:col-span-2">
              {colTitle(t('footer.col_support', '技术支持'))}
              <ul className="space-y-3.5 text-[15px] text-white/55">
                {supportLinks.map(item => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-3">
              {colTitle(t('footer.col_contact', '联系与询盘'))}
              <p className="mb-5 text-[15px] leading-relaxed text-white/55">
                {t('footer.contact_desc', '告诉我们您的应用场景、接口与容量需求，工程师将协助完成器件初选。')}
              </p>
              <Link
                href="/inquiry"
                className="w-full h-11 text-sm bg-[#0066FF] hover:bg-[#0052CC] text-white font-medium rounded-md flex items-center justify-center transition-colors active:scale-[0.99]"
              >
                {t('footer.inquiry_btn', '在线选型咨询')}
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* 全局 E-E-A-T 权威合规背书栏 (Googlebot 信任信号与海外工程采购核心资质) */}
      <div className={`relative border-t border-white/10 bg-white/[0.02] w-full ${compact ? 'mt-auto' : ''}`}>
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-y-1.5 gap-x-6 text-[10px] sm:text-xs text-white/60">
            <div className="flex items-center gap-2 text-white/90 font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('footer.spec_bar', '接口遵循的 JEDEC 标准：')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] sm:text-[11px] text-white/70">
              {['eMMC 5.1 · JESD84-B51', 'UFS 3.1 · JESD220E', 'LPDDR4X · JESD209-4'].map(item => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 w-full">
        <div className={`container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-1 ${compact ? 'py-3 sm:py-3.5' : 'py-5 lg:py-7'}`}>
          <p className="text-[11px] lg:text-xs text-white/40 text-center md:text-left">
            {t('footer.rights', `Copyright © 2008-${new Date().getFullYear()} ${displayBrand} (Fundamental)`)}
          </p>
          <div className="flex items-center gap-4 text-[11px] lg:text-xs text-white/40">
            <Link href="/about" className="hover:text-white transition-colors">{t('footer.link_about')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/inquiry" className="hover:text-white transition-colors">{t('footer.link_contact')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/privacy" className="hover:text-white transition-colors">{t('footer.link_privacy')}</Link>
            <span className="text-white/20">|</span>
            <Link href="/cookie-policy" className="hover:text-white transition-colors">{consentCopy(locale).policy}</Link>
            <span className="text-white/20">|</span>
            {/* 按钮不是链接：模板里未分层的 button{color:inherit} 会盖掉 Tailwind 的文字色，颜色交给 .footer-consent-button。 */}
            <button type="button" className="footer-consent-button" onClick={()=>window.dispatchEvent(new CustomEvent('ic:consent-open'))}>
              {consentCopy(locale).settings}
            </button>
            <span className="text-white/20">|</span>
            <Link href="/documents" className="hover:text-white transition-colors">{t('footer.link_spec')}</Link>
          </div>
        </div>
      </div>

      {/* 悬浮侧边工具条 (Floating Quick Tools) */}
      <QuickTools phone={phone}/>
    </footer>
  )
}

function QuickTools({phone}:{phone?:string|null}){
  const {t} = useI18n()
  const [showTop,setShowTop]=useState(false)
  const [modal,setModal]=useState<'phone'|null>(null)

  useEffect(()=>{
    const onScroll=()=>setShowTop(window.scrollY>300)
    window.addEventListener('scroll',onScroll,{passive:true})
    return()=>window.removeEventListener('scroll',onScroll)
  },[])

  return (
    <>
      <aside className="fixed right-4 bottom-6 lg:right-6 lg:bottom-12 z-40 flex flex-col items-end gap-3" aria-label={t('tools.service_label', '快捷服务工具')}>
        {/* WhatsApp 咨询：只在后台真的填了电话时才出现。没有号码就不显示按钮，
            更不能拿一个别人的号码当本站联系方式。 */}
        {phone && (
          <button
            type="button"
            onClick={()=>setModal('phone')}
            aria-label={t('tools.whatsapp', 'WhatsApp 在线咨询')}
            className="group relative h-11 w-11 rounded-full bg-[#25D366] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
          >
            <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
              {t('tools.whatsapp', 'WhatsApp 在线咨询')}
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
          </button>
        )}

        {/* 回到顶部 */}
        {showTop && (
          <button
            type="button"
            onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
            aria-label={t('tools.top', '回到顶部')}
            className="group relative h-11 w-11 rounded-full bg-white border border-gray-200 text-gray-700 shadow-md hover:border-[#0066FF] hover:text-[#0066FF] hover:scale-105 transition-all flex items-center justify-center focus:outline-none"
          >
            <span className="hidden lg:block pointer-events-none absolute right-full mr-3 px-2.5 py-1 rounded-md bg-gray-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
              {t('tools.top', '回到顶部')}
            </span>
            <ArrowUp size={18}/>
          </button>
        )}
      </aside>

      {/* 电话咨询弹窗 */}
      {modal==='phone' && phone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-7 text-center text-gray-900">
            <button
              type="button"
              onClick={()=>setModal(null)}
              aria-label="Close"
              className="absolute top-3 right-3 h-8 w-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700"
            >
              <X size={18}/>
            </button>
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 text-[#0066FF] mb-3">
              <Phone size={24}/>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">{t('tools.phone_title')}</h4>
            <p className="text-xs text-gray-500 mb-5">{t('tools.phone_desc')}</p>
            <div className="py-3 px-4 bg-gray-50 rounded-xl border border-gray-200 mb-5">
              <span className="text-xs text-gray-400 block mb-1">{t('tools.phone_hotline')}</span>
              <a href={`tel:${phone}`} className="text-xl sm:text-2xl font-bold text-[#07182D] hover:text-[#0066FF] tracking-tight">
                {phone}
              </a>
            </div>
            <a
              href={`tel:${phone}`}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-sm shadow-md shadow-blue-500/25 transition-all"
            >
              <Phone size={16}/>
              <span>{t('tools.phone_call')}</span>
            </a>
          </div>
        </div>
      )}
    </>
  )
}
