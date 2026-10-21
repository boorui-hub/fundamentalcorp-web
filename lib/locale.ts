import { cookies, headers } from 'next/headers'

export type SiteLocale = 'zh' | 'en' | 'vi'

export const LOCALE_COOKIE = 'ic_site_locale'

const HTML_LANG: Record<SiteLocale, string> = { zh: 'zh-CN', en: 'en-US', vi: 'vi-VN' }

const SKIP_LINK: Record<SiteLocale, string> = {
  zh: '跳转到内容',
  en: 'Skip to content',
  vi: 'Bỏ qua để đến nội dung',
}

export function isSiteLocale(value: unknown): value is SiteLocale {
  return value === 'zh' || value === 'en' || value === 'vi'
}

/* Cookie 可能存 'vi-VN' 这类浏览器语言串，统一折叠到三种站点语言。 */
export function normalizeLocale(value: string | null | undefined): SiteLocale | null {
  if (!value) return null
  const v = value.toLowerCase()
  if (v.startsWith('vi')) return 'vi'
  if (v.startsWith('en')) return 'en'
  if (v.startsWith('zh')) return 'zh'
  return null
}

/* 浏览器语言头按 q 值排序：'vi-VN,vi;q=0.9,en-US;q=0.8' → vi。'*' 与 q=0 视为不支持。 */
function acceptLanguageLocale(value: string | null | undefined): SiteLocale | null {
  if (!value) return null
  const ordered = value
    .split(',')
    .map((part, order) => {
      const [tag = '', ...params] = part.trim().split(';')
      let q = 1
      for (const param of params) {
        const [key, raw] = param.trim().split('=')
        if (key?.toLowerCase() === 'q') {
          const parsed = Number(raw)
          q = Number.isFinite(parsed) ? parsed : 0
        }
      }
      return { tag: tag.trim(), q, order }
    })
    .filter(item => item.tag && item.tag !== '*' && item.q > 0)
    .sort((a, b) => b.q - a.q || a.order - b.order)

  for (const item of ordered) {
    const locale = normalizeLocale(item.tag)
    if (locale) return locale
  }
  return null
}

export function htmlLang(locale: SiteLocale): string {
  return HTML_LANG[locale]
}

export function skipLinkLabel(locale: SiteLocale): string {
  return SKIP_LINK[locale]
}

const OG_LOCALE: Record<SiteLocale, string> = { zh: 'zh_CN', en: 'en_US', vi: 'vi_VN' }

export function ogLocale(locale: SiteLocale): string {
  return OG_LOCALE[locale]
}

/* 站点级 TDK 与品牌名（界面文案，不走 CMS 本地化；越南语单独维护）。 */
type SiteMeta = { name: string; title: string; description: string; homeTitle: string; template: string }
const SITE_META: Record<SiteLocale, SiteMeta> = {
  zh: {
    name: 'IC 芯存科技',
    title: 'IC 芯存科技 · eMMC / UFS / SPI NAND 嵌入式存储方案',
    description: 'IC 芯存科技提供 eMMC、UFS、SPI NAND 嵌入式存储产品与选型支持，覆盖智能汽车、工业控制、智能平板、穿戴设备与机顶盒等应用场景，可申请样品并进行技术验证。',
    homeTitle: 'IC 芯存科技 · 方寸之间，存储无限可能',
    template: '%s | IC 芯存科技',
  },
  en: {
    name: 'IC Storage',
    title: 'IC Storage · eMMC / UFS / SPI NAND Embedded Storage Solutions',
    description: 'IC Storage supplies eMMC, UFS, SPI NAND and LPDDR embedded storage for automotive, industrial control, tablets, wearables and set-top boxes, with sample requests and engineering support.',
    homeTitle: 'IC Storage · Embedded Storage, Infinite Possibilities',
    template: '%s | IC Storage',
  },
  vi: {
    name: 'IC Storage',
    title: 'IC Storage · Giải pháp lưu trữ nhúng eMMC / UFS / SPI NAND',
    description: 'IC Storage cung cấp bộ nhớ nhúng eMMC, UFS, SPI NAND và LPDDR cho ô tô, điều khiển công nghiệp, máy tính bảng, thiết bị đeo và set-top box, kèm hỗ trợ mẫu thử và kỹ thuật.',
    homeTitle: 'IC Storage · Lưu trữ nhúng, vạn khả năng',
    template: '%s | IC Storage',
  },
}

export function siteMeta(locale: SiteLocale): SiteMeta {
  return SITE_META[locale]
}

/* 优先级：用户手动选择的 cookie > 浏览器 Accept-Language > 中文兜底。
   自动识别不落 cookie，浏览器语言偏好改变后下次访问会跟随变化。 */
export async function getServerLocale(): Promise<SiteLocale> {
  try {
    const saved = normalizeLocale((await cookies()).get(LOCALE_COOKIE)?.value)
    if (saved) return saved
  } catch {
    // 无请求上下文（脚本/构建）时继续走兜底。
  }
  try {
    return acceptLanguageLocale((await headers()).get('accept-language')) ?? 'zh'
  } catch {
    return 'zh'
  }
}
