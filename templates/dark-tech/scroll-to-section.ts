/**
 * 锚点跳转到板块标题，而不是 section 边框盒。
 * section 自带 46–70px 上内边距，且站点头部下滚会收起（见 Chrome.tsx 的 LOCK_ABOVE），
 * 直接用浏览器默认锚点会把上一板块的尾部留在吸顶栏下面。
 */
export function scrollToSectionHeading(sectionId: string, barSelector: string, behavior?: ScrollBehavior) {
  const section = document.getElementById(sectionId)
  if (!section) return

  const heading = (section.querySelector('.sp-sec-title, .pro-sec-header') as HTMLElement | null) ?? section
  const bar = document.querySelector<HTMLElement>(barSelector)
  const header = document.querySelector<HTMLElement>('header.ts-header-wrap')
  const barHeight = bar?.getBoundingClientRect().height ?? 0
  const headerHeight = header?.getBoundingClientRect().height ?? 0

  const headingTop = heading.getBoundingClientRect().top + window.scrollY
  const tucked = document.documentElement.getAttribute('data-header-tucked') === '1'
  // 先按头部收起估算落点，再据此判断滚动方向。
  const guess = Math.max(0, headingTop - barHeight - 12)
  const delta = guess - window.scrollY

  // 头部只在向下滚且越过 LOCK_ABOVE(90) 时收起，向上滚 6px 以上立刻展开，位移不足 6px 则保持原状。
  const headerVisible = delta > 6 ? guess <= 90 : delta < -6 ? true : !tucked
  const top = Math.max(0, headingTop - barHeight - 12 - (headerVisible ? headerHeight : 0))

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: behavior ?? (reduced ? 'auto' : 'smooth') })
  window.history.replaceState(null, '', `#${sectionId}`)
}

/**
 * 带 hash 打开页面时的校正。
 * Next 的 layout-router 会在 hydration 后用 scrollIntoView 跳到 hash 元素本身，
 * 落点是「section 顶边 - scroll-padding - scroll-margin」，标题仍会被吸顶栏挡住；
 * 这里等它跳完再校正两次，用户一旦有操作就停手。
 */
export function settleAtSectionHeading(sectionId: string, barSelector: string) {
  if (!document.getElementById(sectionId)) return
  let cancelled = false
  const cancel = () => {
    cancelled = true
  }
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  for (const type of events) window.addEventListener(type, cancel, {once: true, passive: true})
  const fit = () => {
    if (!cancelled) scrollToSectionHeading(sectionId, barSelector, 'auto')
  }
  window.requestAnimationFrame(fit)
  for (const delay of [250, 900]) {
    window.setTimeout(() => {
      fit()
      if (delay === 900) for (const type of events) window.removeEventListener(type, cancel)
    }, delay)
  }
}
