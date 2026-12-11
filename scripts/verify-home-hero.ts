import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')

const out = 'docs/verification/home-hero'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report: Record<string, unknown> = {}

try {
  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]] as const) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
      locale: 'fr-FR',
      extraHTTPHeaders: { 'Accept-Language': 'fr-FR,fr;q=0.9' },
    })
    const page = await context.newPage()
    const errors: string[] = []
    let heroBytes = 0
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
    page.on('response', async response => {
      if (!response.url().includes('hero-industrial-tablet')) return
      const length = Number(response.headers()['content-length'] || 0)
      if (length) heroBytes = length
    })

    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => {
      const image = document.querySelector<HTMLImageElement>('.ts-hero [data-hero-poster]')
      return image?.complete && image.naturalWidth > 0
    })

    const state = await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('.ts-hero')!
      const image = document.querySelector<HTMLImageElement>('.ts-hero [data-hero-poster]')!
      const imageStyle = getComputedStyle(image)
      const rect = image.getBoundingClientRect()
      return {
        lang: document.documentElement.lang,
        title: document.title,
        heading: hero.querySelector('h1')?.innerText || '',
        imageSrc: image.currentSrc || image.src,
        imageLoaded: image.complete && image.naturalWidth > 0,
        imageWidth: image.naturalWidth,
        imageHeight: image.naturalHeight,
        imageOpacity: imageStyle.opacity,
        imageVisibility: imageStyle.visibility,
        imageDisplay: imageStyle.display,
        imageBox: { width: rect.width, height: rect.height },
        activeTab: hero.querySelector('[role="tab"][aria-selected="true"]')?.textContent || '',
        noOverflow: document.documentElement.scrollWidth <= innerWidth,
      }
    })

    assert.equal(state.lang, 'en-US', `${name}: 无支持语言 Cookie 时应默认英文`)
    assert.ok(state.heading.includes('High-Reliability Embedded Storage'), `${name}: 首屏应为英文工业平板文案`)
    assert.ok(state.imageSrc.includes('hero-industrial-tablet'), `${name}: 首屏应使用工业平板效果图`)
    assert.ok(state.imageSrc.includes('/media/variants/') && state.imageSrc.endsWith('.webp'), `${name}: 首屏应命中预生成的 WebP 变体`)
    assert.ok(!state.imageSrc.includes('/_next/image'), `${name}: CMS 媒体不应走失效的优化地址`)
    assert.ok(state.imageLoaded, `${name}: 首屏效果图应加载成功`)
    assert.ok(heroBytes > 0 && heroBytes < 200 * 1024, `${name}: 首屏图传输体积应小于 200 KB，实际 ${heroBytes} 字节`)
    assert.ok(Number(state.imageOpacity) > 0 && state.imageVisibility === 'visible' && state.imageDisplay !== 'none', `${name}: 首屏效果图应可见`)
    assert.ok(state.imageBox.width > 0 && state.imageBox.height > 0, `${name}: 首屏效果图应有有效尺寸`)
    assert.ok(state.activeTab.includes('Industrial Flash'), `${name}: 减少动态效果时应停留在首个工业平板页签`)
    assert.ok(state.noOverflow, `${name}: 首页不应横向溢出`)
    assert.deepEqual(errors, [], `${name}: 浏览器不应出现脚本或资源错误`)

    await page.locator('.ts-hero').screenshot({ path: `${out}/${name}.png`, animations: 'disabled' })
    report[name] = { ...state, heroBytes, errors }
    await context.close()
  }

  const zhHeaderContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    extraHTTPHeaders: { 'Accept-Language': 'zh-CN,zh;q=0.9' },
  })
  const zhHeaderPage = await zhHeaderContext.newPage()
  await zhHeaderPage.goto(base + '/', { waitUntil: 'networkidle' })
  assert.equal(await zhHeaderPage.locator('html').getAttribute('lang'), 'en-US', '中文浏览器未选择语言时应保持英文默认')
  assert.ok((await zhHeaderPage.locator('.ts-hero h1').innerText()).includes('High-Reliability Embedded Storage'), '中文浏览器未选择语言时应渲染英文首屏')
  report.acceptLanguageIgnored = 'zh-CN header keeps en-US'
  await zhHeaderContext.close()

  const zhContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    extraHTTPHeaders: { 'Accept-Language': 'zh-CN,zh;q=0.9' },
  })
  await zhContext.addCookies([{ name: 'ic_site_locale', value: 'zh', url: base }])
  const zhPage = await zhContext.newPage()
  await zhPage.goto(base + '/', { waitUntil: 'networkidle' })
  assert.equal(await zhPage.locator('html').getAttribute('lang'), 'zh-CN', '中文 Cookie 应继续优先于浏览器语言')
  assert.ok((await zhPage.locator('.ts-hero h1').innerText()).includes('工业级'), '中文 Cookie 应渲染中文首屏')
  report.cookieOverride = 'zh-CN passed'
  await zhContext.close()

  await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 2))
  console.log('PASS: default English regardless of Accept-Language, cookie override, hero image cache version/load/visibility, first slide, no overflow')
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
