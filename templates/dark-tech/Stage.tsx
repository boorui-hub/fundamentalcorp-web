'use client'

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode
} from 'react'
import {useI18n} from './i18n'

export interface StagePanel {
  id: string
  title: string
  component: ReactNode
}

interface StageProps {
  panels: StagePanel[]
  initialIndex?: number
}

export default function Stage({ panels, initialIndex = 0 }: StageProps) {
  const { t } = useI18n()
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const activeIndexRef = useRef(initialIndex)
  activeIndexRef.current = activeIndex
  const panelRefs = useRef<Array<HTMLElement | null>>([])

  const total = panels.length

  const goTo = useCallback(
    (target: number) => {
      if (target < 0 || target >= total) return
      panelRefs.current[target]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [total]
  )

  // 顶部菜单通过 stage:goto 事件跳转版块；stage:init 让菜单知道有哪些版块。
  useEffect(() => {
    const handleGoto = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (typeof detail?.index === 'number') {
        goTo(detail.index)
      } else if (typeof detail?.id === 'string') {
        const targetId = detail.id
        const found = panels.findIndex(
          (p) => p.id === targetId || (targetId === 'solutions' && p.id === 'applications')
        )
        if (found !== -1) {
          goTo(found)
        }
      }
    }
    window.addEventListener('stage:goto', handleGoto)

    window.dispatchEvent(
      new CustomEvent('stage:init', {
        detail: { panels: panels.map((p, idx) => ({ id: p.id, index: idx })) }
      })
    )

    return () => window.removeEventListener('stage:goto', handleGoto)
  }, [goTo, panels])

  useEffect(() => {
    document.documentElement.classList.add('stage-active')
    document.body.classList.add('stage-active')
    return () => {
      document.documentElement.classList.remove('stage-active')
      document.body.classList.remove('stage-active')
    }
  }, [])

  // 版块进入视口中线时通知头部高亮当前菜单项。
  useEffect(() => {
    const visible = panelRefs.current.filter(Boolean) as HTMLElement[]
    if (!visible.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!hit) return
        const idx = visible.indexOf(hit.target as HTMLElement)
        if (idx === -1 || idx === activeIndexRef.current) return
        setActiveIndex(idx)
        activeIndexRef.current = idx
        window.dispatchEvent(
          new CustomEvent('stage:active', {
            detail: { index: idx, id: panels[idx].id, title: panels[idx].title }
          })
        )
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    visible.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [panels])

  // 直接带 #版块 打开时定位到对应版块。
  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    const foundIdx = panels.findIndex(
      (p) => p.id === hash || (hash === 'solutions' && p.id === 'applications')
    )
    if (foundIdx > 0) {
      requestAnimationFrame(() => goTo(foundIdx))
    }
  }, [panels, goTo])

  return (
    <div className="stage" role="region" aria-label={t('nav.sections_label')}>
      {panels.map((p, idx) => {
        const isActive = idx === activeIndex
        return (
          <div
            key={p.id}
            data-panel-id={p.id}
            data-index={idx}
            ref={(el) => {
              panelRefs.current[idx] = el
            }}
            className={`panel panel-${idx} ${isActive ? 'active' : ''}`}
          >
            {p.component}
          </div>
        )
      })}
    </div>
  )
}
