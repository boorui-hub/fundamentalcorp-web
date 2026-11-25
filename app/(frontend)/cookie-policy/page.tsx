import CookieSettingsButton from '@/components/CookieSettingsButton'
import {consentCopy, cookiePolicySections} from '@/lib/consent-copy'
import {needsConsentPrompt} from '@/lib/consent'
import {getServerLocale, type SiteLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
import {getSiteTemplate} from '@/lib/site-template'
import {pageMetadata} from '@/lib/seo'

export async function generateMetadata() {
  const locale = await getServerLocale()
  return pageMetadata({...pageCopy('cookie-policy', locale), path: '/cookie-policy', locale})
}

/* 未实现该视图的模板兜底：正文与模板共用同一份三语文案，不各写一套。 */
function Fallback({locale, canConfigure}: {locale: SiteLocale; canConfigure: boolean}) {
  const copy = consentCopy(locale)
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-3 text-2xl font-semibold">{copy.policy_title}</h1>
      <p className="mb-8 text-sm opacity-70">{copy.policy_intro}</p>
      {cookiePolicySections(locale).map(section => (
        <section key={section.title} className="mb-6">
          <h2 className="mb-2 text-base font-semibold">{section.title}</h2>
          <p className="text-sm leading-relaxed opacity-80">{section.body}</p>
        </section>
      ))}
      {canConfigure && <CookieSettingsButton locale={locale}/>}
    </div>
  )
}

export default async function Page() {
  const locale = await getServerLocale()
  const {template, settings} = await getSiteTemplate(locale)
  const canConfigure = needsConsentPrompt({gtmId: settings.gtmId, ga4Id: settings.ga4Id})
  const View = template.pages.CookiePolicy
  if (View) return <View canConfigure={canConfigure} />
  return <Fallback locale={locale} canConfigure={canConfigure} />
}
