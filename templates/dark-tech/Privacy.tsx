'use client'

import PageIntro from '@/components/PageIntro'
import Link from 'next/link'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import {consentCopy} from '@/lib/consent-copy'
import {useI18n} from './i18n'

export default function Privacy(){
  const {t, locale} = useI18n()

  return (
    <>
      <PageIntro
        title={t('privacy.title', '隐私说明')}
        eyebrow="PRIVACY"
        description={t('privacy.desc', '了解本网站如何处理您主动提交的信息。')}
      />
      <article className="page-content article">
        <h2>{t('privacy.s1_title', '咨询信息')}</h2>
        <p>{t('privacy.s1_desc', '提交需求时，我们收集公司名称、联系人、邮箱、可选电话、应用领域及需求描述，用于处理咨询与后续沟通。请勿填写与项目无关的敏感信息。')}</p>

        <h2>{t('privacy.s2_title', '访问统计')}</h2>
        <p>{t('privacy.s2_desc', '网站记录访客 IP（通过可信代理获取时）、服务器接收时间、页面路径、来源页面、浏览器与设备信息、会话标识和性能指标，用于了解访问情况及改善体验。会话标识存放在浏览器 sessionStorage 中，统计不包含表单正文。')}</p>

        <h2>{t('privacy.s3_title', 'Cookie 与同类技术')}</h2>
        <p>{t('privacy.s3_desc')}</p>
        <p>
          {t('privacy.cookie_hint')}
          <Link href="/cookie-policy">{consentCopy(locale).policy}</Link>
        </p>

        <h2>{t('privacy.s4_title', '访问与管理')}</h2>
        <p>{t('privacy.s4_desc')}</p>
      </article>
    </>
  )
}
