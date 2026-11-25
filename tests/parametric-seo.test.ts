import test from 'node:test'
import assert from 'node:assert/strict'
import { productSchema, jsonLD } from '../lib/seo'
import type { Product } from '../payload-types'

test('productSchema generates comprehensive Schema.org/Product markup for Googlebot', () => {
  const mockProduct: Product = {
    id: 1,
    name: 'Industrial eMMC 5.1 Storage',
    slug: 'emmc',
    category: 'eMMC',
    tagline: 'High-reliability embedded storage',
    description: 'Engineered for extreme automotive and industrial environments.',
    capacity: '32GB',
    interface: 'eMMC 5.1 (JESD84-B51)',
    temperature: '-40°C ~ +85°C',
    package: 'FBGA 153 Ball',
    isSample: false,
    publicationStatus: 'published',
    updatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  }

  const schema = productSchema(mockProduct) as any

  assert.equal(schema['@context'], 'https://schema.org')
  assert.equal(schema['@type'], 'Product')
  assert.equal(schema.brand?.name, 'FORESEE')
  assert.equal(schema.manufacturer?.name, 'Longsys (江波龙)')
  assert.equal(schema.mpn, 'FEMDME032G-A8A58')
  assert.equal(schema.category, 'Hardware > Storage > Flash Memory > eMMC')
  assert.ok(schema.offers)
  assert.equal(schema.offers.availability, 'https://schema.org/InStock')
  
  // 验证 additionalProperty 关键指标
  assert.ok(Array.isArray(schema.additionalProperty))
  const properties = Object.fromEntries(schema.additionalProperty.map((p: any) => [p.name, p.value]))
  assert.ok(properties['Interface / Protocol'].includes('eMMC 5.1'))
  assert.ok(properties['Operating Temperature'].includes('-40°C'))
  /* 契约变更（2026-11-24）：JSON-LD 会直接进 Google 抓取，站内没有证书原件时
     「Quality Certification / Environmental Compliance」两条等于替运营主体作虚假陈述
     （AGENTS.md 第 4 节），因此 schema 只允许输出可按型号核对的参数。
     原来断言这两条存在，现在断言它们不存在且任何属性值都不写成认证结论。 */
  assert.equal(properties['Quality Certification'], undefined)
  assert.equal(properties['Environmental Compliance'], undefined)
  for (const [name, value] of Object.entries(properties)) {
    assert.doesNotMatch(String(value), /IATF 16949|ISO 9001|AEC-Q100|RoHS|REACH|Qualified|Certified/i, `${name} 不得写认证结论`)
  }
})

test('jsonLD safely encodes XSS injection vectors in schema markup', () => {
  const dangerousPayload = {
    name: '</script><script>alert("hack")</script>',
    description: '<img src=x onerror=alert(1)>'
  }
  const serialized = jsonLD(dangerousPayload)
  assert.equal(serialized.includes('<script>'), false)
  assert.equal(serialized.includes('</script>'), false)
  assert.ok(serialized.includes('\\u003c'))
})
