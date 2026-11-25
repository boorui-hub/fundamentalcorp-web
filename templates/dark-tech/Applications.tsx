'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import ApplicationBento from './ApplicationBento'
import { useI18n } from './i18n'

export default function Applications({ docs }: ComponentProps<TemplatePages['Applications']>) {
  const { t } = useI18n()
  const lede = t('apps.banner_lede', '覆盖 {count} 个行业方向，从具体设备出发，让接口、容量与可靠性要求相互匹配。').replace(
    '{count}',
    String(docs.length)
  )

  return (
    <>
      <section className="applications-banner">
        <Image src="/images/industry/applications-banner.png" alt="" fill sizes="100vw" priority />
        <div className="applications-banner-copy">
          <nav className="applications-crumb" aria-label={t('apps.crumb_aria', '面包屑导航')}>
            <Link href="/">{t('apps.crumb_home', '首页')}</Link>
            <i aria-hidden="true" />
            <span>{t('apps.crumb_self', '行业应用')}</span>
          </nav>
          <span className="eyebrow">{t('apps.intro_eyebrow', 'APPLICATIONS / 应用领域')}</span>
          <h1>{t('apps.intro_title', '存储，走进每一种现场。')}</h1>
          <p>{lede}</p>
        </div>
      </section>
      <ApplicationBento applications={docs} />
    </>
  )
}
