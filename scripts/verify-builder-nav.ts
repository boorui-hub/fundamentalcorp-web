/* 可视化建站工作台「主导航菜单」编辑面板改版的真实运行记录。
   用户确认的目标形态：右栏加宽 + 三段式卡片。这里把它拆成可机械判定的断言：
     1) 右栏从 340 加宽到 430，切回其它页签仍回到 340；左侧预览画布没有被挤没；
     2) 工具条：说明折成一行 + ⓘ 提示 + 两个动作按钮，且不吃掉半屏；
     3) 每张卡三段：卡头 hover 才出现的操作图标组 / 基本信息（标题·链接）/ 下拉子项（带表头的两列行）；
     4) 允许多张卡同时展开（旧版只能展开一张）；
     5) 子项两列输入框真的够宽，整块不出现横向滚动；
     6) 反向：全程只改内存状态，不点保存/发布，库里的导航一字未动；SEO 页签没被波及。
   子项条数由库里数据决定，脚本按实际徽标挑卡，不假设第几张有下拉。
   只允许跑在本地：数据库必须 127.0.0.1，页面必须打 127.0.0.1:3100，不要对生产数据库执行。
     npx tsx scripts/verify-builder-nav.ts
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

const email = process.env.LOCAL_TEST_EMAIL
const password = process.env.LOCAL_TEST_PASSWORD
assert.ok(email && password, '后台检查需要 .env.local 里的 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')

const note = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? `：${detail}` : ''}`)
  assert.ok(ok, label)
}

const card = (page: import('playwright').Page, index: number) => page.locator('.ic-nav-card').nth(index)
const boxOf = async (page: import('playwright').Page, selector: string) => {
  const box = await page.locator(selector).first().boundingBox()
  assert.ok(box, `找不到 ${selector} 的尺寸`)
  return box
}
const isOpenCard = (page: import('playwright').Page, index: number) =>
  card(page, index).evaluate((el) => el.classList.contains('ic-nav-card--open'))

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

async function openTab(page: import('playwright').Page, label: string) {
  await page.locator(`.ic-pane-tab:has-text("${label}")`).click()
  /* 右栏宽度有 0.2s 过渡，量早了会量到中间值 */
  await page.waitForTimeout(600)
}

async function openCard(page: import('playwright').Page, index: number) {
  if (await isOpenCard(page, index)) return
  await card(page, index).locator('.ic-nav-card__head').click()
  await page.waitForTimeout(400)
}

async function closeCard(page: import('playwright').Page, index: number) {
  if (!(await isOpenCard(page, index))) return
  await card(page, index).locator('.ic-nav-card__head').click()
  await page.waitForTimeout(400)
}

let browser: import('playwright').Browser | undefined
try {
  await waitReady()

  const {chromium} = await import('playwright')
  browser = await chromium.launch({channel: 'chrome', headless: true})
  const context = await browser.newContext({viewport: {width: 1600, height: 1000}})
  const page = await context.newPage()
  await page.goto(`${BASE}/admin/login?manual=1`, {waitUntil: 'domcontentloaded'})
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.waitForURL(`${BASE}/admin`, {timeout: 40000})

  /* 库里的导航快照：这一轮只动内存状态，跑完必须和开头一致 */
  const navSnapshot = async () => {
    const res = await page.request.get(`${BASE}/api/admin/site-builder`)
    assert.ok(res.ok(), `读取 /api/admin/site-builder 失败：${res.status()}`)
    const json: any = await res.json()
    return JSON.stringify(json.doc?.navigation ?? null)
  }
  const before = await navSnapshot()

  await page.goto(`${BASE}/admin/builder`, {waitUntil: 'domcontentloaded'})
  await page.locator('.ic-builder-right').waitFor({timeout: 40000})
  await page.waitForTimeout(2500)

  /* ===== ① 右栏加宽，但预览还在 ===== */
  const propsPane = await boxOf(page, '.ic-builder-right')
  await openTab(page, '主导航菜单')
  const navPane = await boxOf(page, '.ic-builder-right')
  note('菜单页签下右栏加宽到 430', Math.round(navPane.width) === 430 && navPane.width > propsPane.width,
    `动态属性面板 ${Math.round(propsPane.width)}px → 主导航菜单 ${Math.round(navPane.width)}px`)
  await openTab(page, '动态属性面板')
  const backProps = await boxOf(page, '.ic-builder-right')
  note('切回其它页签右栏收回 340', Math.round(backProps.width) === 340, `${Math.round(backProps.width)}px`)
  await openTab(page, '主导航菜单')
  const canvas = await boxOf(page, '.ic-builder-canvas')
  note('左边预览仍然看得到', canvas.width >= 500 && canvas.x >= 0, `画布宽 ${Math.round(canvas.width)}px`)

  /* ===== ② 工具条 ===== */
  const toolbar = await boxOf(page, '.ic-nav-toolbar')
  const tip = await boxOf(page, '.ic-nav-toolbar__tip')
  const tipText = (await page.locator('.ic-nav-toolbar__tip').innerText()).replace(/\s+/g, ' ').trim()
  const tipInfo = await page.locator('.ic-nav-tip-flag').getAttribute('title')
  const paneBodyHeight = await page.locator('.ic-pane-body--props').evaluate((el) => el.getBoundingClientRect().height)
  note('说明折成一行 + ⓘ 提示', tip.height <= 22 && !!tipInfo && tipInfo.length > 40,
    `"${tipText}" 行高 ${Math.round(tip.height)}px，ⓘ 提示 ${tipInfo?.length ?? 0} 字`)
  note('工具条只占右栏一小截，卡片才是主角', toolbar.height / paneBodyHeight <= 0.18,
    `工具区高 ${Math.round(toolbar.height)}px / 可视区 ${Math.round(paneBodyHeight)}px = ${Math.round((toolbar.height / paneBodyHeight) * 100)}%`)
  note('添加/恢复默认两个动作还在', await page.locator('.ic-nav-add-root').isVisible() && await page.locator('.ic-nav-reset').isVisible())

  /* ===== ③ 卡片结构 ===== */
  const cardCount = await page.locator('.ic-nav-card').count()
  const headLabels = await page.locator('.ic-nav-card__label').allInnerTexts()
  const childCounts = (await page.locator('.ic-nav-card__count').allInnerTexts()).map((t) => Number.parseInt(t, 10) || 0)
  note('一级菜单逐条成卡', cardCount >= 3 && headLabels.length === cardCount && childCounts.length === cardCount,
    `${cardCount} 张：${headLabels.map((label, i) => `${label}(${childCounts[i]})`).join(' / ')}`)
  note('默认展开第一张', (await page.locator('.ic-nav-card--open').count()) === 1 && await isOpenCard(page, 0))

  const segs = await card(page, 0).locator('.ic-nav-seg').count()
  const segTitles = await card(page, 0).locator('.ic-nav-seg__title').allInnerTexts()
  const fieldLabels = await card(page, 0).locator('.ic-nav-seg__fields .ic-field-row label').allInnerTexts()
  note('展开体两段：基本信息 / 下拉子项', segs === 2 && fieldLabels.length === 2,
    `小标题「${segTitles.join(' · ')}」，字段「${fieldLabels.join(' · ')}」`)
  const basicField = await page.locator('.ic-nav-card--open .ic-nav-seg__fields .ic-field-row input').first().boundingBox()
  note('基本信息输入框够宽', (basicField?.width ?? 0) >= 300, `宽 ${Math.round(basicField?.width ?? 0)}px`)

  /* ===== ④ 多张卡同时展开 ===== */
  await card(page, 1).locator('.ic-nav-card__head').click()
  await card(page, 2).locator('.ic-nav-card__head').click()
  await page.waitForTimeout(500)
  const openNow = await page.locator('.ic-nav-card--open').count()
  note('可以同时展开多张卡', openNow === 3 && (await isOpenCard(page, 0)) && (await isOpenCard(page, 2)), `当前展开 ${openNow} 张（旧版一次只能展开一张）`)

  /* ===== ⑤ 操作段：hover 才出现的图标组 ===== */
  await closeCard(page, 1)
  await closeCard(page, 2)
  /* 上一步点卡片头会把虚拟鼠标留在卡上，:hover 会误判成「图标组已出现」，先把鼠标挪到工具条这种非卡片区域 */
  await page.locator('.ic-nav-toolbar__title').hover()
  await page.waitForTimeout(300)
  const hiddenOps = await card(page, 2).locator('.ic-nav-card__ops').evaluate((el) => getComputedStyle(el).opacity)
  await card(page, 2).hover()
  await page.waitForTimeout(300)
  const shownOps = await card(page, 2).locator('.ic-nav-card__ops').evaluate((el) => getComputedStyle(el).opacity)
  const opTitles = await card(page, 2).locator('.ic-nav-card__ops .ic-outline-tool').evaluateAll((els) => els.map((el) => el.getAttribute('title')))
  note('上移/下移/删除收进卡头 hover 图标组', hiddenOps === '0' && shownOps === '1' && opTitles.join(',') === '上移,下移,删除该一级菜单',
    `未悬停 opacity ${hiddenOps} → 悬停 opacity ${shownOps}，图标「${opTitles.join(' / ')}」`)

  const orderBefore = (await page.locator('.ic-nav-card__label').allInnerTexts()).slice()
  await card(page, 1).hover()
  await page.waitForTimeout(200)
  await card(page, 1).locator('.ic-outline-tool[title="下移"]').click()
  await page.waitForTimeout(700)
  const orderAfter = await page.locator('.ic-nav-card__label').allInnerTexts()
  note('下移真的换序', orderAfter[1] === orderBefore[2] && orderAfter[2] === orderBefore[1], `「${orderBefore[1]}」与「${orderBefore[2]}」交换位置`)
  await card(page, 2).hover()
  await card(page, 2).locator('.ic-outline-tool[title="上移"]').click()
  await page.waitForTimeout(700)
  const orderRestored = await page.locator('.ic-nav-card__label').allInnerTexts()
  note('上移换回原位', orderRestored.join('|') === orderBefore.join('|'), orderRestored.join(' / '))

  /* ===== ⑥ 下拉子项：带表头的两列行（按徽标挑一张有子项的卡；库里全是空下拉就先补两条） ===== */
  let targetIdx = childCounts.findIndex((n) => n >= 2)
  await openCard(page, targetIdx >= 0 ? targetIdx : 0)
  if (targetIdx < 0) {
    targetIdx = 0
    for (let i = 0; i < 2; i++) {
      await card(page, targetIdx).locator('.ic-nav-add-child').click()
      await page.waitForTimeout(350)
    }
    childCounts[targetIdx] = 2
    note('库里 4 张菜单当前都没有下拉子项，现场补 2 条用于验证两列行', true,
      `补之前 ${childCounts.join('/')}（这是 site-builder 里存的导航，前台下拉要靠它，建议单独确认要不要补齐）`)
  }
  const colHead = (await card(page, targetIdx).locator('.ic-nav-children__head').innerText()).replace(/\s+/g, ' ').trim()
  const childRows = await card(page, targetIdx).locator('.ic-nav-child').count()
  const childIndexes = await card(page, targetIdx).locator('.ic-nav-child__index').allInnerTexts()
  const rowBoxes = await card(page, targetIdx).locator('.ic-nav-child').first().evaluate((el) =>
    Array.from(el.querySelectorAll('input')).map((input) => Math.round(input.getBoundingClientRect().width)))
  note('子项是带表头 + 编号的两列行', childRows >= 2 && colHead.includes('名称') && colHead.includes('链接') && new RegExp(`^${targetIdx + 1}\\.1$`).test(childIndexes[0]),
    `第 ${targetIdx + 1} 张「${orderBefore[targetIdx]}」：表头「${colHead}」，编号 ${childIndexes.slice(0, 3).join(' ')}…`)
  note('两列输入框都放得下内容', (rowBoxes[0] ?? 0) >= 100 && (rowBoxes[1] ?? 0) >= 140, `名称 ${rowBoxes[0]}px / 链接 ${rowBoxes[1]}px`)

  await page.screenshot({path: 'scratch/builder-nav-open.png'})

  const kidsBefore = childRows
  await card(page, targetIdx).locator('.ic-nav-add-child').click()
  await page.waitForTimeout(500)
  const kidsMiddle = await card(page, targetIdx).locator('.ic-nav-child').count()
  const newIndex = await card(page, targetIdx).locator('.ic-nav-child__index').nth(kidsMiddle - 1).innerText()
  const badgeMiddle = (await card(page, targetIdx).locator('.ic-nav-card__count').innerText()).trim()
  await card(page, targetIdx).locator('.ic-nav-child__remove').nth(kidsMiddle - 1).click()
  await page.waitForTimeout(500)
  const kidsAfter = await card(page, targetIdx).locator('.ic-nav-child').count()
  const badgeAfter = (await card(page, targetIdx).locator('.ic-nav-card__count').innerText()).trim()
  note('添加/删除子项成对生效，卡头徽标跟着变',
    kidsMiddle === kidsBefore + 1 && kidsAfter === kidsBefore && newIndex === `${targetIdx + 1}.${kidsMiddle}` &&
    badgeMiddle.startsWith(String(kidsMiddle)) && badgeAfter.startsWith(String(kidsBefore)),
    `${kidsBefore} → ${kidsMiddle}（新行编号 ${newIndex}，徽标「${badgeMiddle}」）→ ${kidsAfter}（徽标「${badgeAfter}」）`)

  /* ===== ⑦ 没有子项的卡给空态，而不是一片空白 ===== */
  let emptyIdx = childCounts.findIndex((n, i) => n === 0 && i !== targetIdx)
  if (emptyIdx < 0) {
    /* 库里每张都带子项时，现场清空一张来验证空态；不保存，跑完 reload 就还原 */
    emptyIdx = cardCount - 1
    await openCard(page, emptyIdx)
    for (let guard = 0; guard < 20 && (await card(page, emptyIdx).locator('.ic-nav-child__remove').count()) > 0; guard++) {
      await card(page, emptyIdx).locator('.ic-nav-child__remove').first().click()
      await page.waitForTimeout(300)
    }
  } else {
    await openCard(page, emptyIdx)
  }
  const emptyRows = await card(page, emptyIdx).locator('.ic-nav-children').count()
  const emptyTip = await card(page, emptyIdx).locator('.ic-nav-empty').count()
  const emptyTipText = emptyTip > 0 ? (await card(page, emptyIdx).locator('.ic-nav-empty').innerText()).replace(/\s+/g, ' ').trim() : ''
  note('没有子项的卡显示空态提示', emptyRows === 0 && emptyTip === 1, `第 ${emptyIdx + 1} 张「${orderBefore[emptyIdx]}」：${emptyTipText}`)
  await page.screenshot({path: 'scratch/builder-nav-multi.png'})

  /* ===== ⑧ 横向不溢出 ===== */
  const overflow = await page.locator('.ic-pane-body--props').evaluate((el) => ({scroll: el.scrollWidth, client: el.clientWidth}))
  note('右栏内没有横向滚动', overflow.scroll <= overflow.client, `scrollWidth ${overflow.scroll} / clientWidth ${overflow.client}`)

  /* ===== ⑨ 反向：SEO 页签未波及 + 库里导航未变 ===== */
  await openTab(page, '页面 SEO (TDK)')
  const seoOk = await page.locator('.ic-prop-section--highlight').first().isVisible()
  const seoPane = await boxOf(page, '.ic-builder-right')
  note('SEO 页签照旧且右栏收回', seoOk && Math.round(seoPane.width) === 340, `${Math.round(seoPane.width)}px`)
  await page.screenshot({path: 'scratch/builder-seo-tab.png'})

  await page.reload({waitUntil: 'domcontentloaded'})
  await page.waitForTimeout(2500)
  const after = await navSnapshot()
  note('全程未保存，库里导航一字未动', before === after, `导航快照 ${before.length} 字符${before === after ? '，前后一致' : '，被改动'}`)
} finally {
  if (browser) await browser.close().catch(() => {})
}

console.log('DONE 可视化建站工作台菜单编辑面板校验通过')
