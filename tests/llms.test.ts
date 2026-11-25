import test from 'node:test'
import assert from 'node:assert/strict'
import {llmsText, type LlmsSnapshot} from '../lib/llms'

const snapshot: LlmsSnapshot = {
  origin: 'https://www.example.com',
  generatedAt: '2026-10-26T09:30:00.000Z',
  brand: {name: 'IC 芯存科技', summary: '面向工程师的嵌入式存储选型与供应链服务。'},
  series: [
    {
      name: 'eMMC',
      slug: 'emmc',
      summary: '工业级与车规级 eMMC 5.1。',
      models: [
        {name: 'FEMDME032G', slug: 'emmc-32g', modelNumber: 'FEMDME032G-A8A58', capacity: '32GB', temperature: '-40~85°C', interface: 'eMMC 5.1'},
        {name: 'FEMDME064G', slug: 'emmc-64g', modelNumber: 'FEMDME064G-A8A58', capacity: '64GB', temperature: '-40~105°C', interface: 'eMMC 5.1'},
      ],
    },
  ],
  applications: [{title: '智能汽车', slug: 'automotive'}],
  documents: [
    {title: 'eMMC 产品目录', version: '2023Q4', distribution: 'public', url: 'https://cdn.example.com/emmc.pdf'},
    {title: '内部测试报告', version: 'v3', distribution: 'request', url: 'https://cdn.example.com/private.pdf'},
  ],
  pages: [{title: '产品中心', path: '/products'}, {title: '技术资料', path: '/documents'}],
}

test('llms.txt 以品牌名开头，含摘要、更新时间与主要分区', () => {
  const text = llmsText(snapshot)
  assert.ok(text.startsWith('# IC 芯存科技'))
  assert.ok(text.includes('> 面向工程师的嵌入式存储选型与供应链服务。'))
  assert.ok(text.includes('2026-10-26'))
  for (const heading of ['## 产品系列', '## 应用领域', '## 技术资料', '## 主要页面']) {
    assert.ok(text.includes(heading), `缺少 ${heading}`)
  }
  assert.ok(text.includes('eMMC'))
  assert.ok(text.includes('FEMDME032G-A8A58'))
  assert.ok(text.includes('32GB'))
})

test('链接带源站时输出绝对地址，无源站时退回相对路径', () => {
  assert.ok(llmsText(snapshot).includes('https://www.example.com/products'))
  const relative = llmsText({...snapshot, origin: null})
  assert.ok(relative.includes('(/products)'))
  assert.equal(relative.includes('https://www.example.com'), false)
})

test('request 类资料的链接不外泄，只列标题', () => {
  const text = llmsText(snapshot)
  assert.ok(text.includes('eMMC 产品目录'))
  assert.ok(text.includes('https://cdn.example.com/emmc.pdf'))
  assert.ok(text.includes('内部测试报告'))
  assert.equal(text.includes('private.pdf'), false)
})

test('llms.txt 不出现邮箱、电话这类联系方式', () => {
  const text = llmsText({
    ...snapshot,
    brand: {name: 'IC 芯存科技', summary: '联系 sales@example.com 或 13800138000。'},
  })
  assert.equal(/[\w.+-]+@[\w-]+\.[\w.]+/.test(text), false)
  assert.equal(/\b1[3-9]\d{9}\b/.test(text), false)
})

test('系列标题带型号数量，型号行按输入顺序输出', () => {
  const text = llmsText(snapshot)
  assert.ok(text.includes('### eMMC（2 个型号）'))
  assert.ok(text.indexOf('FEMDME032G-A8A58') < text.indexOf('FEMDME064G-A8A58'))
})
