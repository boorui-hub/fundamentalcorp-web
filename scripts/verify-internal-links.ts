/* 抓取关键页里的站内链接，逐个访问确认不是 404。
   AdSense / 搜索质量审核会真的点这些链接，死链是硬伤。只打本地 3100。 */
const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
  console.error('拒绝执行：只允许操作本地测试实例')
  process.exit(1)
}
const PAGES = ['/', '/about', '/privacy', '/cookie-policy', '/inquiry', '/blog', '/products']
const SKIP = /^(#|mailto:|tel:|javascript:|\/\/|https?:)/

const links = new Set<string>()
for (const page of PAGES) {
  const html = await (await fetch(`${ORIGIN}${page}`)).text()
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1]
    if (SKIP.test(raw) || !raw.startsWith('/')) continue
    const clean = raw.split('?')[0].split('#')[0]
    if (clean && clean !== '/api') links.add(clean)
  }
}

const bad: Array<[string, number]> = []
const byCode = new Map<number, number>()
for (const path of [...links].sort()) {
  const res = await fetch(`${ORIGIN}${path}`, {redirect: 'follow'})
  byCode.set(res.status, (byCode.get(res.status) || 0) + 1)
  if (res.status >= 400) bad.push([path, res.status])
}

console.log(`检查站内链接 ${links.size} 条，状态分布 ${[...byCode].map(([c, n]) => `${c}×${n}`).join(' ')}`)
if (bad.length) {
  for (const [path, code] of bad) console.log(`  ✗ ${code}  ${path}`)
  console.error(`\n发现 ${bad.length} 条死链`)
  process.exit(1)
}
console.log('✓ 无死链')
