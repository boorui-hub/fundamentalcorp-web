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
  assert.ok(properties['Quality Certification'].includes('IATF 16949'))
  assert.ok(properties['Environmental Compliance'].includes('RoHS & REACH'))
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
