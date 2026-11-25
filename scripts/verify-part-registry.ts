/* 后台「料号档案」的真实运行记录。
   断言四件事：库内每行与代码判定一致、发布边界成立、匿名 REST 只拿到已发布+已核验的行、
   后台列表页能按料号筛出「官方查无此料号」的登记。
   只允许跑在本地：数据库必须 127.0.0.1，页面必须打 127.0.0.1:3100，不要对生产数据库执行。
     npx tsx scripts/verify-part-registry.ts
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
nextEnv.loadEnvConfig(process.cwd())

const BASE = 'http://127.0.0.1:3100'
const uri = process.env.DATABASE_URI || ''
let dbHost = ''
try { dbHost = new URL(uri).hostname } catch { dbHost = '' }
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）。不要对生产数据库执行。`)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const {registryKey, registryVerdict} = await import('../lib/part-registry')
const payload = await getPayload({config})

async function waitReady() {
  for (let i = 0; i < 90; i++) {
    try {
      const res = await fetch(`${BASE}/api/part-records?limit=1`)
      if (res.ok) return
    } catch { /* 服务还没起来 */ }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
  throw new Error('127.0.0.1:3100 上的本地实例未就绪')
}

const note = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? `：${detail}` : ''}`)
  assert.ok(ok, label)
}

let tempUserId: number | undefined
let browser: import('playwright').Browser | undefined
try {
  await waitReady()

  const rows = (await payload.find({collection: 'part-records', limit: 1000, depth: 0, locale: false})).docs
  const products = (await payload.find({collection: 'products', limit: 500, depth: 0, locale: false})).docs
  const expectModelRows = products.filter((p) => String(p.modelNumber ?? '').trim() && p.recordType !== 'overview').length
  const NOT_FOUND_CODES = 7
  note(
    `档案行数 ${rows.length} = ${expectModelRows} 个带料号型号 + ${NOT_FOUND_CODES} 个人工登记的查无此码`,
    rows.length === expectModelRows + NOT_FOUND_CODES
  )

  /* 判定与 lib/foresee-pn.ts 逐行对齐：判定权在代码，后台只是登记。 */
  const mismatched: string[] = []
  for (const row of rows) {
    const product = products.find((p) => p.id === row.product)
    const code = registryVerdict({modelNumber: String(row.modelNumber), category: product?.category ?? null, brand: row.brand})
    if (row.evidence !== code.evidence) mismatched.push(`${row.modelNumber} 判定依据与代码不一致`)
    if (row.brand !== code.brand) mismatched.push(`${row.modelNumber} 品牌与代码不一致`)
    if (row.verdict !== 'not-found' && row.verdict !== code.verdict) mismatched.push(`${row.modelNumber} 判定结论与代码不一致`)
    if (row.normalizedKey !== registryKey(code.brand, String(row.modelNumber))) mismatched.push(`${row.modelNumber} 归一化键不对`)
  }
  note(`${rows.length} 行的品牌 / 判定结论 / 判定依据与代码规则一致（人工结论 only 覆盖 not-found）`, mismatched.length === 0, mismatched.slice(0, 5).join('；'))

  const published = rows.filter((r) => r.publicationStatus === 'published')
  const leaked = published.filter((r) => !r.verified || r.verdict === 'unmapped' || r.verdict === 'not-found' || (r.verdict === 'own-series' && !r.series))
  note(`已发布 ${published.length} 行，其中越界的 ${leaked.length} 行`, leaked.length === 0)
  const internal = rows.filter((r) => r.verdict === 'unmapped' || r.verdict === 'not-found')
  note(`内部判定行（查无依据 / 查无此码）${internal.length} 行全部留在草稿`, internal.every((r) => r.publicationStatus === 'draft'))
  const blankNotes = rows.filter((r) => r.verdict === 'not-found').filter((r) => !String(r.notes ?? '').trim())
  note('「官方查无此料号」的行都写了处置说明', blankNotes.length === 0)

  /* 匿名 REST：公开数据源只放行已发布 + 已核验。 */
  const anon = await (await fetch(`${BASE}/api/part-records?limit=1000`)).json()
  const anonBad = (anon.docs ?? []).filter((d: {verified?: boolean; verdict?: string}) => !d.verified || d.verdict === 'unmapped' || d.verdict === 'not-found')
  note(`匿名读 ${BASE}/api/part-records 返回 ${anon.totalDocs} 行，全部已发布且已核验`, anon.totalDocs === published.length && anonBad.length === 0)
  const anonSeesUnknown = (anon.docs ?? []).some((d: {modelNumber?: string}) => String(d.modelNumber ?? '').startsWith('MEMDNN'))
  note('匿名读不到「官方查无此料号」的登记', !anonSeesUnknown)

  /* 编辑者登录：全量可读，且发布边界由钩子拦下非法请求。 */
  const stamp = crypto.randomUUID()
  const password = crypto.randomUUID() + crypto.randomUUID() + 'Aa1!'
  const user = await payload.create({collection: 'users', data: {email: `registry-${stamp}@example.invalid`, password, role: 'editor', name: '档案验收'}})
  tempUserId = user.id as number
  const login = await fetch(`${BASE}/api/users/login`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email: user.email, password})})
  assert.ok(login.ok, '临时编辑者登录失败')
  const token = String((await login.json()).token)
  const authHeaders = {Authorization: `JWT ${token}`, 'Content-Type': 'application/json'}

  const staffView = await (await fetch(`${BASE}/api/part-records?limit=1000`, {headers: authHeaders})).json()
  note(`编辑者登录读到全量 ${staffView.totalDocs} 行`, staffView.totalDocs === rows.length)

  const unmapped = rows.find((r) => r.verdict === 'unmapped')!
  const forcePublish = await fetch(`${BASE}/api/part-records/${unmapped.id}`, {method: 'PATCH', headers: authHeaders, body: JSON.stringify({publicationStatus: 'published', verified: true})})
  const after = await payload.findByID({collection: 'part-records', id: unmapped.id, locale: false, depth: 0})
  note(`把「${unmapped.modelNumber}」强设为已发布被拒（HTTP ${forcePublish.status}，库内仍为 ${after.publicationStatus}）`, forcePublish.status === 400 && after.publicationStatus === 'draft')

  const missingNotes = await fetch(`${BASE}/api/part-records`, {method: 'POST', headers: authHeaders, body: JSON.stringify({brand: 'FORESEE', modelNumber: `ZZTEST-${stamp.slice(0, 8)}`, verdict: 'not-found', publicationStatus: 'draft'})})
  const leftover = await payload.find({collection: 'part-records', where: {modelNumber: {like: 'ZZTEST%'}}, limit: 5, depth: 0})
  note(`「官方查无此料号」不写处置说明时拒绝入库（HTTP ${missingNotes.status}，残留 ${leftover.totalDocs} 行）`, missingNotes.status === 400 && leftover.totalDocs === 0)

  /* 后台列表页：截图为证，并确认截图里那个查不到的料号在档案里能筛出来。 */
  const {chromium} = await import('playwright')
  browser = await chromium.launch({channel: 'chrome', headless: true})
  const page = await browser.newPage({viewport: {width: 1440, height: 1000}})
  await page.goto(`${BASE}/admin/login?manual=1`)
  await page.locator('input[name=email]').fill(user.email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.waitForURL(`${BASE}/admin`)
  await page.goto(`${BASE}/admin/collections/part-records?where%5BmodelNumber%5D%5Bcontains%5D=MEMDNN016G-W1C78`)
  await page.locator('table').first().waitFor({timeout: 60000})
  const listBody = await page.locator('body').innerText()
  note('后台「料号档案」列表能按料号筛出这条登记', listBody.includes('MEMDNN016G-W1C78'))
  await page.screenshot({path: 'scratch/registry-admin-list.png', fullPage: true})

  /* 列表不带处置说明列，判定结论与说明在文档视图里核对。 */
  const notFoundRow = rows.find((r) => r.verdict === 'not-found' && String(r.modelNumber) === 'MEMDNN016G-W1C78')!
  await page.goto(`${BASE}/admin/collections/part-records/${notFoundRow.id}`)
  await page.locator('#field-notes').waitFor({timeout: 60000})
  const docBody = await page.locator('body').innerText()
  const notesText = await page.locator('#field-notes').inputValue().catch(() => '')
  console.log(`  处置说明实际取到：${notesText.slice(0, 80) || '(空)'}`)
  note('文档视图显示判定结论「官方查无此料号」', docBody.includes('官方查无此料号'))
  note('文档视图带着人工结论的出处（FEMDNN 真实前缀与来源）', notesText.includes('FEMDNN'))
  note('文档视图展示代码给出的判定依据', String(notFoundRow.evidence ?? '').length > 0 && docBody.includes('判定依据'))
  await page.screenshot({path: 'scratch/registry-admin-doc.png', fullPage: true})

  console.log('\n全部断言通过。截图：scratch/registry-admin-list.png、scratch/registry-admin-doc.png')
} finally {
  await browser?.close()
  if (tempUserId) await payload.delete({collection: 'users', id: tempUserId}).catch(() => undefined)
  await payload.destroy()
}
process.exit(0)
