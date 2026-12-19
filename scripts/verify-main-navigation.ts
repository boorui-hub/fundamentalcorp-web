/* Global navigation verification (desktop Mega Menu + mobile drawer + links + SEO).
   Local instance only: DB host and base URL must resolve to localhost/127.0.0.1.
   Run: npx tsx scripts/verify-main-navigation.ts */
process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {chromium, type Browser, type BrowserContext, type Page} from 'playwright'
import {HEADER_NAV_SEED, resolveHeaderNav, uiText, NAV_UI, type NavLocale} from '../templates/dark-tech/nav-config'

nextEnv.loadEnvConfig(process.cwd())

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(BASE).hostname), '验证脚本只允许访问本地实例')
const dbUri = process.env.DATABASE_URI || ''
let dbHost = ''
try { dbHost = new URL(dbUri).hostname } catch { dbHost = '' }
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(dbHost), `拒绝在非本地数据库上运行（当前 host: ${dbHost || '无法解析'}）`)

const OUT = 'docs/verification'
await fs.mkdir(OUT, {recursive: true})
const report: Record<string, unknown> = {}
const pass: string[] = []
const note = (label: string, detail = '') => {
  pass.push(label)
  console.log(`PASS ${label}${detail ? ` — ${detail}` : ''}`)
}

const LOCALIZE: Record<string, NavLocale> = {en: 'en', zh: 'zh', vi: 'vi'}
const expectedFor = (locale: NavLocale) => resolveHeaderNav(undefined, locale)

async function gotoLocale(page: Page, route: string, locale: NavLocale) {
  await page.context().addCookies([{name: 'ic_site_locale', value: locale, domain: '127.0.0.1', path: '/'}])
  await page.goto(`${BASE}${route}`, {waitUntil: 'networkidle'})
  await page.evaluate((value) => localStorage.setItem('ic_site_locale', value), locale)
  await page.reload({waitUntil: 'networkidle'})
  await page.waitForTimeout(250)
}

let browser: Browser | undefined
try {
  const health = await fetch(`${BASE}/`)
  assert.equal(health.status, 200, '本地实例未就绪')
  const config = expectedFor('en')

  /* ---------- 1. 所有导航链接 HTTP 200 与锚点目标存在 ---------- */
  const allHrefs = new Set<string>()
  for (const item of config) {
    allHrefs.add(item.href)
    for (const group of item.groups) for (const link of group.links) allHrefs.add(link.href)
    if (item.footer) allHrefs.add(item.footer.href)
  }
  allHrefs.add('/inquiry')
  const htmlCache = new Map<string, string>()
  for (const href of allHrefs) {
    const [pathname, hash] = href.split('#')
    const res = await fetch(`${BASE}${pathname}`)
    assert.equal(res.status, 200, `导航链接应返回 200: ${href}`)
    if (hash) {
      if (!htmlCache.has(pathname)) htmlCache.set(pathname, await res.text())
      const html = htmlCache.get(pathname)!
      assert.ok(html.includes(`id="${hash}"`), `锚点目标不存在: ${href}`)
    }
  }
  note('全部导航链接返回 200，锚点目标均存在', `${allHrefs.size} 个唯一链接（含 /inquiry CTA）`)
  report.links = [...allHrefs].sort()

  browser = await chromium.launch({channel: 'chrome', headless: true})

  /* ---------- 2. 桌面端 Mega Menu 功能 ---------- */
  const desktopCtx = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})
  const page = await desktopCtx.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => { if (message.type() === 'error' && !message.text().includes('Failed to load resource')) errors.push(`console: ${message.text()}`) })
  page.on('response', (response) => { if (response.status() >= 400 && !response.url().includes('/api/analytics') && !response.url().includes('/_next/image') && !response.url().includes('/images/')) errors.push(`${response.status()} ${response.url()}`) })
  await gotoLocale(page, '/', 'en')

  const topLabels = await page.locator('.ts-desktop-nav .ts-nav-item > .ts-nav-link').allInnerTexts()
  assert.deepEqual(topLabels, config.map((item) => item.label), '桌面一级菜单应为六项')
  const ctaText = await page.locator('.ts-desktop-nav .ts-nav-cta--desktop').innerText()
  assert.equal(ctaText.trim(), 'Request a Quote')
  note('桌面端 6 个一级菜单 + 独立 Request a Quote', topLabels.join(' / '))

  // 悬停每个一级菜单，检查 Mega Menu 结构与全部子项
  const megaSummary: Array<Record<string, unknown>> = []
  for (const [index, item] of config.entries()) {
    const navItem = page.locator('.ts-desktop-nav .ts-nav-item').nth(index)
    await navItem.locator(':scope > .ts-nav-link').hover()
    const mega = page.locator(`#ts-mega-${item.id}`)
    await mega.waitFor({state: 'visible'})
    const headings = (await mega.locator('.ts-mega-heading').evaluateAll((els) => els.map((el) => (el.textContent || '').trim())))
    assert.deepEqual(headings, item.groups.map((group) => group.heading), `${item.id} 分组标题不一致`)
    const links = (await mega.locator('.ts-mega-link .ts-mega-link-title').allInnerTexts()).map((value) => value.trim())
    assert.deepEqual(links, item.groups.flatMap((group) => group.links.map((link) => link.label)), `${item.id} 子项不一致`)
    const hrefs = await mega.locator('a.ts-mega-link').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    assert.deepEqual(hrefs, item.groups.flatMap((group) => group.links.map((link) => link.href)))
    // 菜单不遮挡 Logo / CTA：面板在头部栏下方
    const barBox = await page.locator('.ts-header-bar').boundingBox()
    const megaBox = await mega.boundingBox()
    assert.ok(barBox && megaBox && megaBox.y >= barBox.y + barBox.height - 1, `${item.id} Mega Menu 不应遮挡头部栏`)
    const ctaBox = await page.locator('.ts-desktop-nav .ts-nav-cta--desktop').boundingBox()
    const logoBox = await page.locator('.ts-header-bar > a').first().boundingBox()
    assert.ok(ctaBox && logoBox && ctaBox.x + ctaBox.width <= 1441 && logoBox.x >= 0)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
    assert.ok(overflow, `${item.id} 展开时横向溢出`)
    const text = await mega.innerText()
    for (const banned of ['Pin-to-Pin', 'drop-in', '完全兼容', '100% compatible']) assert.ok(!text.includes(banned), `菜单出现禁用表述: ${banned}`)
    megaSummary.push({id: item.id, groups: headings.length, links: links.length, height: Math.round(megaBox.height)})
  }
  note('6 个 Mega Menu 分组与子项完全匹配配置，且不遮挡头部/不溢出', megaSummary.map((m) => `${m.id}:${m.links}`).join(' '))
  report.mega = megaSummary

  // 鼠标移出关闭
  await page.mouse.move(720, 600)
  await page.waitForTimeout(350)
  assert.equal(await page.locator('.ts-mega').count(), 0, '鼠标移出后 Mega Menu 应关闭')
  note('鼠标移出后 Mega Menu 合理关闭')

  // 点击一级菜单名称进入分类首页
  for (const item of config) {
    await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
    await page.locator('.ts-desktop-nav .ts-nav-item > .ts-nav-link').filter({hasText: item.label}).first().click()
    await page.waitForURL((url) => url.pathname === item.href.split('?')[0])
    assert.equal(new URL(page.url()).pathname, item.href.split('?')[0])
  }
  note('点击 6 个一级菜单名称均进入对应分类首页')

  // 点击子项导航（例：Products -> eMMC）
  await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
  await page.locator('.ts-desktop-nav .ts-nav-item').first().locator(':scope > .ts-nav-link').hover()
  await page.locator('#ts-mega-products .ts-mega-link').filter({hasText: /^eMMC/}).first().click()
  await page.waitForURL('**/products?category=emmc')
  assert.equal(await page.locator('.ts-mega').count(), 0)
  note('点击 Mega Menu 子项跳转到 /products?category=emmc 并关闭面板')

  // 键盘：聚焦打开 -> Tab 进入面板 -> Escape 关闭并还焦点
  await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
  const firstLink = page.locator('.ts-desktop-nav .ts-nav-item').first().locator(':scope > .ts-nav-link')
  await firstLink.focus()
  await page.locator('#ts-mega-products').waitFor({state: 'visible'})
  await page.keyboard.press('Tab')
  const focusedAfterTab = await page.evaluate(() => document.activeElement?.className || '')
  assert.ok(focusedAfterTab.includes('ts-nav-toggle'), `Tab 应聚焦展开按钮，实际 ${focusedAfterTab}`)
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('#ts-mega-products').count(), 0, 'Enter 应收起 Mega Menu')
  await page.keyboard.press('Enter')
  await page.locator('#ts-mega-products').waitFor({state: 'visible'})
  await page.keyboard.press('Tab')
  const inPanel = await page.evaluate(() => Boolean(document.activeElement?.closest('.ts-mega')))
  assert.ok(inPanel, 'Tab 应进入 Mega Menu 子项')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.ts-mega').count(), 0, 'Escape 应关闭 Mega Menu')
  const focusAfterEsc = await page.evaluate(() => (document.activeElement?.className || '').includes('ts-nav-toggle'))
  assert.ok(focusAfterEsc, 'Escape 应把焦点还给展开按钮')
  note('键盘 Tab / Enter / Escape 操作 Mega Menu 正常并恢复焦点')

  // CTA 与询价类型
  await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
  await page.locator('.ts-desktop-nav .ts-nav-cta--desktop').click()
  await page.waitForURL('**/inquiry')
  await page.locator('#inquiryType').waitFor({state: 'visible'})
  const typeOptions = await page.locator('#inquiryType option').allInnerTexts()
  assert.deepEqual(typeOptions, ['Product Inquiry', 'Technical Consultation', 'Sample Request', 'BOM Quotation'])
  for (const [intent, expected] of [['product', 'Product Inquiry'], ['consult', 'Technical Consultation'], ['sample', 'Sample Request'], ['bom', 'BOM Quotation']] as const) {
    await page.goto(`${BASE}/inquiry?intent=${intent}`, {waitUntil: 'networkidle'})
    const selected = await page.locator('#inquiryType option:checked').innerText()
    assert.equal(selected.trim(), expected, `intent=${intent} 应预选 ${expected}`)
  }
  await page.goto(`${BASE}/inquiry?topic=sample`, {waitUntil: 'networkidle'})
  assert.equal((await page.locator('#inquiryType option:checked').innerText()).trim(), 'Sample Request')
  // 原有字段仍存在
  for (const field of ['companyName', 'contactName', 'email', 'phone', 'application', 'requirement']) {
    assert.equal(await page.locator(`[name="${field}"]`).count(), 1, `询价字段缺失: ${field}`)
  }
  note('Request a Quote 进入 /inquiry，四种询价类型选项可预选，原表单字段与提交结构保留')

  // 品牌专项查询上下文
  for (const [brand, query] of [['Samsung', 'Samsung'], ['SK hynix', 'SK%20hynix'], ['Micron', 'Micron']] as const) {
    await page.goto(`${BASE}/alternatives?brand=${query}`, {waitUntil: 'networkidle'})
    assert.ok((await page.locator('.crx-brand').innerText()).includes(brand), `品牌查询上下文缺失: ${brand}`)
    assert.equal(await page.locator('input[name="q"]').count(), 1)
  }
  note('Samsung / SK hynix / Micron 品牌专项查询入口显示对应上下文且搜索可用')

  // 真实提交一次 BOM 询价，确认原有 /api/lead 与询价类型前缀生效，并清理测试线索
  const leadEmail = `nav-verify-${Date.now()}@example.com`
  await page.goto(`${BASE}/inquiry?intent=bom`, {waitUntil: 'networkidle'})
  assert.equal((await page.locator('#inquiryType option:checked').innerText()).trim(), 'BOM Quotation')
  await page.fill('[name="companyName"]', 'Navigation Verify Ltd')
  await page.fill('[name="contactName"]', 'Nav Tester')
  await page.fill('[name="email"]', leadEmail)
  await page.selectOption('[name="application"]', 'industrial')
  await page.fill('[name="requirement"]', 'BOM quotation verification request: eMMC 64GB, estimated volume 5000 pcs, project schedule Q2.')
  await page.check('input[name="consent"]')
  await page.locator('.inquiry-form button[type="submit"]').click()
  await page.getByRole('status').waitFor({timeout: 20000})
  const {getPayload} = await import('payload')
  const {default: payloadConfig} = await import('../payload.config')
  const payload = await getPayload({config: payloadConfig})
  let leadId: number | undefined
  try {
    const found = await payload.find({collection: 'leads', where: {email: {equals: leadEmail}}, limit: 1, overrideAccess: true})
    assert.equal(found.totalDocs, 1, '询价提交后应生成一条 lead')
    leadId = found.docs[0].id
    const stored = JSON.stringify(found.docs[0].requirement)
    assert.ok(stored.includes('BOM Quotation'), '提交内容应包含询价类型')
  } finally {
    if (leadId !== undefined) await payload.delete({collection: 'leads', id: leadId})
    await payload.destroy()
  }
  note('真实提交 BOM 询价成功，/api/lead 持久化正常并包含询价类型，测试线索已清理')

  // 桌面端 3 个分辨率
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768]] as const) {
    await page.setViewportSize({width, height})
    await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
    const metrics = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('.ts-header-bar')!
      const logo = header.querySelector<HTMLElement>('a')!.getBoundingClientRect()
      const nav = document.querySelector<HTMLElement>('.ts-desktop-nav')!.getBoundingClientRect()
      const tools = document.querySelector<HTMLElement>('.ts-header-tools')!.getBoundingClientRect()
      const cta = document.querySelector<HTMLElement>('.ts-nav-cta--desktop')!.getBoundingClientRect()
      return {
        overflow: document.documentElement.scrollWidth <= innerWidth + 1,
        navVisible: nav.width > 0 && nav.height > 0,
        logoBeforeNav: logo.right <= nav.left + 1,
        navBeforeTools: nav.right <= tools.left + 1,
        ctaInsideNav: cta.right <= nav.right + 1,
        navCount: document.querySelectorAll('.ts-desktop-nav .ts-nav-item').length,
        compactHidden: getComputedStyle(document.querySelector<HTMLElement>('.ts-nav-cta--compact')!).display === 'none',
        quoteVisibleCount: [...document.querySelectorAll<HTMLElement>('.ts-header-wrap a.ts-nav-cta')].filter((el) => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0).length,
      }
    })
    assert.ok(metrics.overflow, `${width}px 横向溢出`)
    assert.ok(metrics.navVisible && metrics.navCount === 6, `${width}px 应展示 6 个一级菜单`)
    assert.ok(metrics.logoBeforeNav && metrics.navBeforeTools && metrics.ctaInsideNav, `${width}px 头部元素重叠: ${JSON.stringify(metrics)}`)
    assert.ok(metrics.compactHidden && metrics.quoteVisibleCount === 1, `${width}px 仅应显示一个 Request a Quote: ${JSON.stringify(metrics)}`)
    // 展开 Products 截图并检查高度不超出视口（超出时内部滚动）
    await page.locator('.ts-desktop-nav .ts-nav-item').first().locator(':scope > .ts-nav-link').hover()
    await page.locator('#ts-mega-products').waitFor({state: 'visible'})
    const panelBox = await page.locator('#ts-mega-products').boundingBox()
    assert.ok(panelBox && panelBox.y + panelBox.height <= height + 1, `${width}px Mega Menu 超出视口`)
    await page.screenshot({path: `${OUT}/nav-desktop-${width}-mega.png`})
    note(`桌面端 ${width}×${height} 布局无溢出/无重叠，Mega Menu 在视口内`)
  }
  await page.setViewportSize({width: 1440, height: 900})
  await page.goto(`${BASE}/`, {waitUntil: 'networkidle'})
  await page.locator('.ts-desktop-nav .ts-nav-item').nth(2).locator(':scope > .ts-nav-link').hover()
  await page.locator('#ts-mega-cross_reference').waitFor({state: 'visible'})
  await page.screenshot({path: `${OUT}/nav-desktop-1440-cross-reference.png`})
  await page.locator('.ts-desktop-nav .ts-nav-item').nth(4).locator(':scope > .ts-nav-link').hover()
  await page.locator('#ts-mega-resources').waitFor({state: 'visible'})
  await page.screenshot({path: `${OUT}/nav-desktop-1440-resources.png`})
  await desktopCtx.close()

  /* ---------- 3. 中文与越南语结构一致，越南语菜单完整本地化 ---------- */
  const VIETNAMESE_DIACRITIC = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
  const VI_TOP = ['Sản phẩm', 'Giải pháp', 'Tra cứu thay thế', 'Kỹ thuật', 'Tài nguyên', 'Công ty']
  for (const locale of ['zh', 'vi'] as const) {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})
    const locPage = await context.newPage()
    await gotoLocale(locPage, '/', locale)
    const expected = expectedFor(locale)
    const labels = (await locPage.locator('.ts-desktop-nav .ts-nav-item > .ts-nav-link').allInnerTexts()).map((value) => value.trim())
    assert.deepEqual(labels, expected.map((item) => item.label), `${locale} 一级菜单不一致`)
    await locPage.locator('.ts-desktop-nav .ts-nav-item').first().locator(':scope > .ts-nav-link').hover()
    const mega = locPage.locator('#ts-mega-products')
    await mega.waitFor({state: 'visible'})
    const links = (await mega.locator('.ts-mega-link .ts-mega-link-title').allInnerTexts()).map((value) => value.trim())
    assert.deepEqual(links, expected[0].groups.flatMap((group) => group.links.map((link) => link.label)), `${locale} Products 子项不一致`)
    const cta = (await locPage.locator('.ts-desktop-nav .ts-nav-cta--desktop').innerText()).trim()
    assert.equal(cta, uiText(NAV_UI.requestQuote, locale))
    if (locale === 'vi') {
      assert.deepEqual(labels, VI_TOP, 'vi 一级菜单应显示越南语')
      assert.equal(cta, 'Yêu cầu báo giá', 'vi 询价按钮应显示越南语')
      assert.ok(!/[\u4e00-\u9fff]/.test(labels.join(' ') + links.join(' ') + cta), 'vi 导航不得出现中文')
      // 不再回退英文：全部 6 个菜单的分组标题与底部链接都必须是越南语（带变音符号），
      // 且 Products 第一个子项标题从英文 "Embedded Storage" 变为越南语。
      assert.equal(links[0], 'Bộ nhớ nhúng', 'vi Products 首个子项未本地化')
      const headings = expected.flatMap((item) => item.groups.map((group) => group.heading))
      const footers = expected.flatMap((item) => (item.footer ? [item.footer.label] : []))
      const untranslated = [...headings, ...footers].filter((text) => !VIETNAMESE_DIACRITIC.test(text))
      assert.deepEqual(untranslated, [], `vi 菜单仍有英文回退文案: ${untranslated.join(' | ')}`)
      assert.ok(NAV_UI.requestQuote.vi !== NAV_UI.requestQuote.en, 'vi Request a Quote 不应回退英文')
      // 越南语标签更长：在 1280（桌面导航显示下限）与 1366 下头部元素不得重叠/溢出。
      for (const width of [1280, 1366]) {
        await locPage.setViewportSize({width, height: 800})
        const metrics = await locPage.evaluate(() => {
          const header = document.querySelector<HTMLElement>('.ts-header-bar')!
          const logo = header.querySelector<HTMLElement>('a')!.getBoundingClientRect()
          const nav = document.querySelector<HTMLElement>('.ts-desktop-nav')!.getBoundingClientRect()
          const tools = document.querySelector<HTMLElement>('.ts-header-tools')!.getBoundingClientRect()
          const cta = document.querySelector<HTMLElement>('.ts-nav-cta--desktop')!.getBoundingClientRect()
          const items = [...document.querySelectorAll<HTMLElement>('.ts-desktop-nav .ts-nav-item')].map((el) => el.getBoundingClientRect())
          return {
            overflow: document.documentElement.scrollWidth <= innerWidth + 1,
            navVisible: nav.width > 0 && nav.height > 0,
            logoBeforeNav: logo.right <= nav.left + 1,
            navBeforeTools: nav.right <= tools.left + 1,
            ctaInsideNav: cta.right <= nav.right + 1,
            itemsFit: items.every((rect, index) => rect.left >= nav.left - 1 && rect.right <= nav.right + 1 && (index === 0 || rect.left >= items[index - 1].right - 1)),
            navCount: items.length,
          }
        })
        assert.ok(metrics.overflow, `vi ${width}px 横向溢出`)
        assert.ok(metrics.navVisible && metrics.navCount === 6, `vi ${width}px 应展示 6 个一级菜单`)
        assert.ok(metrics.logoBeforeNav && metrics.navBeforeTools && metrics.ctaInsideNav && metrics.itemsFit, `vi ${width}px 头部元素重叠: ${JSON.stringify(metrics)}`)
      }
      await locPage.setViewportSize({width: 1440, height: 900})
    }
    await locPage.screenshot({path: `${OUT}/nav-${locale}-1440-mega.png`})
    note(`${locale === 'zh' ? '中文' : '越南语'}导航结构与英文一致且链接相同${locale === 'vi' ? '，顶部菜单与 Mega Menu 已完整本地化' : ''}`)
    await context.close()
  }

  /* ---------- 4. 平板与手机端抽屉 ---------- */
  for (const [name, width, height] of [['tablet', 768, 1024], ['phone', 390, 844], ['phone-small', 375, 667]] as const) {
    const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce', hasTouch: true})
    const mobile = await context.newPage()
    const mobileErrors: string[] = []
    mobile.on('pageerror', (error) => mobileErrors.push(error.message))
    mobile.on('console', (message) => { if (message.type() === 'error' && !message.text().includes('Failed to load resource')) mobileErrors.push(message.text()) })
    mobile.on('response', (response) => { if (response.status() >= 400 && !response.url().includes('/api/analytics') && !response.url().includes('/_next/image') && !response.url().includes('/images/')) mobileErrors.push(`${response.status()} ${response.url()}`) })
    await gotoLocale(mobile, '/', 'en')
    const topMetrics = await mobile.evaluate(() => {
      const header = document.querySelector<HTMLElement>('.ts-header-bar')!
      const logo = header.querySelector<HTMLElement>('a')!.getBoundingClientRect()
      const tools = header.querySelector<HTMLElement>('.ts-header-tools')!.getBoundingClientRect()
      const cta = header.querySelector<HTMLElement>('.ts-nav-cta--compact')!.getBoundingClientRect()
      const burger = header.querySelector<HTMLElement>('.ts-mobile-trigger')!.getBoundingClientRect()
      const desktopNav = document.querySelector<HTMLElement>('.ts-desktop-nav')!
      return {
        overflow: document.documentElement.scrollWidth <= innerWidth + 1,
        desktopHidden: desktopNav.getBoundingClientRect().width === 0,
        logoBeforeTools: logo.right <= tools.left + 1,
        ctaInside: cta.left >= 0 && cta.right <= innerWidth + 1 && cta.width > 0,
        burgerInside: burger.right <= innerWidth + 1,
        ctaTextClipped: document.querySelector<HTMLElement>('.ts-nav-cta--compact')!.scrollWidth > document.querySelector<HTMLElement>('.ts-nav-cta--compact')!.clientWidth + 1,
      }
    })
    assert.ok(topMetrics.overflow, `${name} 顶部横向溢出`)
    assert.ok(topMetrics.desktopHidden, `${name} 应隐藏桌面导航`)
    assert.ok(topMetrics.logoBeforeTools && topMetrics.ctaInside && topMetrics.burgerInside && !topMetrics.ctaTextClipped, `${name} 顶部栏异常: ${JSON.stringify(topMetrics)}`)
    await mobile.screenshot({path: `${OUT}/nav-${name}-closed.png`})

    const menuBtn = mobile.locator('button[aria-controls="ts-mobile-navigation"]')
    await menuBtn.click()
    assert.equal(await menuBtn.getAttribute('aria-expanded'), 'true')
    const drawer = mobile.locator('#ts-mobile-navigation')
    await drawer.waitFor({state: 'visible'})
    const openState = await mobile.evaluate(() => {
      const bodyOverflow = document.body.style.overflow
      const drawerEl = document.querySelector<HTMLElement>('#ts-mobile-navigation')!
      const cta = drawerEl.querySelector<HTMLElement>('.ts-mobile-cta')!.getBoundingClientRect()
      const drawerRect = drawerEl.getBoundingClientRect()
      return {
        bodyOverflow,
        drawerFullHeight: drawerRect.top <= 65 && drawerRect.bottom >= innerHeight - 1,
        drawerOverflow: drawerEl.scrollWidth <= innerWidth + 1 && drawerEl.getBoundingClientRect().right <= innerWidth + 1,
        ctaVisible: cta.top >= 0 && cta.bottom <= innerHeight + 1 && cta.height >= 44,
        pageOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
      }
    })
    assert.equal(openState.bodyOverflow, 'hidden', `${name} 打开抽屉应锁定背景滚动`)
    assert.ok(openState.drawerFullHeight, `${name} 抽屉应铺满头部以下视口`)
    assert.ok(openState.drawerOverflow && openState.pageOverflow, `${name} 抽屉横向溢出`)
    assert.ok(openState.ctaVisible, `${name} Request a Quote 应始终可见`)
    const mobileLabels = await drawer.locator('.ts-mobile-link').allInnerTexts()
    assert.deepEqual(mobileLabels, config.map((item) => item.label))
    assert.equal(await drawer.locator('.ts-mobile-group').count(), 6)

    // 展开每个一级分类，检查分组与链接数量、无溢出
    for (const [index, item] of config.entries()) {
      const group = drawer.locator('.ts-mobile-group').nth(index)
      const toggle = group.locator('.ts-mobile-toggle')
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
      await toggle.click()
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
      const panel = mobile.locator(`#ts-mobile-panel-${item.id}`)
      await panel.waitFor({state: 'visible'})
      const headings = (await panel.locator('.ts-mobile-heading').evaluateAll((els) => els.map((el) => (el.textContent || '').trim())))
      assert.deepEqual(headings, item.groups.map((group) => group.heading))
      const linkCount = await panel.locator('a.ts-mobile-sublink').count()
      assert.equal(linkCount, item.groups.flatMap((group) => group.links).length)
      const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && (document.querySelector<HTMLElement>('#ts-mobile-navigation')!.scrollWidth <= innerWidth + 1))
      assert.ok(overflow, `${name} ${item.id} 展开横向溢出`)
      await toggle.click()
    }
    // 打开 Products 截屏
    await drawer.locator('.ts-mobile-group').first().locator('.ts-mobile-toggle').click()
    await mobile.screenshot({path: `${OUT}/nav-${name}-drawer.png`})
    // 点击子项导航
    await mobile.locator('#ts-mobile-panel-products a.ts-mobile-sublink').filter({hasText: /^SPI NAND/}).first().click()
    await mobile.waitForURL('**/products?category=spi-nand')
    assert.equal(await mobile.locator('#ts-mobile-navigation').count(), 0, `${name} 导航后抽屉应关闭`)
    assert.equal(await mobile.evaluate(() => document.body.style.overflow), '', `${name} 关闭抽屉后应恢复背景滚动`)
    // 抽屉内 CTA 导航
    await mobile.goto(`${BASE}/`, {waitUntil: 'networkidle'})
    await mobile.locator('button[aria-controls="ts-mobile-navigation"]').click()
    await mobile.locator('#ts-mobile-navigation .ts-mobile-cta a').click()
    await mobile.waitForURL('**/inquiry')
    assert.equal(await mobile.locator('#inquiryType').count(), 1)
    // Escape 关闭
    await mobile.locator('button[aria-controls="ts-mobile-navigation"]').click()
    await mobile.locator('#ts-mobile-navigation').waitFor({state: 'visible'})
    await mobile.keyboard.press('Escape')
    assert.equal(await mobile.locator('#ts-mobile-navigation').count(), 0)
    assert.equal(await mobile.locator('button[aria-controls="ts-mobile-navigation"]').getAttribute('aria-expanded'), 'false')
    assert.deepEqual(mobileErrors, [], `${name} 浏览器错误: ${mobileErrors.join(' | ')}`)
    note(`${name} ${width}×${height} 抽屉展开/折叠/子项导航/CTA/滚动锁定/Escape 正常且无横向溢出`)
    await context.close()
  }

  /* ---------- 5. SEO 保护检查 ---------- */
  const seoChecks: Array<{path: string; canonical: string; noindex?: boolean}> = [
    {path: '/', canonical: '/'},
    {path: '/products', canonical: '/products'},
    {path: '/applications', canonical: '/applications'},
    {path: '/about', canonical: '/about'},
    {path: '/standard-storage', canonical: '/standard-storage'},
    {path: '/standard-storage/ssd', canonical: '/standard-storage/ssd'},
    {path: '/standard-storage/dram', canonical: '/standard-storage/dram'},
    {path: '/standard-storage/tf-sd', canonical: '/standard-storage/tf-sd'},
    {path: '/alternatives', canonical: '/alternatives', noindex: true},
    {path: '/compare', canonical: '/compare', noindex: true},
    {path: '/inquiry', canonical: '/inquiry'},
  ]
  const SITE_BASE = (process.env.SITE_URL || '').replace(/\/$/, '')
  const seoResults: Array<Record<string, unknown>> = []
  for (const check of seoChecks) {
    const res = await fetch(`${BASE}${check.path}`)
    assert.equal(res.status, 200, `${check.path} 状态码`)
    const html = await res.text()
    const title = html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] || ''
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || ''
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || ''
    const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] || ''
    assert.ok(title.length > 0, `${check.path} 缺少 title`)
    assert.ok(desc.length > 0, `${check.path} 缺少 description`)
    if (SITE_BASE) {
      const expectedCanonical = SITE_BASE + (check.path === '/' ? '' : check.path)
      assert.equal(canonical, expectedCanonical, `${check.path} canonical 应为 ${expectedCanonical}，实际 ${canonical}`)
    } else {
      assert.ok(!canonical || canonical.endsWith(check.canonical), `${check.path} canonical 异常: ${canonical}`)
    }
    if (check.noindex) assert.ok(robots.includes('noindex'), `${check.path} 应保持 noindex`)
    seoResults.push({path: check.path, title, canonical, robots})
  }
  const homeHtml = await (await fetch(`${BASE}/`)).text()
  if (SITE_BASE) assert.ok(homeHtml.includes('application/ld+json'), '首页结构化数据应保留')
  const sitemap = await fetch(`${BASE}/sitemap.xml`)
  assert.equal(sitemap.status, 200)
  const sitemapText = await sitemap.text()
  assert.ok(sitemapText.includes('<urlset') && (sitemapText.includes('/products') || sitemapText.includes('/blog')), 'Sitemap 应正常输出既有 URL')
  for (const path of ['/standard-storage', '/standard-storage/ssd', '/standard-storage/dram', '/standard-storage/tf-sd']) {
    assert.ok(sitemapText.includes(`${SITE_BASE || ''}${path}`), `Sitemap 应包含 ${path}`)
  }
  note('11 条代表路由的 title/description/canonical/robots、首页 JSON-LD 与 sitemap 检查通过')

  /* ---------- 6. 标准存储独立页面 ---------- */
  const storagePages: Array<{path: string; heading: string; expected: string[]}> = [
    {path: '/standard-storage', heading: 'Standard Storage', expected: ['SSD', 'DDR', 'Dazzling Black', 'SILVER PLUS']},
    {path: '/standard-storage/ssd', heading: 'SSD', expected: ['2.5-inch SATA SSD', 'M.2 SATA SSD', 'M.2 PCIe Gen3.0 SSD', 'M.2 PCIe Gen4.0 SSD']},
    {path: '/standard-storage/dram', heading: 'DDR Memory Modules', expected: ['DDR3 SO-DIMM', 'DDR4 U-DIMM', 'DDR5 SO-DIMM', 'DDR5 U-DIMM']},
    {path: '/standard-storage/tf-sd', heading: 'TF / SD Memory Cards', expected: ['Dazzling Black', 'Silver Black', 'SILVER PLUS', 'RED PLUS']},
  ]
  for (const item of storagePages) {
    const res = await fetch(`${BASE}${item.path}`)
    assert.equal(res.status, 200, `${item.path} 应返回 200`)
    const html = await res.text()
    assert.ok(new RegExp(`<h1[^>]*>${item.heading}`).test(html), `${item.path} 应包含独立页面标题 ${item.heading}`)
    for (const text of item.expected) assert.ok(html.includes(text), `${item.path} 应包含 ${text}`)
    assert.ok(html.includes('BreadcrumbList'), `${item.path} 应输出面包屑结构化数据`)
  }
  const aboutHtml = await (await fetch(`${BASE}/about`)).text()
  assert.ok(!aboutHtml.includes('id="standard-storage-ssd"'), '关于页不应再承载标准存储产品矩阵')
  assert.ok(aboutHtml.includes('/standard-storage/ssd'), '关于页应保留进入标准存储独立页面的链接')
  note('标准存储总览与 SSD / DDR / TF·SD 三个独立页面内容、面包屑与 200 状态检查通过')
  report.seo = seoResults

  assert.deepEqual(errors, [], `桌面端浏览器错误: ${errors.join(' | ')}`)
  report.checks = pass
  report.ok = true
  await fs.writeFile(path.join(OUT, 'main-navigation-report.json'), JSON.stringify(report, null, 2))
  console.log(`\n✓ 主导航验收通过：${pass.length} 项检查，截图写入 ${OUT}/nav-*.png`)
} finally {
  await browser?.close()
}
process.exit(0)
