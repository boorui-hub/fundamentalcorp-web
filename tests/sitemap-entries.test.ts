import test from 'node:test'
import assert from 'node:assert/strict'
import {indexableSeries, sitemapEntries} from '../lib/sitemap-entries'

const BASE = 'https://www.example.com'
const urls = (entries: Array<{url: string}>) => entries.map(entry => entry.url)

test('静态页包含选型表、选型中心与资料下载', () => {
  const entries = sitemapEntries({base: BASE})
  for (const path of ['', '/products', '/products/catalog', '/products/selection', '/applications', '/documents', '/about', '/standard-storage', '/standard-storage/ssd', '/standard-storage/dram', '/standard-storage/tf-sd', '/blog', '/inquiry', '/privacy', '/cookie-policy']) {
    assert.ok(urls(entries).includes(BASE + path), `缺少 ${path}`)
  }
  /* 搜索页是 noindex，不能进 sitemap。 */
  assert.equal(urls(entries).some(url => url.endsWith('/search')), false)
})

test('系列页按 slug 输出，并带上真实修改时间', () => {
  const entries = sitemapEntries({
    base: BASE,
    series: [{slug: 'emmc', updatedAt: '2026-10-02T10:00:00.000Z'}],
  })
  const entry = entries.find(item => item.url === `${BASE}/products/series/emmc`)
  assert.ok(entry)
  assert.equal(entry!.lastModified instanceof Date, true)
  assert.equal((entry!.lastModified as Date).toISOString(), '2026-10-02T10:00:00.000Z')
})

test('示例数据、noIndex 型号与示例文章一律不进 sitemap', () => {
  const entries = sitemapEntries({
    base: BASE,
    products: [
      {slug: 'real-part', updatedAt: '2026-10-01T00:00:00.000Z'},
      {slug: 'sample-part', isSample: true},
      {slug: 'hidden-part', noIndex: true},
    ],
    posts: [{slug: 'real-post'}, {slug: 'sample-post', isSample: true}],
  })
  const list = urls(entries)
  assert.ok(list.includes(`${BASE}/products/real-part`))
  assert.ok(list.includes(`${BASE}/blog/real-post`))
  assert.equal(list.includes(`${BASE}/products/sample-part`), false)
  assert.equal(list.includes(`${BASE}/products/hidden-part`), false)
  assert.equal(list.includes(`${BASE}/blog/sample-post`), false)
})

test('slug 做 URL 编码，同一地址不重复', () => {
  const entries = sitemapEntries({
    base: BASE,
    products: [
      {slug: 'eMMC 5.1 / 32GB'},
      {slug: 'eMMC 5.1 / 32GB'},
    ],
  })
  const list = urls(entries)
  const encoded = `${BASE}/products/${encodeURIComponent('eMMC 5.1 / 32GB')}`
  assert.equal(list.filter(url => url === encoded).length, 1)
})

test('没有修改时间的数据页不编造 lastModified', () => {
  const entries = sitemapEntries({
    base: BASE,
    products: [{slug: 'no-date'}],
    series: [{slug: 'no-date-series', updatedAt: null}],
  })
  for (const entry of entries) {
    if (entry.url.includes('no-date')) assert.equal(entry.lastModified, undefined)
  }
})

test('整条系列只有示例数据时，系列页不进 sitemap', () => {
  const series = [
    {id: 1, slug: 'sample-only'},
    {id: 2, slug: 'real-series'},
    {id: 3, slug: 'hidden-series'},
    {id: 4, slug: 'overview-only'},
  ]
  const products = [
    {series: 1, isSample: true},
    {series: 2, isSample: false},
    {series: 3, noIndex: true},
    {series: 4, recordType: 'overview'},
    /* 关系已被填充成对象时同样要认出来。 */
    {series: {id: 2}, isSample: false},
  ]
  assert.deepEqual(indexableSeries(series, products).map(line => line.slug), ['real-series'])
})
