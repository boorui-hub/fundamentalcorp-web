/**
 * 对外页面正文的「未完成口径」体检：把审核员真能点到的页面抓一遍，只看渲染出来的文字。
 *
 * 与 tests/compliance-copy.test.ts 的分工：那个测试管代码里的死字符串，这个脚本管数据库
 * 渲染出来的内容（系列脚注、平台清单、文章正文都会从这里露出来）。
 * 用法：npm run dev 起在 3100 后执行 npx tsx scripts/verify-no-placeholder.ts
 */
const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
  console.error('拒绝执行：本脚本只允许操作本地测试实例 (127.0.0.1:3100)。当前 ORIGIN =', ORIGIN)
  process.exit(1)
}

/** 站点不该对外宣告的口径：内部待办、占位、演示数据、还没上线。
 *  注意两件不算的事：
 *  1) 不列「暂未公布 / 暂无」——那种带联系入口的显式未知状态是有意设计，
 *     比把没核实的数据铺在页面上安全。
 *  2) 不列裸的「待确认 / TBD」——规格对比表里空参数就该显示未知（catalog.tbd），
 *     那是数据口径而不是工程待办。这里钉的是散文式句子与"示例数据"字样。 */
const MARKERS = [
  '待业务确认', '待补充', '待完善', '待确认清单', '敬请期待',
  '占位', 'Placeholder text', '[Your', '开发版本', '测试站点', '示例站点', '系列示例', '技术内容示例',
  '资料管理员', 'lorem ipsum',
  'coming soon', 'under construction', 'Sắp ra mắt', 'Đang cập nhật',
]

/** 中文是连写文本，短词会被更长的正常用词包住：「请补充」命中"申请补充"，
 *  「待确认」命中规格表里合法的空值单元格。这两类一律先排除再判定。 */
const EXCUSES: Array<[string, string]> = [
  ['待补充', '等待补充资料'],
]

/** 输入提示与 CSS 伪类里的 placeholder 属于正常控件文案，不算未完成口径。 */
const SEED = ['/', '/about', '/privacy', '/cookie-policy', '/inquiry', '/blog', '/products', '/documents']
const SKIP = /^(#|mailto:|tel:|javascript:|\/\/|https?:|\/api|\/admin|\/_next)/
const MAX_PAGES = 120

/** 只留渲染文字：去掉 script/style/注释，再剥掉所有标签（属性值随标签一起消失）。 */
function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
}

const pages = new Set<string>(SEED)
const queue = [...SEED]
/** 先确认服务活着：根页面拿不到就没有任何可抓的东西，别再用空结果报"通过"。 */
try {
  const probe = await fetch(`${ORIGIN}/`, {cache: 'no-store'})
  if (!probe.ok) {
    console.error(`拒绝判定：${ORIGIN}/ 返回 ${probe.status}，本地服务未正常响应。`)
    process.exit(1)
  }
} catch (error) {
  console.error(`拒绝判定：无法连接 ${ORIGIN}。请先 npm run dev 起在 3100。`, error)
  process.exit(1)
}
while (queue.length) {
  const path = queue.shift()!
  let html = ''
  try {
    const res = await fetch(`${ORIGIN}${path}`)
    if (!res.ok) continue
    html = await res.text()
  } catch {
    continue
  }
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1]
    if (SKIP.test(raw) || !raw.startsWith('/')) continue
    const clean = raw.split('?')[0].split('#')[0]
    if (clean && clean !== '/' && !pages.has(clean) && pages.size < MAX_PAGES) {
      pages.add(clean)
      queue.push(clean)
    }
  }
}

const hits: Array<{page: string; marker: string; around: string}> = []
let checked = 0
let failed = 0
/** 把该 marker 允许的上下文短语先抹掉，再判断是否真的出现未完成口径。 */
function scrubbed(text: string, marker: string): string {
  const excuse = EXCUSES.find(([needle]) => needle === marker)
  return excuse ? text.split(excuse[1]).join(' ') : text
}
/** 站点语言由 ic_site_locale cookie 决定，审核员可能切到英文页，所以三语都抓一遍。 */
const LOCALES = ['zh', 'en', 'vi']
for (const locale of LOCALES) {
  for (const path of pages) {
    let text = ''
    try {
      const res = await fetch(`${ORIGIN}${path}`, {headers: {Cookie: `ic_site_locale=${locale}`}, cache: 'no-store'})
      if (!res.ok) {
        failed++
        continue
      }
      text = visibleText(await res.text())
      checked++
    } catch {
      failed++
      continue
    }
    for (const marker of MARKERS) {
      const at = scrubbed(text, marker).indexOf(marker)
      if (at < 0) continue
      hits.push({page: `${path} [${locale}]`, marker, around: text.slice(Math.max(0, at - 48), at + 48).trim()})
    }
  }
}

/** 抓不到页面就等于没检查：服务半路挂掉时静默 continue 会让体检"空判通过"。 */
if (checked === 0 || failed > checked * 0.1) {
  console.error(`抓取未完成：成功 ${checked} 次 / 失败 ${failed} 次（页面 × 语言），本地服务是否跑在 3100？`)
  process.exit(1)
}
console.log(`抓取页面 ${pages.size} 个 × ${LOCALES.length} 种语言（成功 ${checked}，失败 ${failed}），只看渲染后的正文`)
if (hits.length) {
  for (const hit of hits) console.log(`  ✗ ${hit.page}  「${hit.marker}」  …${hit.around}…`)
  console.error(`\n发现 ${hits.length} 处「未完成口径」文案`)
  process.exit(1)
}
console.log('✓ 页面正文没有「待确认 / 占位 / 开发版本」类字样')
