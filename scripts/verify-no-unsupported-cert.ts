/**
 * 对外页面的「资质声明」体检：审核员（和 Google 的人工复查）读的是渲染出来的文字，
 * 所以这里不看代码，只看页面。任何第三方体系认证、车规认证、环保合规声明，
 * 只要站内没有可核对的证书来源，就不该出现在站上（AGENTS.md 第 4 节：不得编造资质与认证）。
 *
 * 用法：npm run dev 起在 3100 后执行 npx tsx scripts/verify-no-unsupported-cert.ts
 * 允许保留的是公开接口标准号（JESD84-B51 / JESD220 / eMMC 5.1 / UFS 3.1 / LPDDR5）：
 * 那属于型号规格，能由规格书核对，不是对运营主体的认证。
 */
const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
  console.error('拒绝执行：本脚本只允许操作本地测试实例 (127.0.0.1:3100)。当前 ORIGIN =', ORIGIN)
  process.exit(1)
}

/** 直接禁止：无条件的质量结论。 */
const BANNED = ['零缺陷', 'Zero-Defect', '100% 全检', '100% Tested', '全检出厂', '权威认证']

/** 标准名本身可以出现在"要核对哪些文件"的语境里；一旦和主张性动词相邻，
 *  就变成对运营主体或型号的认证结论，必须有证书来源。
 *  判定只看标准名前后 10 个字符——「通常需符合 AEC-Q100 认证」这类讲要求的说法，
 *  动词离名字还有一整句，不算本站声明。 */
const STD_NAMES = ['AEC-Q100', 'AEC-Q200', 'IATF 16949', 'ISO 26262', 'ISO 9001', 'ISO 14001', 'ASIL', 'RoHS', 'REACH', 'PPAP']
const CLAIM_NEAR = 20
/** 让步语离标准名可以比主张动词更远：中文「本站不代替原厂作认证结论，只按型号提供已确认的部分：IATF 16949 …」
 *  的免责句在清单开头，离第一个标准名 25 字符。窗口太窄会把已经声明过"不作结论"的写法当成主张。 */
const CLAIM_HEDGE_NEAR = 30
const CLAIM_WORDS = ['认证', '通过', '符合', '遵循', '达到', '获得', '取得', '合格', '达标', 'certified', 'certification', 'qualified', 'compliant', 'adhere', 'đạt chuẩn', 'chứng nhận']
/** 讲"应用/标准本身的要求"而不是讲"本站资质"的说法放行。三语都要覆盖：
 *  审核员看的是英文页，所以英文与越南文的让步词同样要列进来。 */
const HEDGES = [
  '通常', '一般', '需要', '需符合', '要求', '应当', '应确认', '是指', '划分', '不代替', '不代表', '不等于', '以原厂', '以型号',
  'usually', 'typically', 'generally', 'normal', 'require', 'must', 'should', 'defines', 'specifies', 'ask the manufacturer', 'by the manufacturer', 'per ordering code',
  'thông thường', ' thường', 'yêu cầu', 'nhà sản xuất cấp', 'nhà sản xuất cung cấp', 'theo mã đặt hàng',
]

/* 种子必须是真实路由：/faq 并不存在（FAQ 是首页锚点板块），
 * 拿它当种子只会让每一轮体检都白报一个"抓取失败"。 */
const SEED = ['/', '/about', '/products', '/documents', '/blog', '/inquiry', '/applications', '/news', '/search', '/privacy', '/cookie-policy']
const SKIP = /^(#|mailto:|tel:|javascript:|\/\/|https?:|\/api|\/admin|\/_next)/
const MAX_PAGES = 130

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

const hits: Array<{page: string; kind: string; around: string}> = []
/** 审核员看到的是英文站，所以三种语言都要过一遍：站点语言由 ic_site_locale cookie 决定。 */
const LOCALES = ['zh', 'en', 'vi']
/** 抓不到页面就等于没检查：服务半路挂掉时，静默 continue 会让体检"空判通过"。
 *  失败率超过 10% 直接报错退出，不接受一份没真读过的清白证明。 */
let checked = 0
let failed = 0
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
    const lower = text.toLowerCase()
    for (const needle of BANNED) {
      const at = lower.indexOf(needle.toLowerCase())
      if (at < 0) continue
      hits.push({page: `${path} [${locale}]`, kind: needle, around: text.slice(Math.max(0, at - 40), at + 40).trim()})
    }
    for (const std of STD_NAMES) {
      let flagged: string | null = null
      for (const match of text.matchAll(new RegExp(std.replace(/[^A-Za-z0-9 .\\/-]/g, '\\$&'), 'gi'))) {
        const at = match.index ?? 0
        const before = text.slice(Math.max(0, at - CLAIM_NEAR), at).toLowerCase()
        const after = text.slice(at + std.length, at + std.length + CLAIM_NEAR).toLowerCase()
        if (!CLAIM_WORDS.some((w) => before.includes(w) || after.includes(w))) continue
        /** 讲"应用要求"而不是讲"本站资质"的说法放行：
         *  「（车规环境）通常需符合 AEC-Q100 认证」是选型知识，不是自我声明。 */
        const context = text.slice(Math.max(0, at - CLAIM_HEDGE_NEAR), at + std.length + CLAIM_HEDGE_NEAR).toLowerCase()
        if (HEDGES.some((w) => context.includes(w))) continue
        flagged = text.slice(Math.max(0, at - 40), at + 40).trim()
        break
      }
      if (flagged) hits.push({page: `${path} [${locale}]`, kind: `${std} + 认证措辞`, around: flagged})
    }
  }
}

/** 抓不到页面就等于没检查：失败率超一成就不出具清白证明。 */
if (checked === 0 || failed > checked * 0.1) {
  console.error(`抓取未完成：成功 ${checked} 次 / 失败 ${failed} 次（页面 × 语言），本地服务是否跑在 3100？`)
  process.exit(1)
}
console.log(`抓取页面 ${pages.size} 个 × ${LOCALES.length} 种语言（成功 ${checked}，失败 ${failed}），只看渲染后的正文`)
if (hits.length) {
  for (const hit of hits) console.log(`  ✗ ${hit.page}  「${hit.kind}」  …${hit.around}…`)
  console.error(`\n发现 ${hits.length} 处缺少可核对来源的资质声明`)
  process.exit(1)
}
console.log('✓ 页面上的标准号均可由型号规格核对，没有未经证实的体系认证声明')
