'use client'

/* Cookie 横幅（左下角卡片）+ 同意之后的第三方装载。
   横幅只在「后台填了投放 ID」且「本机还没记过选择」时出现；两者缺一都等于不扰民。
   拒绝时不注入任何 googletagmanager 脚本，而不是加载了再告诉 Google 别记录。 */

import {useEffect, useState} from 'react'
import Link from 'next/link'
import {
  ALLOW_ALL,
  CONSENT_COOKIE,
  DENY_ALL,
  consentCookie,
  googleConsent,
  needsConsentPrompt,
  parseConsent,
  sanitizeTagId,
  serializeConsent,
  tagUrls,
  type ConsentChoice,
  type ConsentPurposes,
} from '@/lib/consent'
import {consentCopy, purposeRows} from '@/lib/consent-copy'
import type {SiteLocale} from '@/lib/locale'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    /** 第三方脚本是否已经在这一页跑起来了，避免重复注入。 */
    __icConsentLoaded?: boolean
  }
}

type Props = {
  locale: SiteLocale
  gtmId?: string | null
  ga4Id?: string | null
  /** 服务端读 ic_consent 得到的结果；null 表示这位访客还没表过态。 */
  choice: ConsentChoice | null
}

function readBrowserConsent(): ConsentChoice | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))
  return parseConsent(match?.[1] ?? null)
}

export default function CookieConsent({locale, gtmId, ga4Id, choice}: Props) {
  const copy = consentCopy(locale)
  const ids = {gtmId: sanitizeTagId(gtmId, 'gtm'), ga4Id: sanitizeTagId(ga4Id, 'ga4')}
  const asked = needsConsentPrompt(ids)
  const [stored, setStored] = useState<ConsentChoice | null>(choice)
  const [panel, setPanel] = useState(false)
  const [draft, setDraft] = useState<ConsentPurposes>(choice?.granted ?? DENY_ALL)
  const [visible, setVisible] = useState(asked && !choice)

  /* 把四项信号推给 gtag，并在需要时补上第三方脚本；服务端首屏已经装载过的不重复注入。 */
  function applyTags(granted: ConsentPurposes) {
    const state = googleConsent(granted)
    const layer = (window.dataLayer = window.dataLayer || [])
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        layer.push(arguments)
      }
    }
    window.gtag('consent', 'update', state)
    if (window.__icConsentLoaded || !Object.values(state).includes('granted')) return
    window.__icConsentLoaded = true
    const urls = tagUrls(ids)
    if (urls.ga4 && ids.ga4Id) window.gtag('config', ids.ga4Id)
    for (const src of [urls.gtm, urls.ga4]) {
      if (!src) continue
      const script = document.createElement('script')
      script.src = src
      script.async = true
      document.head.appendChild(script)
    }
  }

  function save(granted: ConsentPurposes) {
    const updatedAt = new Date().toISOString()
    document.cookie = consentCookie(serializeConsent(granted, updatedAt))
    setStored({granted, updatedAt})
    setVisible(false)
    setPanel(false)
    applyTags(granted)
  }

  function close() {
    if (stored) {
      setVisible(false)
      setPanel(false)
      return
    }
    /* 第一次访问直接关横幅＝全部拒绝，这个语义在文案和 Cookie 政策里都写明了。 */
    save(DENY_ALL)
  }

  useEffect(() => {
    const fresh = readBrowserConsent()
    if (fresh) {
      setStored(fresh)
      setDraft(fresh.granted)
      setVisible(false)
      applyTags(fresh.granted)
    }
    /* 重新打开时现读 cookie：面板初值跟着最新选择，而不是挂载那一刻的快照。 */
    const open = () => {
      const current = readBrowserConsent()
      setDraft(current?.granted ?? DENY_ALL)
      setPanel(true)
      setVisible(true)
    }
    window.addEventListener('ic:consent-open', open)
    return () => window.removeEventListener('ic:consent-open', open)
  }, [])

  if (!asked || !visible) return null

  return (
    <section
      data-ic-consent
      role="region"
      aria-label={copy.title}
      className="fixed bottom-4 left-4 right-4 z-40 rounded-lg border border-[#d6e0e6] bg-white p-5 text-[#142d3c] shadow-[0_16px_44px_rgba(8,29,42,0.22)] sm:right-auto sm:w-[420px] sm:p-6"
    >
      <button
        type="button"
        onClick={close}
        aria-label={copy.close}
        title={stored ? copy.close : copy.close_hint}
        className="ic-consent-close absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none transition-colors"
      >
        ×
      </button>

      <h2 className="pr-8 text-[17px] font-semibold leading-snug">{copy.title}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-[#526675]">{copy.body}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium">
        <Link href="/privacy" className="ic-consent-link">
          {copy.privacy}
        </Link>
        <Link href="/cookie-policy" className="ic-consent-link">
          {copy.policy}
        </Link>
      </p>

      {panel && (
        <div className="mt-4 border-t border-[#d6e0e6] pt-4">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#526675]">{copy.purpose_title}</h3>
          <p className="mt-1 text-[12px] leading-relaxed text-[#526675]">{copy.purpose_hint}</p>
          <ul className="mt-3 space-y-3">
            {purposeRows(locale).map(row => (
              <li key={row.key}>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={draft[row.key]}
                    onChange={event => setDraft({...draft, [row.key]: event.target.checked})}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#075bc7]"
                  />
                  <span>
                    <span className="block text-[14px] font-medium">{row.title}</span>
                    <span className="block text-[12px] leading-relaxed text-[#526675]">{row.description}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setPanel(value => !value)}
          className="ic-consent-quiet rounded px-4 py-2 text-[13px] font-medium transition-colors"
        >
          {copy.configure}
        </button>
        {panel && (
          <button
            type="button"
            onClick={() => save(draft)}
            className="ic-consent-save rounded px-4 py-2 text-[13px] font-medium transition-colors"
          >
            {copy.save}
          </button>
        )}
        <button
          type="button"
          onClick={() => save(ALLOW_ALL)}
          className="ic-consent-accept rounded px-4 py-2 text-[13px] font-medium transition-colors"
        >
          {copy.accept}
        </button>
      </div>
    </section>
  )
}
