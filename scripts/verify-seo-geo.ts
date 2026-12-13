/* SEO/GEO 增量验证：只读本机 127.0.0.1:3100 实例，不写库、不碰生产。
   运行前提：开发服务器以临时源站启动，例如
     SITE_URL=https://ic.example.com npm run dev -- -p 3100
   这样 canonical / sitemap / 结构化数据才会输出绝对地址。 */
import assert from 'node:assert/strict'

const base = 'http://127.0.0.1:3100'
const origin = 'https://ic.example.com'

/* 本地实例断言：任何情况下都不允许把这个脚本指向别的地址。 */
assert.equal(new URL(base).hostname, '127.0.0.1', '只允许操作本地测试实例')

let checks = 0
const ok = (message: string) => {
  checks++
  console.log(`  ✓ ${message}`)
}

const get = async (path: string) => {
  const res = await fetch(base + path, {signal: AbortSignal.timeout(90_000)})
  return {res, body: await res.text()}
}
const ldBlocks = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]))
const typesOf = (blocks: any[]) => blocks.flatMap(block => (block['@graph'] ? block['@graph'].map((node: any) => node['@type']) : [block['@type']]))
const canonicalOf = (html: string) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
const locsOf = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])

console.log('SEO/GEO 验证（本地实例，临时源站 %s）', origin)

/* 1. 首页：FAQPage + Organization/WebSite + canonical */
const home = await get('/')
assert.equal(home.res.status, 200)
const homeBlocks = ldBlocks(home.body)
const homeTypes = typesOf(homeBlocks)
assert.ok(homeTypes.includes('FAQPage'), '首页缺 FAQPage')
const faq = homeBlocks.find(block => block['@type'] === 'FAQPage')
assert.ok(faq.mainEntity.length >= 6, `FAQPage 问答过少：${faq.mainEntity.length}`)
ok(`首页 FAQPage：${faq.mainEntity.length} 条问答`)
assert.ok(homeTypes.includes('Organization') && homeTypes.includes('WebSite'), '首页缺 Organization/WebSite')
ok('首页 Organization + WebSite 仍在')
/* Next 会去掉 canonical 末尾的斜杠，比较时统一归一化。 */
const sameUrl = (actual: string | undefined, expected: string) => (actual ?? '').replace(/\/+$/, '') === expected.replace(/\/+$/, '')

assert.ok(sameUrl(canonicalOf(home.body), `${origin}/`), `首页 canonical 异常：${canonicalOf(home.body)}`)
ok('首页 canonical 指向源站根路径')

/* 2. 开放数据：只读、公开字段、CORS */
const openRes = await get('/api/open/products.json')
assert.equal(openRes.res.status, 200)
assert.match(openRes.res.headers.get('content-type') || '', /application\/json/)
assert.equal(openRes.res.headers.get('access-control-allow-origin'), '*')
const open = JSON.parse(openRes.body)
assert.ok(open.count > 0, '开放数据为空')
assert.equal(open.count, open.products.length)
const first = open.products[0]
assert.equal('id' in first, false, '开放数据泄露了内部 id')
assert.ok(first.url.startsWith(origin + '/products/'))
ok(`开放数据：${open.count} 个已发布型号，仅公开字段`)

/* 3. 产品详情：Product + BreadcrumbList + canonical */
const linked = open.products.find((item: any) => item.series) || first
const productPath = `/products/${encodeURIComponent(linked.slug)}`
const product = await get(productPath)
assert.equal(product.res.status, 200)
const productTypes = typesOf(ldBlocks(product.body))
assert.ok(productTypes.includes('Product'), '产品页缺 Product')
assert.ok(productTypes.includes('BreadcrumbList'), '产品页缺 BreadcrumbList')
const productCrumbs = ldBlocks(product.body).find(block => block['@type'] === 'BreadcrumbList')
assert.ok(productCrumbs.itemListElement.length >= 3, '面包屑层级过少')
assert.equal(productCrumbs.itemListElement[0].item, `${origin}/`)
assert.equal(productCrumbs.itemListElement[0].position, 1)
assert.equal(canonicalOf(product.body), `${origin}${productPath}`)
ok(`产品页：Product + BreadcrumbList（${productCrumbs.itemListElement.length} 层）+ canonical`)

/* 4. 系列页：CollectionPage + ItemList + BreadcrumbList */
if (linked.series) {
  const seriesPath = `/products/series/${encodeURIComponent(linked.series.slug)}`
  const series = await get(seriesPath)
  assert.equal(series.res.status, 200)
  const seriesBlocks = ldBlocks(series.body)
  const collection = seriesBlocks.find(block => block['@type'] === 'CollectionPage')
  assert.ok(collection, '系列页缺 CollectionPage')
  assert.ok(collection.mainEntity.numberOfItems >= 1, 'ItemList 为空')
  assert.ok(typesOf(seriesBlocks).includes('BreadcrumbList'), '系列页缺 BreadcrumbList')
  ok(`系列页：CollectionPage + ItemList（${collection.mainEntity.numberOfItems} 个型号）+ 面包屑`)
}

/* 5. sitemap：补齐的入口、唯一性 */
const sm = await get('/sitemap.xml')
assert.equal(sm.res.status, 200)
assert.match(sm.res.headers.get('content-type') || '', /xml/)
const urls = locsOf(sm.body)
for (const path of ['/products/catalog', '/products/selection', '/documents']) {
  assert.ok(urls.includes(origin + path), `sitemap 缺 ${path}`)
}
assert.ok(urls.some(url => url.includes('/products/series/')), 'sitemap 缺系列页')
assert.equal(new Set(urls).size, urls.length, 'sitemap 有重复地址')
ok(`sitemap：${urls.length} 条，含系列页 / 选型表 / 选型中心 / 资料下载，无重复`)

/* 6. 博客详情：BlogPosting + BreadcrumbList */
const postUrl = urls.find(url => url.includes('/blog/'))
assert.ok(postUrl, 'sitemap 里没有任何文章')
const post = await get(postUrl!.slice(origin.length))
assert.equal(post.res.status, 200)
const postBlocks = ldBlocks(post.body)
const article = postBlocks.find(block => block['@type'] === 'BlogPosting')
assert.ok(article, '文章页缺 BlogPosting')
assert.equal(article.url, postUrl)
assert.ok(typesOf(postBlocks).includes('BreadcrumbList'), '文章页缺 BreadcrumbList')
ok(`文章页：BlogPosting（${article.headline.slice(0, 18)}…）+ 面包屑`)

/* 7. 应用详情：BreadcrumbList */
const applicationUrl = urls.find(url => url.includes('/applications/'))
assert.ok(applicationUrl, 'sitemap 里没有应用详情')
const application = await get(applicationUrl!.slice(origin.length))
assert.equal(application.res.status, 200)
assert.ok(typesOf(ldBlocks(application.body)).includes('BreadcrumbList'), '应用页缺 BreadcrumbList')
ok('应用详情：BreadcrumbList')

/* 8. robots：放行开放数据，其余接口仍禁止 */
const robots = await get('/robots.txt')
assert.match(robots.body, /Allow: \/api\/open\//, 'robots 未放行 /api/open/')
assert.match(robots.body, /Disallow: \/api\//, 'robots 未禁止其余 /api/')
assert.ok(robots.body.includes(`${origin}/sitemap.xml`))
ok('robots：allow /api/open/，其余 /api/ 仍禁止，sitemap 指向源站')

/* 9. llms.txt：英文默认出口，结构、链接、无联系方式
   契约变更（2026-12-13）：默认语言由中文改为英文，中文分区标题断言迁移到 9c 的 /llms-zh.txt，
   断言总数只增不减。 */
const llms = await get('/llms.txt')
assert.equal(llms.res.status, 200)
assert.match(llms.res.headers.get('content-type') || '', /text\/plain/)
assert.ok(llms.body.startsWith('# '), 'llms.txt 缺标题')
for (const heading of ['## Product lines', '## Applications', '## Documents', '## Key pages']) {
  assert.ok(llms.body.includes(heading), `llms.txt 缺 ${heading}`)
}
assert.ok(llms.body.includes(`${origin}/api/open/products.json`), 'llms.txt 未指向开放数据')
assert.equal(/[\w.+-]+@[\w-]+\.[\w.]+/.test(llms.body), false, 'llms.txt 出现邮箱')
assert.equal(/\b1[3-9]\d{9}\b/.test(llms.body), false, 'llms.txt 出现手机号')
assert.ok(llms.body.length > 1000, 'llms.txt 内容过短')
ok(`llms.txt（英文默认）：${llms.body.length} 字符，含 ${(llms.body.match(/^- \[/gm) || []).length} 条链接，无联系方式`)

/* 9b. 英文备用地址与默认出口逐字一致（共用同一渲染路径，不允许漂移） */
const llmsEn = await get('/llms-en.txt')
assert.equal(llmsEn.res.status, 200)
assert.match(llmsEn.res.headers.get('content-type') || '', /text\/plain/)
assert.equal(llmsEn.body, llms.body, '/llms-en.txt 与 /llms.txt 内容不一致')
ok('/llms-en.txt 与 /llms.txt 逐字一致')

/* 9c. 中文出口保留原有中文分区标题 */
const llmsZh = await get('/llms-zh.txt')
assert.equal(llmsZh.res.status, 200)
assert.match(llmsZh.res.headers.get('content-type') || '', /text\/plain/)
for (const heading of ['## 产品系列', '## 应用领域', '## 技术资料', '## 主要页面']) {
  assert.ok(llmsZh.body.includes(heading), `llms-zh.txt 缺 ${heading}`)
}
assert.equal(/[\w.+-]+@[\w-]+\.[\w.]+/.test(llmsZh.body), false, 'llms-zh.txt 出现邮箱')
assert.equal(/\b1[3-9]\d{9}\b/.test(llmsZh.body), false, 'llms-zh.txt 出现手机号')
ok(`llms-zh.txt（中文）：${llmsZh.body.length} 字符，保留中文分区标题`)

/* 9d. 三个出口互链，且总览行料号不外泄 */
for (const [name, body] of [['/llms.txt', llms.body], ['/llms-en.txt', llmsEn.body], ['/llms-zh.txt', llmsZh.body]] as const) {
  for (const path of ['/llms.txt', '/llms-en.txt', '/llms-zh.txt']) {
    assert.ok(body.includes(`${origin}${path}`), `${name} 未互链 ${path}`)
  }
  assert.equal(body.includes('FORESEE-EMMC-FAMILY'), false, `${name} 出现了总览行料号`)
}
ok('三个出口互相链接，且未出现总览行料号')

/* 10. 不存在的型号仍返回 404，而不是软 404 */
const missing = await get('/products/this-slug-does-not-exist')
assert.equal(missing.res.status, 404)
ok('不存在的产品返回 404')

console.log(`\nPASS：${checks} 项检查全部通过`)
