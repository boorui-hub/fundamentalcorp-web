'use client'
import type { ComponentProps } from 'react'
import type { TemplatePages } from '../contracts'
import PageIntro from '../../components/PageIntro'
import ContentImage from '../../components/ContentImage'
import { RichText } from '../../components/RichText'
import { useI18n, NEWS_CATEGORY_KEYS } from './i18n'

export default function Article({ d, crumbs }: ComponentProps<TemplatePages['Article']>) {
  const { t } = useI18n()
  const category = d.category ? t(NEWS_CATEGORY_KEYS[d.category] || '', d.category) : ''
  /* 分类目前只是文章上的扁平字段，没有可筛选的列表页，所以这一级不给链接。 */
  return (
    <>
      <PageIntro
        title={d.title}
        eyebrow={category || 'INSIGHTS'}
        description={d.summary || ''}
        crumbs={[...crumbs ?? [], ...(category ? [{ label: category }] : [])]}
      />
      <article className="page-content article">
        <ContentImage image={d.image} />
        {d.isSample && (
          <p className="sample-note">
            {t(
              'article.sample_note',
              '本文的容量与性能区间取自本站在售型号资料，其中部分型号的完整参数仍在与厂商核验；下单前请以对应规格书及 FAE 确认为准。'
            )}
          </p>
        )}
        {d.content && <RichText data={d.content} />}
      </article>
    </>
  )
}
