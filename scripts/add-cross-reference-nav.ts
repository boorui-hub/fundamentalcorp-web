/**
 * 在主导航里加入「替代料查询 / Cross-Reference」入口（幂等：已存在则跳过）。
 * 用法：npx tsx scripts/add-cross-reference-nav.ts [--apply]
 */
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const LABEL: Record<'zh' | 'en', { label: string; after: string }> = {
  zh: { label: '替代料查询', after: '/products' },
  en: { label: 'Cross-Reference', after: '/products' },
}

for (const locale of ['zh', 'en'] as const) {
  const doc = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale })) as any
  const nav: any[] = doc.navigation || []
  const exists = nav.some((item) => item?.url === '/alternatives')
  const index = Math.max(0, nav.findIndex((item) => item?.url === LABEL[locale].after) + 1)
  const next = exists
    ? nav.map((item) => (item?.url === '/alternatives' ? { ...item, label: item.label || LABEL[locale].label } : item))
    : [...nav.slice(0, index), { label: LABEL[locale].label, url: '/alternatives' }, ...nav.slice(index)]
  const dirty = JSON.stringify(next) !== JSON.stringify(nav)
  console.log(locale, dirty ? (exists ? 'fill label' : `append at ${index}`) : 'unchanged', next.map((n) => `${n.label}:${n.url}`).join(' | '))
  if (!apply || !dirty) continue
  await p.updateGlobal({ slug: 'site-builder', draft: false, locale, data: { ...doc, navigation: next, _status: 'published' } })
}

if (!apply) console.log('DRY RUN — 加 --apply 才会写入')
process.exit(0)
