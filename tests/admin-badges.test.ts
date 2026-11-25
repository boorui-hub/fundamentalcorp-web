import assert from 'node:assert/strict'
import {test} from 'node:test'
import {productBadges} from '../lib/admin-badges'

test('状态药丸：草稿灰、已发布绿，取值只有这两档', () => {
  assert.deepEqual(productBadges({publicationStatus: 'draft'}), [{label: '草稿', tone: 'grey'}])
  assert.deepEqual(productBadges({publicationStatus: 'published'}), [{label: '已发布', tone: 'green'}])
  /* 空值不能显示成「已发布」——列表宁可显示草稿。 */
  assert.deepEqual(productBadges({publicationStatus: null}), [{label: '草稿', tone: 'grey'}])
})

test('示例数据是独立标记，会和发布状态同时挂出来', () => {
  assert.deepEqual(productBadges({publicationStatus: 'published', isSample: true}), [
    {label: '已发布', tone: 'green'},
    {label: '示例数据', tone: 'blue'},
  ])
  assert.deepEqual(productBadges({publicationStatus: 'draft', isSample: false}), [{label: '草稿', tone: 'grey'}])
})
