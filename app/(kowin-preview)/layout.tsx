import type { CSSProperties, ReactNode } from 'react'
import type { Metadata } from 'next'
import { getServerLocale, htmlLang, skipLinkLabel } from '@/lib/locale'
import { siteContext } from '@/lib/site-data'
import { siteBuilder } from '@/lib/site-builder'
import { template as kowin } from '@/templates/kowin'

/* kowin 模板尚未写入数据库枚举时的内部预览入口：自带根布局与 kowin 样式，
   不影响当前生效模板的页面、样式与数据。 */
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' } }

const hex = (value: string | null | undefined, fallback: string) => (/^#[0-9a-f]{6}$/i.test(value || '') ? value! : fallback)

export default async function KowinPreviewLayout({ children }: { children: ReactNode }) {
  const locale = await getServerLocale()
  const [site, design] = await Promise.all([siteContext(locale), siteBuilder(locale)])
  const Shell = kowin.Shell

  return (
    <html lang={htmlLang(locale)}>
      <head>
        <link rel="stylesheet" href={kowin.stylesheet} />
      </head>
      <body
        data-template="kowin"
        data-template-version={kowin.version}
        style={{ '--primary': hex(site.theme.primaryColor, '#0065a8'), '--accent': hex(site.theme.accentColor, '#eab44d') } as CSSProperties}
      >
        <a href="#main" className="skip-link">
          {skipLinkLabel(locale)}
        </a>
        <Shell {...site} {...design} locale={locale}>
          {children}
        </Shell>
      </body>
    </html>
  )
}
