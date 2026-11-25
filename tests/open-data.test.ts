import test from 'node:test'
import assert from 'node:assert/strict'
import {openCatalog} from '../lib/open-data'
import type {Product, Series} from '../payload-types'

const product = (overrides: Partial<Product>): Product => ({
  id: 1,
  name: 'Industrial eMMC',
  slug: 'emmc',
  category: 'eMMC',
  description: 'Engineered for industrial use.',
  publicationStatus: 'published',
  isSample: false,
  updatedAt: '2026-10-01T00:00:00.000Z',
  createdAt: '2026-10-01T00:00:00.000Z',
  ...overrides,
}) as Product

test('只输出已发布、非示例、非 noIndex 的型号', () => {
  const catalog = openCatalog({
    origin: 'https://www.example.com',
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [
      product({slug: 'published-part'}),
      product({slug: 'sample-part', isSample: true}),
      product({slug: 'hidden-part', noIndex: true}),
      product({slug: 'draft-part', publicationStatus: 'draft'}),
      /* 系列总览行不是可订型号。 */
      product({slug: 'family-overview', recordType: 'overview'}),
    ],
    series: [],
  })
  assert.deepEqual(catalog.products.map(item => item.slug), ['published-part'])
  assert.equal(catalog.count, 1)
})

test('字段是白名单：不出现 id、发布状态、示例标记等内部字段', () => {
  const catalog = openCatalog({
    origin: 'https://www.example.com',
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [product({modelNumber: 'FEMDME032G-A8A58', capacity: '32GB'})],
    series: [],
  })
  assert.deepEqual(Object.keys(catalog.products[0]).sort(), [
    'capacity',
    'category',
    'description',
    'interface',
    'modelNumber',
    'name',
    'package',
    'series',
    'slug',
    'temperature',
    'updatedAt',
    'url',
  ])
})

test('系列解析成名称+路径，缺失时给 null', () => {
  const series = {id: 7, name: 'eMMC', slug: 'emmc'} as Series
  const linked = openCatalog({
    origin: 'https://www.example.com',
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [product({slug: 'a', series: 7}), product({slug: 'b'})],
    series: [series],
  })
  assert.deepEqual(linked.products[0].series, {name: 'eMMC', slug: 'emmc', url: 'https://www.example.com/products/series/emmc'})
  assert.equal(linked.products[1].series, null)
})

test('型号链接跟随源站；无源站时不含域名', () => {
  const withOrigin = openCatalog({
    origin: 'https://www.example.com',
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [product({slug: 'emmc-32g'})],
    series: [],
  })
  assert.equal(withOrigin.products[0].url, 'https://www.example.com/products/emmc-32g')

  const withoutOrigin = openCatalog({
    origin: null,
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [product({slug: 'emmc-32g'})],
    series: [],
  })
  assert.equal(withoutOrigin.products[0].url, '/products/emmc-32g')
})

test('空字符串参数归为 null，不输出空字段噪音', () => {
  const catalog = openCatalog({
    origin: null,
    generatedAt: '2026-10-26T00:00:00.000Z',
    products: [product({modelNumber: '', capacity: '  ', interface: null, temperature: null, package: null})],
    series: [],
  })
  assert.equal(catalog.products[0].modelNumber, null)
  assert.equal(catalog.products[0].capacity, null)
  assert.equal(catalog.products[0].interface, null)
})
