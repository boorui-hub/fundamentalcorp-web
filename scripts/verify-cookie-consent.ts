/* Cookie 同意横幅与 Google 投放信号的真实运行记录。
   断言四件事：后台两个投放 ID 留空时既不弹横幅也不出现任何第三方地址；填了 ID 才弹横幅；
   没同意（含直接点 ×）时一个 googletagmanager 请求都发不出去；同意之后 gtm.js / gtag.js 才出现。
   脚本会临时改写站点设置里的两个 ID，结束前一定恢复原值，并核对其它设置没被动过。
   只允许跑在本地：数据库必须 127.0.0.1，页面必须打本地实例，不要对生产数据库执行。
     npx tsx scripts/verify-cookie-consent.ts
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
nextEnv.loadEnvConfig(process.cwd())

const BASE = process.env.VERIFY_BASE || 'http://127.0.0.1:3100'
assert.ok(/127\.0\.0\.1|localhost/.test(BASE), `只允许打本地实例（当前 ${BASE}），不要对生产执行。`)
const uri = process.env.DATABASE_URI || ''
let dbHost = ''
try { dbHost = new URL(uri).hostname } catch { dbHost = '' }
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）。不要对生产数据库执行。`)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const {ALLOW_ALL, CONSENT_COOKIE, DENY_ALL, consentCookie, serializeConsent} = await import('../lib/consent')
type ConsentPurposes = typeof ALLOW_ALL
const {consentCopy, cookiePolicySections} = await import('../lib/consent-copy')
const payload = await getPayload({config})

const GTM_TEST = 'GTM-TEST1234'
const GA4_TEST = 'G-TEST987654'
const note = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? `：${detail}` : ''}`)
  assert.ok(ok, label)
}

async function waitReady() {
  for (let i = 0; i < 90; i++) {
    try {
      if ((await fetch(`${BASE}/`)).ok) return
    } catch { /* 服务还没起来 */ }
    await new Promise(resolve => setTimeout(resolve, 2000))
  }
  throw new Error(`${BASE} 上的本地实例未就绪`)
}

type SettingsRow = {id?: number; gtmId?: string | null; ga4Id?: string | null; brandName?: string | null; tagline?: string | null}
const readSettings = () => payload.findGlobal({slug: 'site-settings'}) as Promise<SettingsRow>
/* 直接写这两列，不走 updateGlobal：站点设置里 socialImage / heroPoster 目前挂着同一张 3:2 的
   circuit.jpg，比例校验会挡住「任何」一次保存（与本功能无关，已单独上报）。
   这两个字段没有业务逻辑，写列与后台保存落到同一张 site_settings 表。 */
const pool = (payload.db as unknown as {pool: {query: (sql: string, params?: unknown[]) => Promise<unknown>}}).pool
async function setIds(gtmId: string | null, ga4Id: string | null) {
  await pool.query('UPDATE site_settings SET gtm_id = $1, ga4_id = $2', [gtmId, ga4Id])
}

/* 用请求头带 cookie，检查服务端渲染出来的 HTML：这是「没同意就没有第三方字节」最直接的证据。 */
async function html(cookieValue?: string) {
  const res = await fetch(`${BASE}/`, cookieValue ? {headers: {Cookie: cookieValue}} : undefined)
  assert.equal(res.status, 200, '首页应返回 200')
  return res.text()
}
const consentHeader = (granted: ConsentPurposes) =>
  consentCookie(serializeConsent(granted, new Date().toISOString())).split(';')[0]

let browser: import('playwright').Browser | undefined
const original: {gtmId: string | null; ga4Id: string | null} = {gtmId: null, ga4Id: null}
let guard: {brandName?: string | null; tagline?: string | null} = {}

try {
  await waitReady()
  const settings = await readSettings()
  original.gtmId = settings.gtmId ?? null
  original.ga4Id = settings.ga4Id ?? null
  guard = {brandName: settings.brandName, tagline: settings.tagline}
  console.log(`  站点设置原值：gtmId=${original.gtmId || '(空)'} ga4Id=${original.ga4Id || '(空)'}`)

  /* ① 两个 ID 都留空：没有需要同意的事，横幅和第三方地址都不该出现。 */
  await setIds(original.gtmId, original.ga4Id)
  const offClean = await html()
  const offGranted = await html(consentHeader(ALLOW_ALL))
  note('后台 ID 留空时首页不弹 Cookie 横幅', !offClean.includes('data-ic-consent'))
  note('后台 ID 留空时首页没有任何 gtag 代码', !/window\.gtag|googletagmanager/.test(offClean))
  note('即使浏览器里存着同意记录，没配 ID 也不加载第三方', !/googletagmanager/.test(offGranted))

  /* ② 填上 ID（故意用带空格的小写值）：横幅出现，表态之前第三方地址一个都不出现。 */
  await setIds(` ${GTM_TEST.toLowerCase()} `, GA4_TEST)
  const asked = await html()
  note('填了投放 ID 才出现 Cookie 横幅', asked.includes('data-ic-consent'))
  note('首屏先把四项同意默认写成 denied', asked.includes("'consent','default'") && asked.includes('"ad_user_data":"denied"'))
  note('还没同意时 HTML 里连第三方地址都没有', !/googletagmanager/.test(asked))

  const denied = await html(consentHeader(DENY_ALL))
  note('已经全部拒绝的访客不再被打扰', !denied.includes('data-ic-consent'))
  note('全部拒绝＝HTML 里没有任何第三方地址', !/googletagmanager/.test(denied))

  const granted = await html(consentHeader(ALLOW_ALL))
  const defaultAt = granted.indexOf("'consent','default'")
  const updateAt = granted.indexOf("'consent','update'")
  const tagAt = granted.indexOf('googletagmanager')
  note('同意后 gtm.js 与 gtag.js 的地址才出现，且小写 ID 已归一成大写',
    granted.includes(`gtm.js?id=${GTM_TEST}`) && granted.includes(`gtag/js?id=${GA4_TEST}`))
  note('第三方地址只写在我们自己的内联脚本里，HTML 没有能被直接加载的外链标签',
    !/<script[^>]+src="https:\/\/www\.googletagmanager/.test(granted))
  note('默认拒绝 → 同意信号 → 注入脚本，三步在同一段脚本里按顺序执行',
    defaultAt >= 0 && defaultAt < updateAt && updateAt < tagAt,
    `default@${defaultAt} update@${updateAt} 地址@${tagAt}`)
  note('同意后带着 GA4 config 调用', granted.includes(`'config',"${GA4_TEST}"`))

  /* ③ /cookie-policy 三语可读，且只写站内真实发生的事。 */
  for (const locale of ['zh', 'en', 'vi'] as const) {
    const res = await fetch(`${BASE}/cookie-policy`, {headers: {Cookie: `ic_site_locale=${locale}`}})
    const body = await res.text()
    const missing = cookiePolicySections(locale).filter(section => !body.includes(section.title))
    note(`/cookie-policy 在 ${locale} 返回 200 且六段齐全`,
      res.status === 200 && missing.length === 0 && body.includes(consentCopy(locale).policy_title),
      missing.map(m => m.title).join('、'))
  }
  const policyZh = await (await fetch(`${BASE}/cookie-policy`, {headers: {Cookie: 'ic_site_locale=zh'}})).text()
  note('政策页如实写出 ic_site_locale / ic_consent 两条第一方记录', policyZh.includes('ic_site_locale') && policyZh.includes('ic_consent'))
  note('政策页没编造运营主体，留白写成「待企业确认」', policyZh.includes('待企业确认'))

  /* ④ 浏览器里真点一次：只开分析时广告信号保持 denied；点 × 时不发任何第三方请求。 */
  const {chromium} = await import('playwright')
  browser = await chromium.launch({channel: 'chrome', headless: true})
  const isGoogle = (url: URL) => url.hostname.includes('googletagmanager')
  const zh = consentCopy('zh')

  const context = await browser.newContext({viewport: {width: 1440, height: 950}})
  const hits: string[] = []
  await context.route(isGoogle, async route => {
    hits.push(route.request().url())
    await route.fulfill({status: 200, contentType: 'application/javascript', body: '/* 本地测试拦截，不真的连 Google */'})
  })
  const site = await context.newPage()
  await site.goto(`${BASE}/`, {waitUntil: 'domcontentloaded'})
  await site.locator('[data-ic-consent]').waitFor({timeout: 20000})
  note('浏览器首屏看到横幅', await site.locator('[data-ic-consent]').isVisible())
  note('横幅出现时还没有任何 Google 请求', hits.length === 0, hits.join(' '))
  await site.screenshot({path: 'scratch/consent-banner.png'})

  await site.getByRole('button', {name: zh.configure, exact: true}).click()
  const boxes = site.locator('[data-ic-consent] input[type=checkbox]')
  note('设置面板里有四个开关', (await boxes.count()) === 4)
  await boxes.nth(0).check()
  await site.getByRole('button', {name: zh.save, exact: true}).click()
  await site.waitForTimeout(1500)
  const savedCookie = await site.evaluate(name => document.cookie.split('; ').find(c => c.startsWith(`${name}=`)) ?? '', CONSENT_COOKIE)
  note('保存偏好后浏览器记下「只开分析」',
    decodeURIComponent(String(savedCookie)).includes('"a":1') && decodeURIComponent(String(savedCookie)).includes('"ad":0'),
    String(savedCookie))
  note('只开分析也会加载容器（分析用途已经 granted）', hits.some(url => url.includes(`gtm.js?id=${GTM_TEST}`)), hits.join(' '))
  /* dataLayer 的每一行就是 gtag() 的 arguments：[0] 命令、[1] 模式、[2] 信号对象。 */
  const consentRows = await site.evaluate(() => {
    const layer = ((window as unknown as {dataLayer?: unknown[]}).dataLayer ?? []) as unknown as [string, string, Record<string, string>][]
    return layer.filter(row => row?.[0] === 'consent').map(row => ({mode: row[1], state: JSON.stringify(row[2] ?? {})}))
  })
  const firstRow = consentRows[0]
  const lastRow = consentRows[consentRows.length - 1]
  note('浏览器里第一条 consent 信号是四项全 denied 的 default',
    firstRow?.mode === 'default' && firstRow.state.includes('"ad_storage":"denied"') && firstRow.state.includes('"analytics_storage":"denied"'),
    JSON.stringify(firstRow))
  note('保存偏好后的 update 信号：分析 granted、广告三项仍 denied',
    lastRow?.mode === 'update' && /"analytics_storage":"granted"/.test(lastRow.state) && /"ad_storage":"denied"/.test(lastRow.state),
    JSON.stringify(lastRow))

  const quietContext = await browser.newContext({viewport: {width: 1200, height: 800}})
  const quietHits: string[] = []
  await quietContext.route(isGoogle, async route => {
    quietHits.push(route.request().url())
    await route.fulfill({status: 200, contentType: 'application/javascript', body: ''})
  })
  const quiet = await quietContext.newPage()
  await quiet.goto(`${BASE}/`, {waitUntil: 'domcontentloaded'})
  await quiet.locator('[data-ic-consent]').waitFor({timeout: 20000})
  await quiet.getByRole('button', {name: zh.close}).first().click()
  await quiet.waitForTimeout(800)
  const quietCookie = decodeURIComponent(String(await quiet.evaluate(name => document.cookie.split('; ').find(c => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? '', CONSENT_COOKIE)))
  note('点 × 记为四项全部拒绝', quietCookie.includes('"a":0') && quietCookie.includes('"au":0'), quietCookie)
  note('点 × 之后不发任何 Google 请求', quietHits.length === 0, quietHits.join(' '))
  await quiet.reload({waitUntil: 'domcontentloaded'})
  note('刷新后不再打扰已经表过态的访客', (await quiet.locator('[data-ic-consent]').count()) === 0)

  await quiet.evaluate(() => window.dispatchEvent(new CustomEvent('ic:consent-open')))
  await quiet.locator('[data-ic-consent]').waitFor({timeout: 8000})
  note('页脚「Cookie 设置」能重新打开横幅', await quiet.locator('[data-ic-consent]').isVisible())
  await quiet.screenshot({path: 'scratch/consent-reopened.png'})
  await quietContext.close()
  await context.close()

  /* ⑤ 后台站点设置：两个 ID 字段就在「地址」下面，乱填会被字段校验挡住。 */
  const email = process.env.LOCAL_TEST_EMAIL
  const password = process.env.LOCAL_TEST_PASSWORD
  assert.ok(email && password, '后台检查需要 .env.local 里的 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')
  const adminContext = await browser.newContext({viewport: {width: 1440, height: 1000}})
  const admin = await adminContext.newPage()
  await admin.goto(`${BASE}/admin/login?manual=1`, {waitUntil: 'domcontentloaded'})
  await admin.locator('input[name=email]').fill(email)
  await admin.locator('input[name=password]').fill(password)
  await admin.locator('button[type=submit]').click()
  await admin.waitForURL(`**/admin`, {timeout: 30000})
  await admin.goto(`${BASE}/admin/globals/site-settings`, {waitUntil: 'domcontentloaded'})
  await admin.locator('#field-gtmId').waitFor({timeout: 40000})
  const settingsBody = await admin.locator('body').innerText()
  note('后台站点设置里有「GTM 容器 ID」「GA4 度量 ID」两个输入框',
    settingsBody.includes('GTM 容器 ID') && settingsBody.includes('GA4 度量 ID') && (await admin.locator('#field-ga4Id').count()) === 1)
  note('字段说明写清「留空即不加载」', settingsBody.includes('留空即不加载'))

  const beforeBad = await readSettings()
  await admin.locator('#field-gtmId').fill('GTM-";alert(1)//')
  await admin.locator('button:has-text("保存")').first().click()
  const gtmField = admin.locator('#field-gtmId').locator('xpath=ancestor::div[contains(@class,"field-type")][1]')
  await gtmField.getByText('格式不对').first().waitFor({timeout: 30000})
  const afterBad = await readSettings()
  note('填进脚本注入样子的 ID 被字段校验挡下，库里没写进去',
    (await gtmField.innerText()).includes('格式不对') && afterBad.gtmId === beforeBad.gtmId,
    `库里仍是 ${afterBad.gtmId}`)
  await admin.screenshot({path: 'scratch/consent-admin-settings.png', fullPage: true})
  await adminContext.close()

  const after = await readSettings()
  note('只改了两个 ID，品牌名与标语没被动过', after.brandName === guard.brandName && after.tagline === guard.tagline)
  console.log('\n全部断言通过。截图：scratch/consent-banner.png、scratch/consent-reopened.png、scratch/consent-admin-settings.png')
} finally {
  await browser?.close()
  await setIds(original.gtmId, original.ga4Id).catch(() => undefined)
  const restored = await readSettings().catch(() => null)
  console.log(`\n站点设置已恢复：gtmId=${restored?.gtmId || '(空)'} ga4Id=${restored?.ga4Id || '(空)'}`)
  await payload.destroy()
}
process.exit(0)
