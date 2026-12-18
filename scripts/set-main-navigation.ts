/**
 * 将主导航更新为六组国际化 B2B 信息架构（幂等：已是目标值则跳过）。
 * 桌面 Mega Menu 的子菜单由模板 nav-config 提供；这里只维护一级导航标签与链接。
 * 用法：npx tsx scripts/set-main-navigation.ts [--apply]
 */
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')

const TARGET: Record<'zh' | 'en', Array<{ label: string; url: string }>> = {
  zh: [
    { label: '产品中心', url: '/products' },
    { label: '行业应用', url: '/applications' },
    { label: '国产替代', url: '/alternatives' },
    { label: '工程与技术支持', url: '/products/selection' },
    { label: '技术资源', url: '/documents' },
    { label: '企业与合作', url: '/about' },
  ],
  en: [
    { label: 'Products', url: '/products' },
    { label: 'Solutions', url: '/applications' },
    { label: 'Cross Reference', url: '/alternatives' },
    { label: 'Engineering', url: '/products/selection' },
    { label: 'Resources', url: '/documents' },
    { label: 'Company', url: '/about' },
  ],
}

for (const locale of ['zh', 'en'] as const) {
  const doc = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale })) as any
  const nav: any[] = doc.navigation || []
  const normalize = (items: any[]) =>
    items.map((item) => ({
      label: item?.label || '',
      url: item?.url || '',
      children: Array.isArray(item?.children)
        ? item.children.map((child: any) => ({ label: child?.label || '', url: child?.url || '' }))
        : [],
    }))
  const current = JSON.stringify(normalize(nav))
  const existingByUrl = new Map(
    nav
      .filter((item) => typeof item?.url === 'string' && item.url)
      .map((item) => [item.url as string, item]),
  )
  const next = TARGET[locale].map((item) => {
    const existing = existingByUrl.get(item.url)
    return {
      ...(existing?.id ? { id: existing.id } : {}),
      ...item,
      children: [],
    }
  })
  const dirty = JSON.stringify(normalize(next)) !== current
  console.log(
    locale,
    dirty ? 'update to six-menu IA' : 'unchanged',
    next.map((n) => `${n.label}:${n.url}`).join(' | '),
  )
  if (!apply || !dirty) continue
  await p.updateGlobal({
    slug: 'site-builder',
    draft: false,
    locale,
    data: { ...doc, navigation: next, _status: 'published' },
  })
}

if (!apply) console.log('DRY RUN — 加 --apply 才会写入')
process.exit(0)
