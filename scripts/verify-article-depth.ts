/**
 * 文章厚度验证：每篇已发布文章的中文正文不得少于 800 字。
 *
 * 依据：AdSense 审核看内容厚度，全站 800 字是最低线；这条只能对着真实数据测，
 * 所以脚本读本地实例的 Payload API，而不是读仓库里的静态文案。
 * 用法：npm run dev 起在 3100 后执行 npx tsx scripts/verify-article-depth.ts
 */
import nextEnv from '@next/env'

nextEnv.loadEnvConfig(process.cwd())

const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
const MIN_ZH_CHARS = 800

async function main() {
  if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
    console.error('✗ 拒绝执行：只允许对着本地测试实例运行，当前 ORIGIN =', ORIGIN)
    process.exit(1)
  }

  const login = await fetch(`${ORIGIN}/api/users/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      email: process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid',
      password: process.env.LOCAL_TEST_PASSWORD || ''
    })
  })
  const token = (await login.json()).token as string | undefined
  if (!token) { console.error('✗ 登录失败：确认本地实例已启动'); process.exit(1) }

  const list = await fetch(`${ORIGIN}/api/posts?limit=100&depth=0`, {headers: {Authorization: `JWT ${token}`}})
  const posts = (await list.json()).docs as Array<{id: number; slug: string; publicationStatus?: string; title: string}>
  const published = posts.filter(p => p.publicationStatus !== 'draft')

  let worst = Infinity
  const failures: string[] = []

  for (const post of published) {
    const row: string[] = []
    for (const locale of ['zh', 'en']) {
      const res = await fetch(`${ORIGIN}/api/posts/${post.id}?locale=${locale}&depth=0`, {
        headers: {Authorization: `JWT ${token}`}
      })
      const json = await res.json()
      /* GET 直接返回文档本身，只有 create/update 才包一层 doc */
      const doc = (json.doc ?? json) as {content?: {root?: {children?: unknown[]}}}
      const text = collectText(doc?.content)
      const zhChars = (text.match(/[㐀-䶿一-鿿]/g) || []).length
      const words = (text.match(/[A-Za-zÀ-ſ]+/g) || []).length
      row.push(`${locale}: 汉字=${zhChars} 词=${words}`)
      if (locale === 'zh') {
        worst = Math.min(worst, zhChars)
        if (zhChars < MIN_ZH_CHARS) failures.push(`${post.slug} 中文正文 ${zhChars} 字`)
      }
    }
    console.log(`  ${post.slug.padEnd(46)} ${row.join('  |  ')}`)
  }

  console.log(`\n已发布文章 ${published.length} 篇，中文正文最少 ${worst === Infinity ? 0 : worst} 字，门槛 ${MIN_ZH_CHARS} 字`)
  if (failures.length) {
    console.error('✗ 未达标：\n  ' + failures.join('\n  '))
    process.exit(1)
  }
  console.log('✓ 全部已发布文章的中文正文均达到 800 字门槛')
}

function collectText(content?: {root?: {children?: unknown[]}}): string {
  const out: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as {type?: string; text?: string; children?: unknown[]}
    if (n.type === 'text' && typeof n.text === 'string') out.push(n.text)
    ;(n.children || []).forEach(walk)
  }
  /* Lexical 的顶层是 {root:{children:[...]}}，root 这个键本身不是节点，必须显式进去 */
  ;(content?.root?.children || []).forEach(walk)
  return out.join('')
}

main().catch(e => { console.error(e); process.exit(1) })
