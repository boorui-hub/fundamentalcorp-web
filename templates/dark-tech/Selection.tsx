'use client'

import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import Catalog from './Catalog'
import {useI18n} from './i18n'

export default function Selection(props: ComponentProps<TemplatePages['Products']>) {
  const {t} = useI18n()

  return (
    <>
      <section className="catalog-intro bg-white border-t border-gray-200">
        <span className="eyebrow">{t('catalog.intro_eyebrow', 'PRODUCTS / 详细选型目录')}</span>
        <h1>{t('catalog.intro_title', '让参数，匹配您的需求。')}</h1>
        <p>{t('catalog.intro_desc', '按接口、容量与应用筛选，查看产品资料并咨询选型。')}</p>
      </section>

      <Catalog key={JSON.stringify(props.query)} {...props} />
    </>
  )
}
