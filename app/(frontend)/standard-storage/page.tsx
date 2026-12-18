import type {Metadata} from 'next'
import {getServerLocale} from '@/lib/locale'
import {pageCopy} from '@/lib/page-copy'
import {pageMetadata} from '@/lib/seo'
import {
  STANDARD_STORAGE_COPY_KEYS,
  STANDARD_STORAGE_PATHS,
  standardStorageBreadcrumb,
} from '@/lib/standard-storage-pages'
import StandardStorage from '@/templates/dark-tech/StandardStorage'

const PAGE = 'overview' as const

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  return pageMetadata({ ...pageCopy(STANDARD_STORAGE_COPY_KEYS[PAGE], locale), path: STANDARD_STORAGE_PATHS[PAGE], locale })
}

export default async function Page() {
  const locale = await getServerLocale()
  const schema = standardStorageBreadcrumb(PAGE, locale)
  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
      <StandardStorage page={PAGE} locale={locale} />
    </>
  )
}
