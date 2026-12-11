// 品牌替换（Fundamental）真实浏览器验收，仅允许本地实例。
// 运行：npx tsx scripts/verify-rebrand.ts
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')

const OLD = /芯存|IC Storage|Xincun|ic-storage\.com/
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report: Record<string, unknown> = {}

async function newContext(locale: string, viewport: { width: number; height: number }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  await context.addCookies([{ name: 'ic_site_locale', value: locale, url: base }])
  return context
}

async function logoLoaded(page: import('playwright').Page, scope: string) {
  return page.evaluate((sel) => {
    const img = document.querySelector<HTMLImageElement>(sel + ' img[src*="logo-horizontal-white.svg"]')
    return !!img && img.complete && img.naturalWidth > 0
  }, scope)
}

try {
  await fs.mkdir('docs/verification', { recursive: true })

  for (const locale of ['zh', 'en', 'vi'] as const) {
    const context = await newContext(locale, { width: 1440, height: 1000 })
    const page = await context.newPage()
    const errors: string[] = []
    const knownImage404: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()) })
    // dev 环境 cloudflare 自定义 loader 把静态图指向 /_next/image，优化器在本地 404（既有问题，与品牌替换无关）。
    page.on('response', (r) => { if (r.status() === 404 && r.url().includes('/_next/image')) knownImage404.push(r.url()) })

    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)

    const headerLogo = await logoLoaded(page, 'header')
    assert.ok(headerLogo, `${locale}: 页头白字 logo 应加载成功`)
    await page.screenshot({ path: `docs/verification/rebrand-header-${locale}.png`, clip: { x: 0, y: 0, width: 1440, height: 130 } })

    const homeText = await page.evaluate(() => document.body.innerText)
    assert.ok(homeText.includes('Fundamental'), `${locale}: 首页应出现 Fundamental`)
    assert.ok(!OLD.test(homeText), `${locale}: 首页不应残留旧品牌词`)

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    const footerLogo = await logoLoaded(page, 'footer')
    assert.ok(footerLogo, `${locale}: 页脚白字 logo 应加载成功`)
    const footerBox = await page.locator('footer').boundingBox()
    if (footerBox) {
      await page.screenshot({ path: `docs/verification/rebrand-footer-${locale}.png`, clip: { x: 0, y: Math.max(0, footerBox.y), width: 1440, height: Math.min(420, footerBox.height) } })
    }

    await page.goto(base + '/about', { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    const aboutText = await page.evaluate(() => document.body.innerText)
    assert.ok(aboutText.includes('Fundamental Innovation Limited'), `${locale}: about 页运营主体应为 Fundamental Innovation Limited`)
    assert.ok(!OLD.test(aboutText), `${locale}: about 页不应残留旧品牌词`)
    await page.screenshot({ path: `docs/verification/rebrand-about-${locale}.png`, fullPage: false })

    assert.deepEqual(errors, [], `${locale}: 浏览器不应有 JS 异常或品牌资源错误`)
    report[locale] = { headerLogo, footerLogo, aboutEntity: true, errors, preexistingImageOptimizer404: knownImage404.length }
    await context.close()
  }

  // 移动端：logo 加载 + 无横向溢出
  const mctx = await newContext('zh', { width: 390, height: 844 })
  const mpage = await mctx.newPage()
  await mpage.goto(base + '/', { waitUntil: 'networkidle' })
  await mpage.waitForTimeout(400)
  assert.ok(await logoLoaded(mpage, 'header'), 'mobile: 页头 logo 应加载')
  const overflow = await mpage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  assert.ok(overflow, 'mobile: 不应横向溢出')
  await mpage.screenshot({ path: 'docs/verification/rebrand-mobile.png', clip: { x: 0, y: 0, width: 390, height: 120 } })
  report.mobile = { logo: true, overflow }
  await mctx.close()

  // 后台登录页：白字 logo（深色底）
  const actx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const apage = await actx.newPage()
  await apage.goto(base + '/admin/login?manual=1', { waitUntil: 'networkidle' })
  await apage.waitForTimeout(400)
  const adminLogo = await apage.evaluate(() => {
    const img = document.querySelector<HTMLImageElement>('img[src*="logo-horizontal-white.svg"]')
    return !!img && img.complete && img.naturalWidth > 0
  })
  assert.ok(adminLogo, 'admin: 登录页白字 logo 应加载')
  await apage.screenshot({ path: 'docs/verification/rebrand-admin-login.png', clip: { x: 0, y: 0, width: 1440, height: 220 } })
  report.admin = { logo: adminLogo }
  await actx.close()
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ 品牌替换验收通过：三语页头/页脚 logo、about 运营主体、移动端、后台登录均正常')