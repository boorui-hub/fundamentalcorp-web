/* 后台两界面改版的真实运行记录：芯片产品数据中心 + 页面设计与导航。
   断言六件事：
     1) 产品列表的状态药丸、行操作图标、卡片表格按设计稿呈现；
     2) 批量发布/下架真的写库、失败行原样回显、服务端发布校验没有被批量绕过、跑完恢复原状；
     3) 页面设计与导航的分段页签、卡片行、拖拽手柄生效；
     4) 侧栏底部用户卡；
     5) 后台页面在 1920 宽下铺满右侧可用宽度，不再居中成一条（列表 / 详情 / 页面设计 / 仪表盘）；
     6) 反向：文章列表与站点设置没被这次改版波及。
   只允许跑在本地：数据库必须 127.0.0.1，页面必须打 127.0.0.1:3100，不要对生产数据库执行。
     npx tsx scripts/verify-admin-datacenter-style.ts
 */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
nextEnv.loadEnvConfig(process.cwd())

const BASE = 'http://127.0.0.1:3100'
assert.ok(BASE.startsWith('http://127.0.0.1'), '验证脚本只允许访问本地实例')
const uri = process.env.DATABASE_URI || ''
let dbHost = ''
try { dbHost = new URL(uri).hostname } catch { dbHost = '' }
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）。不要对生产数据库执行。`)

const {getPayload} = await import('payload')
const {default: config} = await import('../payload.config')
const payload = await getPayload({config})

const email = process.env.LOCAL_TEST_EMAIL
const password = process.env.LOCAL_TEST_PASSWORD
assert.ok(email && password, '后台检查需要 .env.local 里的 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')

const note = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? `：${detail}` : ''}`)
  assert.ok(ok, label)
}

const GREEN = 'rgb(21, 122, 77)'
const WHITE = 'rgb(255, 255, 255)'

async function waitReady() {
  for (let i = 0; i < 90; i++) {
    try {
      await fetch(`${BASE}/api/products?limit=1`)
      return
    } catch { /* 服务还没起来 */ }
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
  throw new Error('127.0.0.1:3100 上的本地实例未就绪')
}

async function statusOf(id: number) {
  const doc = await payload.findByID({collection: 'products', id, depth: 0, locale: false})
  return {status: String(doc.publicationStatus), updatedAt: String(doc.updatedAt)}
}

async function searchRow(page: import('playwright').Page, text: string) {
  await page.locator('.collection-list--products .search-filter input').fill(text)
  const row = page.locator(`.collection-list--products table tbody tr:has-text("${text}")`).first()
  try {
    await row.waitFor({timeout: 40000})
  } catch (error) {
    const visible = (await page.locator('.collection-list--products td.cell-name').allInnerTexts()).slice(0, 10)
    throw new Error(`搜索「${text}」没有命中任何行。当前页可见的名称：${visible.join(' / ')}`)
  }
  await page.waitForTimeout(600)
}

async function pickRow(page: import('playwright').Page, text: string) {
  await searchRow(page, text)
  await page.locator(`.collection-list--products tr:has-text("${text}") .cell-_select input[type=checkbox]`).click()
  await page.waitForTimeout(700)
}

/* 勾选状态会跨搜索保留，每一步用完必须取消，否则「已选 N 项」的断言会串味。 */
async function uncheckRow(page: import('playwright').Page, text: string) {
  const box = page.locator(`.collection-list--products tr:has-text("${text}") .cell-_select input[type=checkbox]`)
  if (await box.isChecked().catch(() => false)) {
    await box.click()
    await page.waitForTimeout(600)
  }
}

async function clickBulk(page: import('playwright').Page, label: string) {
  let confirmText = ''
  page.once('dialog', async (dialog) => {confirmText = dialog.message(); await dialog.accept()})
  await page.locator(`.ic-bulkbar__btn:has-text("${label}")`).click()
  await page.locator('.ic-bulkbar__result').waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  return confirmText
}

const panelText = (page: import('playwright').Page) =>
  page.locator('.ic-bulkbar__result').innerText().then((text) => text.replace(/\s+/g, ' ').trim())

let tempId: number | undefined
let browser: import('playwright').Browser | undefined
try {
  await waitReady()

  const {chromium} = await import('playwright')
  browser = await chromium.launch({channel: 'chrome', headless: true})
  const context = await browser.newContext({viewport: {width: 1440, height: 1000}})
  const page = await context.newPage()
  await page.goto(`${BASE}/admin/login?manual=1`, {waitUntil: 'domcontentloaded'})
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.waitForURL(`${BASE}/admin`, {timeout: 40000})

  /* 后台「界面语言」和「内容语言」是两回事：列表标题按 localization.defaultLocale 渲染，
     拿界面语言去搜中文标题会一行都搜不到，所以取名字统一用内容默认语言。 */
  const contentLocale = (config.localization && typeof config.localization === 'object'
    ? config.localization.defaultLocale
    : 'en') as 'zh' | 'en' | 'vi'
  const findOptions = {collection: 'products' as const, limit: 1, depth: 0, locale: contentLocale, sort: 'updatedAt'}
  /* 已发布行要挑「参数齐全的正式型号」，否则恢复原状那一步会被服务端发布校验挡下；
     name exists 是防住只翻译了中文的行——那一行在英文列表里是空标题，搜不到。 */
  const publishedDoc = (await payload.find({
    ...findOptions,
    where: {and: [
      {publicationStatus: {equals: 'published'}},
      {recordType: {not_equals: 'overview'}},
      {isSample: {equals: false}},
      {specificationsConfirmed: {equals: true}},
      {name: {exists: true}},
    ]},
  })).docs[0]
  const draftDoc = (await payload.find({...findOptions, where: {and: [{publicationStatus: {equals: 'draft'}}, {recordType: {not_equals: 'overview'}}, {name: {exists: true}}]}})).docs[0]
  assert.ok(publishedDoc?.name, '库里需要一个已发布型号来验证药丸与批量往返')
  assert.ok(draftDoc?.name, '库里需要一个草稿型号来验证空操作提示')

  /* 临时行：isSample=false 且缺参数，专门用来证明批量发布仍会被服务端挡下；跑完删除。 */
  const tempSlug = `verify-bulk-guard-${Date.now()}`
  const tempName = `批量发布校验临时行 ${tempSlug}`
  const temp = await payload.create({
    collection: 'products',
    locale: contentLocale,
    overrideAccess: true,
    data: {
      name: tempName, slug: tempSlug, category: 'eMMC',
      modelNumber: `VERIFY-${tempSlug}`, isSample: false, specificationsConfirmed: false,
      publicationStatus: 'draft',
    },
  })
  tempId = temp.id

  /* ===== ① 产品列表：药丸 / 行操作 / 卡片表格 ===== */
  /* 必须显式带上 ?locale=：不带时列表按后台界面语言解析内容语言，库里这些料号行只有英文标题，
     整列会渲染成「<没有 名称>」，搜索也就永远命不中。 */
  await page.goto(`${BASE}/admin/collections/products?locale=${contentLocale}`, {waitUntil: 'domcontentloaded'})
  await page.locator('.collection-list--products table tbody tr').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  await page.locator('button.nav-toggler').first().click()
  await page.waitForTimeout(900)
  await page.screenshot({path: 'scratch/admin-style-products.png'})

  const pillCount = await page.locator('.collection-list--products .ic-pill').count()
  note('产品列表每行渲染出状态药丸', pillCount > 0, `${pillCount} 个药丸（列表内容语言 ${contentLocale}）`)
  const rowTitles = await page.locator('.collection-list--products td.cell-name').allInnerTexts()
  note('标题列取到真实名称而不是占位符',
    rowTitles.length > 0 && rowTitles.every((t) => t.trim() && !t.includes('没有')),
    rowTitles.slice(0, 3).join(' / '))
  const bluePill = page.locator('.collection-list--products .ic-pill--blue').first()
  note('示例数据行带第三枚蓝色药丸', (await bluePill.count()) > 0, (await bluePill.innerText().catch(() => '')).trim())

  await searchRow(page, publishedDoc.name)
  const green = page.locator(`.collection-list--products tr:has-text("${publishedDoc.name}") .ic-pill--green`)
  note('已发布行显示「已发布」绿色药丸', (await green.count()) === 1, (await green.innerText()).trim())
  const greenStyle = await green.evaluate((el) => {
    const s = getComputedStyle(el)
    return {bg: s.backgroundColor, color: s.color, radius: s.borderRadius}
  })
  note('绿色药丸的底色/文字/圆角符合设计稿',
    greenStyle.bg === 'rgb(230, 246, 236)' && greenStyle.color === GREEN && greenStyle.radius === '999px',
    `${greenStyle.bg} / ${greenStyle.color} / ${greenStyle.radius}`)

  await searchRow(page, draftDoc.name)
  const grey = page.locator(`.collection-list--products tr:has-text("${draftDoc.name}") .ic-pill--grey`)
  note('草稿行显示「草稿」灰色药丸', (await grey.count()) === 1, (await grey.innerText()).trim())

  const rowButtons = page.locator(`.collection-list--products tr:has-text("${draftDoc.name}") .ic-row-actions__btn`)
  const rowButtonStyle = await rowButtons.first().evaluate((el) => {
    const s = getComputedStyle(el)
    return {border: s.borderTopWidth, radius: s.borderTopLeftRadius}
  })
  note('行操作是三个描边方形图标按钮',
    (await rowButtons.count()) === 3 && rowButtonStyle.border === '1px' && rowButtonStyle.radius === '8px',
    `${await rowButtons.count()} 个 / ${rowButtonStyle.border} ${rowButtonStyle.radius}`)

  const frameStyle = await page.locator('.collection-list--products .collection-list__tables').evaluate((el) => {
    const search = getComputedStyle(document.querySelector('.collection-list--products .search-bar') as Element)
    const card = getComputedStyle(el)
    return {searchRadius: search.borderTopLeftRadius, cardRadius: card.borderTopLeftRadius, cardBg: card.backgroundColor}
  })
  note('搜索条收成胶囊、表格是白色圆角卡片',
    frameStyle.searchRadius === '999px' && frameStyle.cardRadius === '14px' && frameStyle.cardBg === WHITE,
    `${frameStyle.searchRadius} / ${frameStyle.cardRadius} / ${frameStyle.cardBg}`)

  const dateCell = page.locator(`.collection-list--products tr:has-text("${draftDoc.name}") .cell-updatedAt`)
  const dateText = (await dateCell.innerText()).replace(/\s+/g, ' ').trim()
  const dateClipped = await dateCell.evaluate((el) => el.scrollWidth > el.clientWidth + 1)
  note('更新时间列没有被裁字', dateText.length > 0 && !dateClipped, dateText)

  /* ===== ② 批量发布 / 下架：真的写库，且服务端校验没被绕过 ===== */
  await pickRow(page, publishedDoc.name)
  const barText = (await page.locator('.ic-bulkbar').innerText()).replace(/\s+/g, ' ').trim()
  note('勾选后出现深绿批量条，含批量发布/下架',
    barText.includes('已选 1 项') && barText.includes('批量发布') && barText.includes('批量下架'), barText)
  await page.screenshot({path: 'scratch/admin-style-bulkbar.png'})

  const confirmText = await clickBulk(page, '批量下架')
  note('批量下架有二次确认，且回显成功条数',
    confirmText.includes('从官网下架') && (await panelText(page)).includes('成功 1 项'),
    `${confirmText} → ${await panelText(page)}`)
  note('批量下架真的写进库：该行状态变为 draft', (await statusOf(publishedDoc.id)).status === 'draft')
  const greyAfter = await page.locator(`.collection-list--products tr:has-text("${publishedDoc.name}") .ic-pill--grey`).count()
  note('列表刷新后药丸同步变成「草稿」', greyAfter === 1)

  await page.locator('.ic-bulkbar__result-close').click()
  await clickBulk(page, '批量发布')
  const republished = await statusOf(publishedDoc.id)
  note('再点批量发布可恢复原状', republished.status === 'published', await panelText(page))
  await page.screenshot({path: 'scratch/admin-style-bulk-result.png'})
  await page.locator('.ic-bulkbar__result-close').click()
  await uncheckRow(page, publishedDoc.name)

  /* 空操作：草稿行点批量下架，一行都不该写。 */
  const draftBefore = await statusOf(draftDoc.id)
  await pickRow(page, draftDoc.name)
  await page.locator('.ic-bulkbar__btn:has-text("批量下架")').click()
  await page.locator('.ic-bulkbar__result').waitFor({timeout: 40000})
  const noop = await panelText(page)
  const draftAfter = await statusOf(draftDoc.id)
  note('已经是目标状态的行不会被重写，只给提示',
    noop.includes('已经是草稿状态') && draftAfter.updatedAt === draftBefore.updatedAt, noop)

  /* 服务端发布校验：临时行缺参数，批量发布必须被挡下。 */
  await page.locator('.ic-bulkbar__result-close').click()
  await uncheckRow(page, draftDoc.name)
  await pickRow(page, tempName)
  await clickBulk(page, '批量发布')
  const guardPanel = await panelText(page)
  const guardTone = await page.locator('.ic-bulkbar__result').evaluate((el) => el.className)
  const tempStatus = await statusOf(temp.id)
  note('参数没补齐的行，批量发布仍被服务端校验挡下并原样回显',
    guardPanel.includes('正式型号发布前必须') && guardTone.includes('warn') && tempStatus.status === 'draft',
    guardPanel.slice(0, 120))
  await page.screenshot({path: 'scratch/admin-style-bulk-guard.png'})

  /* ===== ③ 页面设计与导航 ===== */
  await page.goto(`${BASE}/admin/globals/site-builder`, {waitUntil: 'domcontentloaded'})
  await page.locator('.global-edit--site-builder .tabs-field__tab-button').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  const tabCount = await page.locator('.global-edit--site-builder .tabs-field__tab-button').count()
  const activeTabStyle = await page.locator('.global-edit--site-builder .tabs-field__tab-button--active').evaluate((el) => {
    const s = getComputedStyle(el)
    return {bg: s.backgroundColor, color: s.color}
  })
  note('四个页签改成绿色分段控件',
    tabCount === 4 && activeTabStyle.bg === GREEN && activeTabStyle.color === WHITE,
    `${tabCount} 个页签 / ${activeTabStyle.bg} ${activeTabStyle.color}`)

  await page.locator('.tabs-field__tab-button:has-text("主导航")').click()
  await page.waitForTimeout(1200)
  const cardStyle = await page.locator('.global-edit--site-builder .collapsible.array-field__row').first().evaluate((el) => {
    const s = getComputedStyle(el)
    return {bg: s.backgroundColor, radius: s.borderTopLeftRadius, border: s.borderTopWidth}
  })
  note('导航行是一张张白底圆角卡',
    cardStyle.bg === WHITE && cardStyle.radius === '12px' && cardStyle.border === '1px',
    `${cardStyle.bg} ${cardStyle.radius}`)
  const dragCount = await page.locator('.global-edit--site-builder .collapsible.array-field__row .collapsible__drag').count()
  note('每张卡左侧保留拖拽手柄', dragCount >= 4, `${dragCount} 个手柄`)
  const headerActionStyle = await page.locator('.global-edit--site-builder .array-field__header-action').first().evaluate((el) => {
    const s = getComputedStyle(el)
    return {border: s.borderTopWidth, radius: s.borderTopLeftRadius, bg: s.backgroundColor}
  })
  note('全部折叠 / 显示全部 收成描边小胶囊',
    headerActionStyle.border === '1px' && headerActionStyle.radius === '7px' && headerActionStyle.bg === WHITE,
    `${headerActionStyle.border} ${headerActionStyle.radius}`)
  const publishStyle = await page.locator('.global-edit--site-builder .doc-controls__controls .btn--style-primary').first()
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  note('右上角发布按钮沿用绿色主操作', publishStyle === GREEN, publishStyle)
  const builderOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  note('页面设计与导航在 1440 宽下不出现横向滚动', !builderOverflow)
  await page.screenshot({path: 'scratch/admin-style-builder-nav.png'})

  await page.locator('.tabs-field__tab-button:has-text("首页区块")').click()
  await page.waitForTimeout(1200)
  const blockCard = await page.locator('.global-edit--site-builder .collapsible.blocks-field__row').first().evaluate((el) => {
    const s = getComputedStyle(el)
    return {bg: s.backgroundColor, radius: s.borderTopLeftRadius}
  })
  note('首页区块行同样卡片化', blockCard.bg === WHITE && blockCard.radius === '12px', `${blockCard.bg} ${blockCard.radius}`)
  await page.screenshot({path: 'scratch/admin-style-builder-home.png'})

  /* ===== ④ 侧栏用户卡 ===== */
  const userCard = page.locator('.ic-nav-user')
  const userText = (await userCard.innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
  const logoutHref = await page.locator('.ic-nav-user__out').getAttribute('href')
  note('侧栏底部出现当前登录者卡片与退出入口',
    userText.length > 0 && Boolean(logoutHref?.endsWith('/logout')), `${userText} → ${logoutHref}`)
  const avatarStyle = await userCard.locator('.ic-nav-user__avatar').evaluate((el) => {
    const s = getComputedStyle(el)
    return {radius: s.borderTopLeftRadius, width: s.width, height: s.height, bg: s.backgroundColor, color: s.color}
  })
  note('头像是圆形首字母、荧光绿底深色字',
    avatarStyle.radius === '50%' && avatarStyle.width === avatarStyle.height
      && avatarStyle.bg === 'rgb(0, 220, 130)' && avatarStyle.color === 'rgb(11, 31, 24)',
    `${avatarStyle.radius} ${avatarStyle.width} / ${avatarStyle.bg} ${avatarStyle.color}`)

  /* ===== ⑤ 全宽：后台页面铺满右侧，不再居中成一条 ===== */
  /* 用 1920 宽量：限宽居中的时候，右侧会留出一大条空白，这里要求内容盒右边缘贴到视口右边。 */
  await page.setViewportSize({width: 1920, height: 1080})
  const wide = (selector: string) => page.locator(selector).first().evaluate((el) => {
    const rect = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    const sideGap = Math.round((Number.parseFloat(s.marginLeft) || 0) + (Number.parseFloat(s.marginRight) || 0))
    return {gap: Math.round(window.innerWidth - rect.right), width: Math.round(rect.width), max: s.maxWidth, sideGap}
  })
  /* 三条同时成立才算铺满：没有限宽、没有 auto 外边距把盒子往中间推、右边缘贴到视口。 */
  const fullWidth = async (label: string, selector: string) => {
    const box = await wide(selector)
    note(label, box.max === 'none' && box.sideGap === 0 && box.gap < 40,
      `右余 ${box.gap}px / 宽 ${box.width}px / max-width ${box.max} / 左右外边距合计 ${box.sideGap}px`)
  }

  await page.goto(`${BASE}/admin/collections/products?locale=${contentLocale}`, {waitUntil: 'domcontentloaded'})
  await page.locator('.collection-list--products .collection-list__wrap').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  await fullWidth('产品列表铺满右侧可用宽度', '.collection-list--products .collection-list__wrap')
  await page.screenshot({path: 'scratch/admin-wide-products.png'})

  await page.goto(`${BASE}/admin/collections/products/${publishedDoc.id}?locale=${contentLocale}`, {waitUntil: 'domcontentloaded'})
  await page.locator('.collection-edit--products .document-fields').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  await fullWidth('产品详情编辑页铺满右侧', '.collection-edit--products .document-fields')
  await page.screenshot({path: 'scratch/admin-wide-edit.png'})

  await page.goto(`${BASE}/admin/globals/site-builder`, {waitUntil: 'domcontentloaded'})
  await page.locator('.global-edit--site-builder .document-fields').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  await fullWidth('页面设计与导航铺满右侧', '.global-edit--site-builder .document-fields')
  await page.screenshot({path: 'scratch/admin-wide-builder.png'})

  await page.goto(`${BASE}/admin`, {waitUntil: 'domcontentloaded'})
  await page.locator('.ic-workspace').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1200)
  await fullWidth('概览仪表盘铺满右侧', '.ic-workspace')
  await page.screenshot({path: 'scratch/admin-wide-dashboard.png'})
  await page.setViewportSize({width: 1440, height: 1000})

  /* ===== ⑥ 反向：其它界面没被波及 ===== */
  await page.goto(`${BASE}/admin/collections/posts`, {waitUntil: 'domcontentloaded'})
  await page.locator('.collection-list--posts table tbody tr').first().waitFor({timeout: 40000})
  await page.waitForTimeout(1000)
  const postsPills = await page.locator('.collection-list--posts .ic-pill').count()
  const postsSearchRadius = await page.locator('.collection-list--posts .search-bar').evaluate((el) => getComputedStyle(el).borderTopLeftRadius)
  await page.locator('.collection-list--posts .cell-_select input[type=checkbox]').first().click()
  await page.waitForTimeout(700)
  const postsBulkText = (await page.locator('.ic-bulkbar').innerText().catch(() => '')).replace(/\s+/g, ' ')
  note('文章列表拿不到产品专属样式（无药丸、搜索条仍是 10px 圆角、批量条没有发布按钮）',
    postsPills === 0 && postsSearchRadius === '10px' && !postsBulkText.includes('批量发布'),
    `${postsPills} 药丸 / ${postsSearchRadius} / ${postsBulkText.trim()}`)
  await page.screenshot({path: 'scratch/admin-style-posts.png'})

  await page.goto(`${BASE}/admin/globals/site-settings`, {waitUntil: 'domcontentloaded'})
  await page.locator('.global-edit--site-settings').waitFor({timeout: 40000})
  await page.waitForTimeout(1000)
  const settingsTabs = await page.locator('.global-edit--site-settings .tabs-field').evaluate((el) => getComputedStyle(el).backgroundColor).catch(() => 'n/a')
  const settingsCardRadius = await page.locator('.global-edit--site-settings .document-fields__fields')
    .evaluate((el) => getComputedStyle(el).borderTopLeftRadius).catch(() => 'n/a')
  note('站点设置页没有被改版样式命中', settingsCardRadius !== '16px', `字段卡圆角 ${settingsCardRadius}（页签底色 ${settingsTabs}）`)
  await page.screenshot({path: 'scratch/admin-style-settings.png'})

  await context.close()
  console.log('\n截图：scratch/admin-style-*.png（两界面细节与反向对照）、scratch/admin-wide-*.png（1920 宽铺满效果）')
} finally {
  if (tempId !== undefined) {
    await payload.delete({collection: 'products', id: tempId, overrideAccess: true}).catch((error) => {
      console.log(`临时行 ${tempId} 删除失败，请手动清理：${String(error)}`)
    })
    const gone = await payload.findByID({collection: 'products', id: tempId, depth: 0, locale: false}).catch(() => null)
    console.log(`临时行已清理：${gone ? `仍在库里（id ${tempId}），请手动删除` : '已从库中删除'}`)
  }
  await browser?.close()
  await payload.destroy()
}
process.exit(0)
