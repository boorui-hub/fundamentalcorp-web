// /about 重新设计后的本地真实浏览器验收，仅允许访问本地实例。
// 运行：npx tsx scripts/verify-about.ts
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
import {ABOUT_COPY} from '../templates/dark-tech/about-copy'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), '验收脚本只允许访问本地实例')

const LOCALES = ['vi', 'en', 'zh'] as const
const SECTION_IDS = ['about', 'products', 'apps', 'brands', 'process', 'team', 'contact']
const REQUIRED_HREFS = [
  '/products',
  '/inquiry',
  '/standard-storage/ssd',
  '/applications/industrial-pc',
  '/applications/automotive',
  '/applications/medical',
  '/applications/ai-edge',
  '/applications/consumer',
]

const report: Record<string, unknown> = {}
const browser = await chromium.launch({channel: 'chrome', headless: true})
try {
  await fs.mkdir('docs/verification', {recursive: true})

  for (const locale of LOCALES) {
    for (const [viewportName, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]] as const) {
      const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1})
      await context.addCookies([{name: 'ic_site_locale', value: locale, url: base}])
      const page = await context.newPage()
      const errors: string[] = []
      const failed: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push(message.text())
      })
      page.on('response', (response) => {
        if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`)
      })

      const response = await page.goto(`${base}/about`, {waitUntil: 'networkidle'})
      assert.equal(response?.status(), 200, `${locale}/${viewportName}: /about 应返回 200`)

      // 触发懒加载图片后再检查资源与布局。
      const total = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < total; y += 600) {
        await page.evaluate((value) => window.scrollTo(0, value), y)
        await page.waitForTimeout(80)
      }
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(400)

      const state = await page.evaluate(() => {
        const root = document.querySelector<HTMLElement>('.abv-page')
        const links = [...(root?.querySelectorAll<HTMLAnchorElement>('a') ?? [])].map((a) => a.getAttribute('href') ?? '')
        return {
          title: document.title,
          h1: root?.querySelector('h1')?.innerText.trim() ?? '',
          h2s: [...(root?.querySelectorAll('h2') ?? [])].map((node) => node.innerText.trim()),
          sectionIds: [...(root?.querySelectorAll('section[id]') ?? [])].map((node) => node.id),
          imgs: [...(root?.querySelectorAll<HTMLImageElement>('img') ?? [])].map((img) => ({
            src: img.getAttribute('src') ?? '',
            complete: img.complete,
            naturalWidth: img.naturalWidth,
          })),
          links,
          text: root?.innerText ?? '',
          hasSiteHeader: Boolean(document.querySelector('header.ts-header-wrap')),
          hasSiteFooter: Boolean(document.querySelector('footer.ts-site-footer')),
          hasReferenceHeader: Boolean(document.querySelector('header.site-header')),
          hasReferenceFooter: Boolean(document.querySelector('footer.site-footer')),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }
      })

      const copy = ABOUT_COPY[locale]
      const scope = `${locale}/${viewportName}`
      assert.equal(state.h1, copy.hero.title, `${scope}: 英雄区标题应与文案一致`)
      assert.ok(state.h2s.includes(copy.about.title), `${scope}: 关于区标题应存在`)
      assert.ok(state.h2s.includes(copy.products.title), `${scope}: 产品区标题应存在`)
      assert.ok(state.h2s.includes(copy.applications.title), `${scope}: 应用区标题应存在`)
      assert.ok(state.h2s.includes(copy.brands.title), `${scope}: 品牌区标题应存在`)
      assert.ok(state.h2s.includes(copy.process.title), `${scope}: 流程区标题应存在`)
      assert.ok(state.h2s.includes(copy.team.title), `${scope}: 团队区标题应存在`)
      assert.ok(state.h2s.includes(copy.cta.title), `${scope}: CTA 标题应存在`)
      for (const id of SECTION_IDS) {
        assert.ok(state.sectionIds.includes(id), `${scope}: 缺少内容区 #${id}`)
      }
      assert.ok(state.text.includes('Fundamental Innovation Limited'), `${scope}: 运营主体名称应出现`)

      assert.ok(state.hasSiteHeader, `${scope}: 站点头部应保留`)
      assert.ok(state.hasSiteFooter, `${scope}: 站点底部应保留`)
      assert.equal(state.hasReferenceHeader, false, `${scope}: 不应引入参考稿的头部`)
      assert.equal(state.hasReferenceFooter, false, `${scope}: 不应引入参考稿的底部`)

      assert.ok(state.imgs.length >= 10, `${scope}: 应包含全部参考稿图片`)
      for (const img of state.imgs) {
        assert.ok(img.src.startsWith('/images/about/'), `${scope}: 图片应来自本地 about 素材 (${img.src})`)
        assert.ok(img.complete && img.naturalWidth > 0, `${scope}: 图片应加载成功 (${img.src})`)
      }
      for (const href of REQUIRED_HREFS) {
        assert.ok(state.links.includes(href), `${scope}: 应包含站内链接 ${href}`)
      }
      assert.ok(!state.links.some((href) => href.startsWith('mailto:sales@')), `${scope}: 不应写死邮箱`)

      assert.ok(state.scrollWidth <= state.innerWidth, `${scope}: 不应出现横向溢出`)
      assert.deepEqual(failed, [], `${scope}: 不应有失败请求`)
      assert.deepEqual(errors, [], `${scope}: 浏览器不应报错`)

      await page.screenshot({
        path: `docs/verification/about-${locale}-${viewportName}.png`,
        fullPage: true,
      })
      report[scope] = {
        viewport: `${width}×${height}`,
        title: state.title,
        h1: state.h1,
        sections: state.sectionIds,
        images: state.imgs.length,
        links: [...new Set(state.links)].filter((href) => href.startsWith('/')),
        scrollWidth: state.scrollWidth,
        innerWidth: state.innerWidth,
        errors,
      }
      await context.close()
    }
  }

  for (const href of REQUIRED_HREFS) {
    const res = await fetch(`${base}${href}`, {headers: {cookie: 'ic_site_locale=vi'}})
    assert.equal(res.status, 200, `站内链接 ${href} 应返回 200`)
  }
  report.linksChecked = REQUIRED_HREFS
} finally {
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))
console.log('\n✓ 关于页重新设计三语本地验收通过')
