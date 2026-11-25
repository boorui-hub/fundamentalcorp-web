'use client'

import {Fragment} from 'react'
import PageIntro from '@/components/PageIntro'
import {consentCopy, cookiePolicySections} from '@/lib/consent-copy'
import {useI18n} from './i18n'

export default function CookiePolicy({canConfigure}: {canConfigure: boolean}) {
  const {locale} = useI18n()
  const copy = consentCopy(locale)
  const sections = cookiePolicySections(locale)

  return (
    <>
      <PageIntro title={copy.policy_title} eyebrow="COOKIE" description={copy.policy_intro} />
      <article className="page-content article">
        {sections.map(section => (
          <Fragment key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </Fragment>
        ))}
        {canConfigure && (
          <p className="mt-8">
            {/* 模板里有未分层的 button{color:inherit}，会盖掉 Tailwind 的文字色工具类，所以颜色写进行内样式。 */}
            <button
              type="button"
              className="border border-[#075bc7] px-5 py-2.5 text-[14px] font-medium hover:bg-[#f2f5f7]"
              style={{color: '#075bc7'}}
              onClick={() => window.dispatchEvent(new CustomEvent('ic:consent-open'))}
            >
              {copy.settings}
            </button>
          </p>
        )}
      </article>
    </>
  )
}
