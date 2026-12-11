import { cookies } from 'next/headers'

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
    name: 'Fundamental',
    title: 'Fundamental · eMMC / UFS / SPI NAND 嵌入式存储方案',
    description: 'Fundamental 提供 eMMC、UFS、SPI NAND 嵌入式存储产品与选型支持，覆盖智能汽车、工业控制、智能平板、穿戴设备与机顶盒等应用场景，可申请样品并进行技术验证。',
    homeTitle: 'Fundamental · 方寸之间，存储无限可能',
    template: '%s | Fundamental',
  },
  en: {
    name: 'Fundamental',
    title: 'Fundamental · eMMC / UFS / SPI NAND Embedded Storage Solutions',
    description: 'Fundamental supplies eMMC, UFS, SPI NAND and LPDDR embedded storage for automotive, industrial control, tablets, wearables and set-top boxes, with sample requests and engineering support.',
    homeTitle: 'Fundamental · Embedded Storage, Infinite Possibilities',
    template: '%s | Fundamental',
  },
  vi: {
    name: 'Fundamental',
    title: 'Fundamental · Giải pháp lưu trữ nhúng eMMC / UFS / SPI NAND',
    description: 'Fundamental cung cấp bộ nhớ nhúng eMMC, UFS, SPI NAND và LPDDR cho ô tô, điều khiển công nghiệp, máy tính bảng, thiết bị đeo và set-top box, kèm hỗ trợ mẫu thử và kỹ thuật.',
    homeTitle: 'Fundamental · Lưu trữ nhúng, vạn khả năng',
    template: '%s | Fundamental',
  },
}

export function siteMeta(locale: SiteLocale): SiteMeta {
  return SITE_META[locale]
}

/* 站点默认英文：只有用户明确选择过语言（cookie）才切换，浏览器 Accept-Language 不参与判断。 */
export function resolveSiteLocale(cookieValue: string | null | undefined): SiteLocale {
  return normalizeLocale(cookieValue) || 'en'
}

export async function getServerLocale(): Promise<SiteLocale> {
  let saved: string | null | undefined
  try {
    saved = (await cookies()).get(LOCALE_COOKIE)?.value
  } catch {
    // 无请求上下文（脚本/构建）时由 resolveSiteLocale 返回默认语言。
  }
  return resolveSiteLocale(saved)
}
