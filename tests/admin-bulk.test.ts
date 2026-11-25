import assert from 'node:assert/strict'
import {test} from 'node:test'
import {bulkStatusData, bulkTargets, bulkUpdateUrl, summarizeBulk} from '../lib/admin-bulk'

test('批量发布/下架写的就是发布状态字段，取值与集合的 select 一致', () => {
  assert.deepEqual(bulkStatusData('publish'), {publicationStatus: 'published'})
  assert.deepEqual(bulkStatusData('unpublish'), {publicationStatus: 'draft'})
})

/* 契约变更说明：原先断言 where[in][id]，2026-10-24 用真实请求验证发现 Payload 的查询解析器
   会把它当成字段路径 in.id 直接 400；正确形状与后台原生批量一致，是 where[id][in]。
   同时补上 limit：REST 列表默认只回 10 行，勾选更多行时读回来的状态会缺。 */
test('批量 URL 带 where[id][in] 与放开分页上限，服务端仍逐行跑校验', () => {
  const url = decodeURIComponent(bulkUpdateUrl('products', {ids: [7, 12, 305]}))
  assert.equal(url, '/api/products?depth=0&limit=3&where[id][in]=7,12,305')
  assert.throws(() => bulkUpdateUrl('products', {ids: []}), /至少一行/)
})

test('「全选全部」沿用列表当前筛选，且不把分页参数带进写请求', () => {
  const listParams = new URLSearchParams('where[category][equals]=emmc&where[published][not_equals]=x&page=3&limit=25&sort=-updatedAt')
  const url = decodeURIComponent(bulkUpdateUrl('products', {where: listParams}))
  assert.equal(url, '/api/products?depth=0&where[category][equals]=emmc&where[published][not_equals]=x')
})

test('已经是目标状态的行不再发一次写请求', () => {
  const rows = [
    {publicationStatus: 'draft'},
    {publicationStatus: 'published'},
    {publicationStatus: null},
  ]
  assert.equal(bulkTargets(rows, 'publish').length, 2)
  assert.equal(bulkTargets(rows, 'unpublish').length, 1)
})

test('结果汇总原样带回服务端拒绝原因，不静默吞掉', () => {
  const summary = summarizeBulk({
    docs: [{id: 7}, {id: 12}],
    errors: [
      {id: 305, message: '正式型号发布前必须填写型号、系列、参数并确认参数。'},
      {id: 306, message: '   '},
    ],
  })
  assert.equal(summary.ok, 2)
  assert.equal(summary.failed, 2)
  assert.equal(summary.failures[0], '正式型号发布前必须填写型号、系列、参数并确认参数。')
  assert.equal(summary.failures[1], '第 306 行未成功')
  assert.deepEqual(summarizeBulk({}), {ok: 0, failed: 0, failures: []})
})
