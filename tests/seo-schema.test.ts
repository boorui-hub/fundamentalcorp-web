import test from 'node:test'
import assert from 'node:assert/strict'
import {articleSchema, breadcrumbSchema, faqPageSchema, itemListSchema, jsonLD, siteSchemaGraph} from '../lib/seo'
import {breadcrumbLabels} from '../lib/page-copy'

const BASE = 'https://www.example.com'

test('breadcrumbSchema：位置从 1 连续编号，路径拼成绝对地址', () => {
  const schema = breadcrumbSchema(BASE, [
    {name: '首页', path: '/'},
    {name: '产品中心', path: '/products'},
    {name: 'eMMC 5.1 32GB', path: '/products/emmc-32g'},
  ]) as any

  assert.equal(schema['@context'], 'https://schema.org')
  assert.equal(schema['@type'], 'BreadcrumbList')
  assert.equal(schema.itemListElement.length, 3)
  assert.deepEqual(
    schema.itemListElement.map((item: any) => [item.position, item.name, item.item]),
    [
      [1, '首页', `${BASE}/`],
      [2, '产品中心', `${BASE}/products`],
      [3, 'eMMC 5.1 32GB', `${BASE}/products/emmc-32g`],
    ],
  )
  assert.ok(schema.itemListElement.every((item: any) => item['@type'] === 'ListItem'))
})

test('breadcrumbSchema：只有一层时也输出合法结构', () => {
  const schema = breadcrumbSchema(BASE, [{name: '首页', path: '/'}]) as any
  assert.equal(schema.itemListElement.length, 1)
  assert.equal(schema.itemListElement[0].position, 1)
})

test('articleSchema：BlogPosting 带日期、作者与绝对图片地址', () => {
  const schema = articleSchema({
    base: BASE,
    path: '/blog/emmc-selection',
    headline: 'eMMC 选型指南',
    description: '按接口、容量与温度等级选择嵌入式存储。',
    image: '/images/industry/circuit.jpg',
    publishedAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-10-01T08:00:00.000Z',
  }) as any

  assert.equal(schema['@type'], 'BlogPosting')
  assert.equal(schema.headline, 'eMMC 选型指南')
  assert.equal(schema.description, '按接口、容量与温度等级选择嵌入式存储。')
  assert.equal(schema.url, `${BASE}/blog/emmc-selection`)
  assert.deepEqual(schema.mainEntityOfPage, `${BASE}/blog/emmc-selection`)
  assert.deepEqual(schema.image, [`${BASE}/images/industry/circuit.jpg`])
  assert.equal(schema.datePublished, '2026-09-01T08:00:00.000Z')
  assert.equal(schema.dateModified, '2026-10-01T08:00:00.000Z')
  assert.equal(schema.publisher.name, 'Fundamental')
})

test('articleSchema：外部图片原样保留，缺失日期不编造', () => {
  const schema = articleSchema({
    base: BASE,
    path: '/blog/x',
    headline: 'X',
    image: 'https://cdn.example.com/a.jpg',
  }) as any

  assert.deepEqual(schema.image, ['https://cdn.example.com/a.jpg'])
  assert.equal('datePublished' in schema, false)
  assert.equal('dateModified' in schema, false)
  assert.equal('description' in schema, false)
})

test('itemListSchema：CollectionPage 的 ItemList 顺序与数量一致', () => {
  const schema = itemListSchema({
    base: BASE,
    path: '/products/series/emmc',
    name: 'eMMC 系列',
    items: [
      {name: 'FEMDME032G', path: '/products/emmc-32g'},
      {name: 'FEMDME064G', path: '/products/emmc-64g'},
    ],
  }) as any

  assert.equal(schema['@type'], 'CollectionPage')
  assert.equal(schema.name, 'eMMC 系列')
  assert.equal(schema.url, `${BASE}/products/series/emmc`)
  assert.equal(schema.mainEntity['@type'], 'ItemList')
  assert.equal(schema.mainEntity.numberOfItems, 2)
  assert.deepEqual(
    schema.mainEntity.itemListElement.map((item: any) => [item.position, item.name, item.url]),
    [
      [1, 'FEMDME032G', `${BASE}/products/emmc-32g`],
      [2, 'FEMDME064G', `${BASE}/products/emmc-64g`],
    ],
  )
})

test('faqPageSchema：问题与答案成对，空答案被丢弃而不是输出半条问答', () => {
  const schema = faqPageSchema([
    {question: 'MOQ 是多少？', answer: '标准型号 1K 起订。'},
    {question: '支持定制吗？', answer: '   '},
    {question: '', answer: '没有问题文本'},
  ]) as any

  assert.equal(schema['@type'], 'FAQPage')
  assert.equal(schema.mainEntity.length, 1)
  assert.equal(schema.mainEntity[0]['@type'], 'Question')
  assert.equal(schema.mainEntity[0].name, 'MOQ 是多少？')
  assert.equal(schema.mainEntity[0].acceptedAnswer['@type'], 'Answer')
  assert.equal(schema.mainEntity[0].acceptedAnswer.text, '标准型号 1K 起订。')
})

test('JSON-LD 中的中文与引号序列化后仍是合法 JSON', () => {
  const schema = breadcrumbSchema(BASE, [{name: '产品"中心"', path: '/products'}])
  const parsed = JSON.parse(jsonLD(schema))
  assert.equal(parsed.itemListElement[0].name, '产品"中心"')
})

test('siteSchemaGraph：Organization 带后台联系邮箱，邮箱为空时不输出空字段', () => {
  const previous = process.env.SITE_URL
  process.env.SITE_URL = BASE
  try {
    const graph = siteSchemaGraph({name: '芯存科技', email: 'contact@example.com', locale: 'zh'})
    const organization = (graph?.['@graph'] as Array<{'@type': string; email?: string; url?: string}>).find(
      (node) => node['@type'] === 'Organization',
    )
    assert.equal(organization?.email, 'contact@example.com')
    assert.equal(organization?.url, `${BASE}/`)

    const withoutEmail = siteSchemaGraph({name: '芯存科技', locale: 'zh'})
    const bare = (withoutEmail?.['@graph'] as Array<Record<string, unknown>>).find(
      (node) => node['@type'] === 'Organization',
    )
    assert.ok(!('email' in (bare || {})), '没有真实邮箱时宁可缺字段，也不输出 null 或空串')
  } finally {
    if (previous === undefined) delete process.env.SITE_URL
    else process.env.SITE_URL = previous
  }
})

test('breadcrumbLabels：三种语言都有首页/产品/应用/资讯四档文案', () => {
  assert.deepEqual(breadcrumbLabels('zh'), {home: '首页', products: '产品中心', applications: '应用领域', blog: '博客与技术文章'})
  assert.equal(breadcrumbLabels('en').home, 'Home')
  assert.equal(breadcrumbLabels('vi').home, 'Trang chủ')
  for (const locale of ['zh', 'en', 'vi'] as const) {
    const labels = breadcrumbLabels(locale)
    for (const value of Object.values(labels)) assert.ok(value.trim().length > 0, `${locale} 有空标签`)
  }
})
