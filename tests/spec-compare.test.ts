import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compareSpecs, type CompareInput, type Verdict} from '../lib/spec-compare'
import {compareCopy} from '../lib/compare-copy'

const part = (overrides: Partial<CompareInput> = {}): CompareInput => ({
  modelNumber: 'F35SQA002G-WWT',
  name: 'F35SQA002G-WWT',
  category: 'SPI NAND',
  href: '/products/f35sqa002g-wwt',
  specs: {
    capacity: '2Gbit',
    interface: 'SPI x1/x2/x4 (Standard / Dual / Quad)',
    protocol: 'SPI NAND',
    temperature: '-40°C ~ +85°C (Tc)',
    package: 'WSON8',
    voltage: '3.3V',
    dimensions: '8mm × 6mm',
    dataRate: '104MHz',
    nandFlash: 'SLC',
  },
  ...overrides,
})

const verdict = (result: ReturnType<typeof compareSpecs>, key: string): Verdict =>
  result.fields.find((f) => f.key === key)!.verdict

test('同规格逐字段 match，差异字段 differs，缺值字段 unknown（不判等）', () => {
  const a = part()
  const b = part()
  const result = compareSpecs(a, b)
  assert.equal(result.ruleVersion.length > 0, true)
  assert.equal(verdict(result, 'capacity'), 'match')
  assert.equal(verdict(result, 'temperature'), 'match')
  assert.equal(verdict(result, 'package'), 'match')

  const diff = compareSpecs(a, part({specs: {...a.specs, capacity: '4Gbit', voltage: '1.8V'}}))
  assert.equal(verdict(diff, 'capacity'), 'differs')
  assert.equal(verdict(diff, 'voltage'), 'differs')

  const unknown = compareSpecs(a, part({specs: {...a.specs, voltage: ''}}))
  assert.equal(verdict(unknown, 'voltage'), 'unknown')
})

test('容量/温度/电压按规范值比较，排版差异不造成 differs', () => {
  const a = part()
  /* 2Gbit = 256MB；256Mb（小写 b）是 32MB，单位不同不能判等。 */
  const b = part({specs: {...a.specs, capacity: '256MB', temperature: '-40~85°C', voltage: '1.8 V'}})
  const result = compareSpecs(a, b)
  assert.equal(verdict(result, 'capacity'), 'match')
  assert.equal(verdict(result, 'temperature'), 'match')
  assert.equal(verdict(result, 'voltage'), 'differs') // 3.3V vs 1.8V

  const unitTrap = compareSpecs(a, part({specs: {...a.specs, capacity: '256Mb'}}))
  assert.equal(verdict(unitTrap, 'capacity'), 'differs')
})

test('不同品类直接给出 categoryDiffers 警告，仍展示逐字段', () => {
  const a = part()
  const b = part({category: 'eMMC'})
  const result = compareSpecs(a, b)
  assert.equal(result.categoryDiffers, true)
  assert.equal(verdict(result, 'package'), 'match') // 封装同值仍是 match，品类差异由 categoryDiffers 单独提示
})

test('依据说明含规则版本与未知字段清单，不含禁用词', () => {
  const a = part()
  const b = part({specs: {...a.specs, voltage: ''}})
  const result = compareSpecs(a, b)
  assert.equal(result.ruleVersion, 'spec-compare-2026-12-15')
  assert.ok(result.basis.length > 0)
  assert.ok(result.basis.some((line) => line.includes('voltage')))
  const text = JSON.stringify(result)
  for (const word of ['兼容', '替代', 'drop-in', '百分比', '即插即用']) {
    assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, `输出不应含 ${word}`)
  }
})

test('同料号对比全部 match（未知字段仍 unknown）', () => {
  const a = part({specs: {...part().specs, dimensions: ''}})
  const result = compareSpecs(a, a)
  assert.equal(result.fields.every((f) => f.verdict === 'match' || f.verdict === 'unknown'), true)
  assert.equal(verdict(result, 'dimensions'), 'unknown')
})

const CJK = /[\u4e00-\u9fff]/

test('默认语言为 en，字段标签与判定依据输出英文且不含中文', () => {
  const a = part()
  const result = compareSpecs(a, part({specs: {...a.specs, voltage: ''}}))
  assert.equal(result.fields.find((f) => f.key === 'capacity')?.label, 'Capacity')
  assert.equal(result.fields.find((f) => f.key === 'nandFlash')?.label, 'NAND type')
  assert.equal(result.fields.length, 9)
  assert.ok(result.basis.some((line) => line.includes('Rule version')))
  assert.ok(result.basis.some((line) => line.includes('Unknown fields') && line.includes('voltage')))
  assert.equal(CJK.test(JSON.stringify(result)), false, 'en 输出不应含中文')
})

test('zh 输出完整中文标签与判定依据', () => {
  const a = part()
  const result = compareSpecs(a, part({specs: {...a.specs, voltage: ''}}), 'zh')
  assert.equal(result.fields.find((f) => f.key === 'capacity')?.label, '容量')
  assert.equal(result.fields.find((f) => f.key === 'nandFlash')?.label, '介质类型')
  assert.equal(result.fields.length, 9)
  assert.ok(result.basis.some((line) => line.includes('规则版本') && line.includes('spec-compare-2026-12-15')))
  assert.ok(result.basis.some((line) => line.includes('未知字段') && line.includes('voltage')))
})

test('vi 未翻译文案回退 en，禁止回退中文', () => {
  const a = part()
  const result = compareSpecs(a, part({specs: {...a.specs, voltage: ''}}), 'vi')
  const en = compareSpecs(a, part({specs: {...a.specs, voltage: ''}}), 'en')
  assert.deepEqual(result, en)
  assert.equal(CJK.test(JSON.stringify(result)), false, 'vi 回退 en 时不应含中文')
  const vi = compareCopy('vi')
  const enCopy = compareCopy('en')
  assert.deepEqual(vi, enCopy)
  assert.equal(CJK.test(JSON.stringify(vi)), false, 'vi 页面文案回退 en 时不应含中文')
})

test('三语页面文案不含禁用词，模板占位符齐全', () => {
  for (const locale of ['en', 'zh', 'vi'] as const) {
    const copy = compareCopy(locale)
    const text = JSON.stringify(copy)
    for (const word of ['兼容', '替代', 'drop-in', '百分比', '即插即用']) {
      assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, `${locale} 文案不应含 ${word}`)
    }
    for (const key of Object.keys(copy.fieldLabels)) {
      assert.ok(copy.fieldLabels[key].trim().length > 0, `${locale} 字段标签 ${key} 不应为空`)
    }
    assert.ok(copy.subtitle.includes('{version}'), `${locale} 副标题应含版本占位符`)
    assert.ok(copy.basisTitle.includes('{version}'), `${locale} 依据标题应含版本占位符`)
    assert.ok(copy.errorMissingModels.includes('{models}'), `${locale} 错误文案应含料号占位符`)
    assert.ok(copy.apiMissingModels.includes('{models}'), `${locale} API 错误文案应含料号占位符`)
    assert.ok(copy.viewProductPage.includes('{model}'), `${locale} 产品页链接应含料号占位符`)
  }
})
