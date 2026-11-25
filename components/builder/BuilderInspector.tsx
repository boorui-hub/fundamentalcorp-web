'use client'

import { useEffect, useState } from 'react'

export function BuilderInspector() {
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    // 1. Detect if inside iframe or preview mode
    const inIframe = typeof window !== 'undefined' && window.self !== window.top
    const hasPreview = typeof window !== 'undefined' && window.location.search.includes('preview=1')
    if (!inIframe && !hasPreview) return

    setIsActive(true)

    // 2. Inject visual inspector styling
    const styleEl = document.createElement('style')
    styleEl.id = 'ic-builder-inspector-styles'
    styleEl.innerHTML = `
      .ic-inspect-hover {
        outline: 2px dashed #00dc82 !important;
        outline-offset: 3px !important;
        cursor: pointer !important;
        transition: outline 0.15s ease !important;
      }
      .ic-inspect-selected {
        outline: 2px solid #00dc82 !important;
        outline-offset: 4px !important;
        box-shadow: 0 0 16px rgba(0, 220, 130, 0.45) !important;
        animation: icInspectGlow 2s infinite ease-in-out !important;
      }
      @keyframes icInspectGlow {
        0%, 100% { outline-color: #00dc82; box-shadow: 0 0 12px rgba(0, 220, 130, 0.4); }
        50% { outline-color: #38ef7d; box-shadow: 0 0 22px rgba(0, 220, 130, 0.7); }
      }
      .ic-inspect-badge {
        position: fixed;
        background: #00dc82;
        color: #05101f;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 4px;
        pointer-events: none;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
        box-shadow: 0 4px 12px rgba(0,0,0,0.35);
        display: none;
        white-space: nowrap;
        transform: translateY(-100%);
        margin-top: -6px;
        transition: opacity 0.15s ease;
      }
    `
    document.head.appendChild(styleEl)

    // 3. Create floating inspector tooltip badge
    let badgeEl = document.getElementById('ic-builder-badge') as HTMLDivElement | null
    if (!badgeEl) {
      badgeEl = document.createElement('div')
      badgeEl.id = 'ic-builder-badge'
      badgeEl.className = 'ic-inspect-badge'
      document.body.appendChild(badgeEl)
    }

    let currentHoverEl: HTMLElement | null = null

    const showBadge = (target: HTMLElement, text: string) => {
      if (!badgeEl) return
      const rect = target.getBoundingClientRect()
      badgeEl.innerText = text
      badgeEl.style.display = 'block'
      badgeEl.style.opacity = '1'

      // Keep badge within screen viewport
      let top = rect.top
      let left = Math.max(8, rect.left)
      if (top < 30) top = rect.bottom + 28
      badgeEl.style.top = `${top}px`
      badgeEl.style.left = `${left}px`
    }

    const hideBadge = () => {
      if (badgeEl) {
        badgeEl.style.display = 'none'
        badgeEl.style.opacity = '0'
      }
    }

    // Helper to resolve the semantic block and field of any clicked/hovered element
    const resolveTarget = (el: HTMLElement | null) => {
      if (!el || el === document.body || el === document.documentElement) return null

      // Find closest stage panel or block container to determine block index
      const panelEl = el.closest('[data-index], .panel, [data-panel-id]') as HTMLElement | null
      let blockIndex = 0
      if (panelEl) {
        const rawIndex = panelEl.getAttribute('data-index')
        if (rawIndex !== null) {
          blockIndex = parseInt(rawIndex, 10)
        } else {
          // Fallback to dom index
          const allPanels = Array.from(document.querySelectorAll('.panel, [data-panel-id]'))
          const idx = allPanels.indexOf(panelEl)
          if (idx !== -1) blockIndex = idx
        }
      }

      // Check explicit data-builder-field
      const fieldEl = el.closest('[data-builder-field]') as HTMLElement | null
      if (fieldEl) {
        const fieldKey = fieldEl.getAttribute('data-builder-field') || 'title'
        return { el: fieldEl, blockIndex, fieldKey, type: fieldKey === 'image' ? 'image' : 'field' }
      }

      // Check images / video / media
      const imgEl = el.closest('img, video, picture') as HTMLElement | null
      if (imgEl) {
        return { el: imgEl, blockIndex, fieldKey: 'image', type: 'image' }
      }

      // Check button / action links
      const btnEl = el.closest('a, button, [role="button"]') as HTMLElement | null
      if (btnEl && !btnEl.classList.contains('stage-dot')) {
        const text = btnEl.innerText?.trim() || ''
        const href = btnEl.getAttribute('href') || ''
        const isSecondary = text.includes('样品') || href.includes('inquiry') || btnEl.classList.contains('border')
        const fieldKey = isSecondary ? 'secondaryButtonLabel' : 'buttonLabel'
        return { el: btnEl, blockIndex, fieldKey, type: 'button' }
      }

      // Check headings
      const hEl = el.closest('h1, h2, h3, h4') as HTMLElement | null
      if (hEl) {
        const text = hEl.innerText?.trim() || ''
        return { el: hEl, blockIndex, fieldKey: 'title', type: 'heading' }
      }

      // Check eyebrow / subtitle
      const eyebrowEl = el.closest('.eyebrow, [class*="uppercase"], [class*="tracking-widest"]') as HTMLElement | null
      if (eyebrowEl && eyebrowEl.tagName !== 'BUTTON') {
        return { el: eyebrowEl, blockIndex, fieldKey: 'subtitle', type: 'subtitle' }
      }

      // Check paragraph / prose
      const pEl = el.closest('p, [class*="leading-relaxed"]') as HTMLElement | null
      if (pEl) {
        return { el: pEl, blockIndex, fieldKey: 'text', type: 'text' }
      }

      // Check data product cards
      const productCard = el.closest('[href*="/products/"]') as HTMLElement | null
      if (productCard) {
        return { el: productCard, blockIndex, fieldKey: 'dataSourceCategory', type: 'data' }
      }

      // Check form inputs
      const formEl = el.closest('form') as HTMLElement | null
      if (formEl) {
        return { el: formEl, blockIndex, fieldKey: 'formGoal', type: 'form' }
      }

      // Default fallback to the panel container itself
      if (panelEl) {
        return { el: panelEl, blockIndex, fieldKey: 'title', type: 'section' }
      }

      return null
    }

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const resolved = resolveTarget(target)
      if (!resolved) {
        if (currentHoverEl) {
          currentHoverEl.classList.remove('ic-inspect-hover')
          currentHoverEl = null
          hideBadge()
        }
        return
      }

      if (currentHoverEl !== resolved.el) {
        if (currentHoverEl) currentHoverEl.classList.remove('ic-inspect-hover')
        currentHoverEl = resolved.el
        currentHoverEl.classList.add('ic-inspect-hover')

        let label = `📦 区块 #${resolved.blockIndex + 1}`
        if (resolved.fieldKey === 'buttonLabel') label = '🎯 主按钮 (Button)'
        else if (resolved.fieldKey === 'secondaryButtonLabel') label = '🎯 次按钮 (Secondary CTA)'
        else if (resolved.fieldKey === 'title') label = '📝 主标题 (Title)'
        else if (resolved.fieldKey === 'subtitle') label = '🏷️ 眉题/小标题 (Subtitle)'
        else if (resolved.fieldKey === 'titleHighlight') label = '✨ 高亮强调文案'
        else if (resolved.fieldKey === 'text') label = '📄 描述正文 (Text)'
        else if (resolved.fieldKey === 'dataSourceCategory') label = '⚡ 动态数据源 (Products Data)'
        else if (resolved.fieldKey === 'formGoal') label = '📋 获客询盘表单 (Lead Form)'
        else if (resolved.fieldKey === 'marqueeText') label = '✨ 跑马灯合规文案 (Marquee)'
        else if (resolved.fieldKey === 'image') label = '🖼️ 图片素材与尺寸自适应 (点击设置)'

        showBadge(resolved.el, label)
      }
    }

    const onMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null
      if (!related || related.tagName === 'HTML' || related === document.body) {
        if (currentHoverEl) {
          currentHoverEl.classList.remove('ic-inspect-hover')
          currentHoverEl = null
          hideBadge()
        }
      }
    }

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const resolved = resolveTarget(target)
      if (!resolved) return

      // Stop normal navigation & form submission
      e.preventDefault()
      e.stopPropagation()

      // Visual feedback: select outline
      document.querySelectorAll('.ic-inspect-selected').forEach((item) => item.classList.remove('ic-inspect-selected'))
      resolved.el.classList.add('ic-inspect-selected')

      // Notify parent VisualBuilderView
      const actualContent = (resolved.el.innerText || resolved.el.textContent || '').trim()
      const actualHref = resolved.el.getAttribute('href') || (resolved.el.closest('a') as HTMLAnchorElement)?.getAttribute('href') || ''
      const textPreview = actualContent.slice(0, 40).replace(/\s+/g, ' ').trim()
      window.parent.postMessage(
        {
          type: 'IC_BUILDER_SELECT_ELEMENT',
          blockIndex: resolved.blockIndex,
          fieldKey: resolved.fieldKey,
          elementType: resolved.type,
          textPreview,
          actualContent,
          actualHref
        },
        window.location.origin
      )
    }

    // Listen to parent instructions
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== 'IC_BUILDER_NAVIGATE_TO_INDEX') return
      const targetIndex = Number(e.data.index)
      const panelCount = document.querySelectorAll('.stage .panel').length
      if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= panelCount) return
      window.dispatchEvent(new CustomEvent('stage:goto', { detail: { index: targetIndex } }))
    }

    document.addEventListener('mouseover', onMouseOver, true)
    document.addEventListener('mouseout', onMouseOut, true)
    document.addEventListener('click', onClick, true)
    window.addEventListener('message', onMessage)

    return () => {
      document.removeEventListener('mouseover', onMouseOver, true)
      document.removeEventListener('mouseout', onMouseOut, true)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('message', onMessage)
      styleEl.remove()
      if (badgeEl) badgeEl.remove()
    }
  }, [])

  if (!isActive) return null
  return null
}
