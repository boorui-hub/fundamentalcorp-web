/* Cookie 同意的纯逻辑：解析、序列化、ID 白名单、Google Consent Mode v2 信号映射。
   不放 React、不放 next/headers，全部可单测（tests/consent.test.ts）。

   两条硬规则：
   1. 解析失败或版本不符一律返回 null（= 没选过），绝不按默认值放行；
   2. 没拿到同意就不加载第三方——拒绝意味着零个 googletagmanager 字节，
      而不是「脚本照加载、只是告诉 Google 别记录」。 */

export const CONSENT_COOKIE = 'ic_consent'
/** 一年。到期后重新询问，与主流 CMP 的复询周期一致。 */
export const CONSENT_MAX_AGE = 31536000
/** 用途集合变化（加/减开关）时上调，老 cookie 会被判为过期。 */
export const CONSENT_VERSION = 1

export type ConsentPurposes = {
  analytics: boolean
  ads: boolean
  adPersonalization: boolean
  adUserData: boolean
}

export type ConsentChoice = {granted: ConsentPurposes; updatedAt: string}

export const DENY_ALL: ConsentPurposes = {analytics: false, ads: false, adPersonalization: false, adUserData: false}
export const ALLOW_ALL: ConsentPurposes = {analytics: true, ads: true, adPersonalization: true, adUserData: true}

/** short 是 cookie 里的键名，改名等于让所有人重新选一次。 */
export const PURPOSE_ORDER: Array<{key: keyof ConsentPurposes; short: string}> = [
  {key: 'analytics', short: 'a'},
  {key: 'ads', short: 'ad'},
  {key: 'adPersonalization', short: 'ap'},
  {key: 'adUserData', short: 'au'},
]

export type GoogleConsentState = {
  analytics_storage: 'granted' | 'denied'
  ad_storage: 'granted' | 'denied'
  ad_personalization: 'granted' | 'denied'
  ad_user_data: 'granted' | 'denied'
}

const flag = (value: unknown): boolean | null => (value === 1 || value === 0 ? Boolean(value) : null)

/** 只接受本站自己写的那种紧凑形态；任何字段缺失或类型不对都当作没选过。 */
export function parseConsent(raw: string | null | undefined): ConsentChoice | null {
  if (!raw) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    try {
      data = JSON.parse(decodeURIComponent(raw))
    } catch {
      return null
    }
  }
  if (typeof data !== 'object' || data === null) return null
  const record = data as Record<string, unknown>
  if (record.v !== CONSENT_VERSION) return null
  if (typeof record.t !== 'string' || !record.t) return null
  const granted: Partial<ConsentPurposes> = {}
  for (const {key, short} of PURPOSE_ORDER) {
    const value = flag(record[short])
    if (value === null) return null
    granted[key] = value
  }
  return {granted: granted as ConsentPurposes, updatedAt: record.t}
}

export function serializeConsent(granted: ConsentPurposes, updatedAt: string): string {
  const record: Record<string, unknown> = {v: CONSENT_VERSION}
  for (const {key, short} of PURPOSE_ORDER) record[short] = granted[key] ? 1 : 0
  record.t = updatedAt
  return JSON.stringify(record)
}

/** 第一方 cookie：同站可读、不设 Domain，SameSite=Lax 够用（没有跨站回跳场景）。 */
export function consentCookie(value: string): string {
  return `${CONSENT_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${CONSENT_MAX_AGE}; SameSite=Lax`
}

export function googleConsent(granted: ConsentPurposes): GoogleConsentState {
  const say = (on: boolean): 'granted' | 'denied' => (on ? 'granted' : 'denied')
  return {
    analytics_storage: say(granted.analytics),
    ad_storage: say(granted.ads),
    ad_personalization: say(granted.adPersonalization),
    ad_user_data: say(granted.adUserData),
  }
}

const TAG_PATTERNS: Record<'gtm' | 'ga4', RegExp> = {
  gtm: /^GTM-[A-Z0-9]{4,12}$/,
  ga4: /^G-[A-Z0-9]{4,12}$/,
}

/** 后台填的 ID 只有过白名单才允许进脚本地址；其余一律 null，等于没填。 */
export function sanitizeTagId(value: unknown, kind: 'gtm' | 'ga4'): string | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toUpperCase()
  if (!normalized) return null
  return TAG_PATTERNS[kind].test(normalized) ? normalized : null
}

export type TagIds = {gtmId?: string | null; ga4Id?: string | null}

/** 有没有需要同意的事：两个 ID 都没填（或填得不合法）就不该弹横幅扰民。 */
export function needsConsentPrompt(ids: TagIds): boolean {
  return Boolean(sanitizeTagId(ids.gtmId, 'gtm') || sanitizeTagId(ids.ga4Id, 'ga4'))
}

export type TagPlan = {gtm: string | null; ga4: string | null; load: boolean}

/** 这一页到底要不要放第三方脚本：任何一项用途被打开才放。 */
export function tagPlan(ids: TagIds & {choice: ConsentChoice | null}): TagPlan {
  const granted = ids.choice?.granted
  const load = Boolean(granted && PURPOSE_ORDER.some(({key}) => granted[key]))
  if (!load) return {gtm: null, ga4: null, load: false}
  return {gtm: sanitizeTagId(ids.gtmId, 'gtm'), ga4: sanitizeTagId(ids.ga4Id, 'ga4'), load: true}
}

const TAG_BASE = 'https://www.googletagmanager.com'

/** 第三方地址只由白名单 ID 拼出，不接受后台传进来的其它文本。 */
export function tagUrls(ids: TagIds): {gtm: string | null; ga4: string | null} {
  const gtm = sanitizeTagId(ids.gtmId, 'gtm')
  const ga4 = sanitizeTagId(ids.ga4Id, 'ga4')
  return {gtm: gtm ? `${TAG_BASE}/gtm.js?id=${gtm}` : null, ga4: ga4 ? `${TAG_BASE}/gtag/js?id=${ga4}` : null}
}

export type ConsentFrame = {
  /** 该不该弹横幅：有人需要同意这件事、且本机还没记过选择。 */
  prompt: boolean
  /** 首屏内联脚本源码：没同意时不含任何第三方地址。 */
  bootstrap: string
}

/* 内联脚本保持第一方：Google 的桩函数把指令排进 dataLayer，外部脚本初始化时按顺序回放。
   第三方脚本由这段脚本自己 createElement 注入，不写成 <script src>：React 会把 head 里带
   async 的外部脚本提前搬走，写在 HTML 里的那点顺序并不可靠（2026-10-24 的验证脚本抓到过）。
   注入只发生在这段同步脚本跑完 default + update 之后，顺序由执行顺序保证。 */
export function consentFrame(ids: TagIds, choice: ConsentChoice | null): ConsentFrame {
  const plan = tagPlan({...ids, choice})
  const lines = [
    'window.dataLayer=window.dataLayer||[]',
    'function icGtag(){window.dataLayer.push(arguments)}',
    'window.gtag=window.gtag||icGtag',
    `window.gtag('consent','default',${JSON.stringify(googleConsent(DENY_ALL))})`,
  ]
  if (plan.load) {
    lines.push(`window.gtag('consent','update',${JSON.stringify(googleConsent(choice!.granted))})`)
    const ga4Id = sanitizeTagId(ids.ga4Id, 'ga4')
    if (ga4Id) lines.push(`window.gtag('config',${JSON.stringify(ga4Id)})`)
    lines.push('window.__icConsentLoaded=true')
    const urls = tagUrls(ids)
    const srcs = [urls.gtm, urls.ga4].filter((url): url is string => Boolean(url))
    lines.push(`for(var icSrc of ${JSON.stringify(srcs)}){var icScript=document.createElement('script');icScript.src=icSrc;icScript.async=true;document.head.appendChild(icScript)}`)
  }
  return {prompt: needsConsentPrompt(ids) && !choice, bootstrap: `(function(){${lines.join(';')}})();`}
}
