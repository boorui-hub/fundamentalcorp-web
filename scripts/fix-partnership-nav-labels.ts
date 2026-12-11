/**
 * 按 URL 校正主导航标签（幂等）。用于本地化字段在插入行后出现错位的情况。
 * 用法：npx tsx scripts/fix-partnership-nav-labels.ts [--apply]
 */
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const LABELS: Record<'zh' | 'en', Record<string, string>> = {
  zh: {
    '/products': '产品中心',
    '/applications': '行业解决方案',
    '/partnership': '合作模式',
    '/#technology': '技术支持',
    '/about': '关于我们',
  },
  en: {
    '/products': 'Products',
    '/applications': 'Solutions',
    '/partnership': 'Partnership',
    '/#technology': 'Tech Support',
    '/about': 'About Us',
  },
}

for (const locale of ['zh', 'en'] as const) {
  const doc = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale })) as any
  const nav: any[] = doc.navigation || []
  const next = nav.map((item) => ({ ...item, label: LABELS[locale][item?.url] ?? item.label }))
  const dirty = JSON.stringify(next) !== JSON.stringify(nav)
  console.log(locale, dirty ? 'fix' : 'ok', next.map((n) => `${n.label}:${n.url}`).join(' | '))
  if (apply && dirty) {
    await p.updateGlobal({ slug: 'site-builder', draft: false, locale, data: { ...doc, navigation: next, _status: 'published' } })
  }
}
if (!apply) console.log('DRY RUN — 加 --apply 才会写入')
process.exit(0)
