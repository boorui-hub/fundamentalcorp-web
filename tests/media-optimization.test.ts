import {test} from 'node:test'
import assert from 'node:assert/strict'
import {describeOptimization, formatBytes, planImageOptimization} from '../lib/media-optimization'

test('a 4K 16:9 master is scaled down to the hero spec, not up', () => {
  const plan = planImageOptimization({width: 3840, height: 2160, mimeType: 'image/jpeg'}, 'heroDesktop')
  assert.deepEqual(plan.resize, {width: 1920, height: 1080})
  assert.equal(plan.format, 'webp')
})

test('purpose-aware scaling keeps both sides at or above the spec', () => {
  // 2:1 原图：按 max(1920/2400, 1080/1200) 缩放，命中规格同时保持原比例
  const plan = planImageOptimization({width: 2400, height: 1200, mimeType: 'image/jpeg'}, 'heroDesktop')
  assert.deepEqual(plan.resize, {width: 2160, height: 1080})
})

test('smaller-than-spec images are never upscaled', () => {
  const plan = planImageOptimization({width: 1280, height: 720, mimeType: 'image/jpeg'}, 'heroDesktop')
  assert.equal(plan.resize, null)
})

test('legacy assets are capped at 2560px on the longest edge', () => {
  assert.deepEqual(
    planImageOptimization({width: 4000, height: 3000, mimeType: 'image/jpeg'}, 'legacy').resize,
    {width: 2560, height: 1920}
  )
  assert.equal(planImageOptimization({width: 1600, height: 900, mimeType: 'image/jpeg'}, null).resize, null)
})

test('graphics and transparent assets keep a higher quality than photos', () => {
  const photo = planImageOptimization({width: 100, height: 100, mimeType: 'image/jpeg'}, 'legacy')
  const png = planImageOptimization({width: 100, height: 100, mimeType: 'image/png'}, 'legacy')
  const alpha = planImageOptimization({width: 100, height: 100, mimeType: 'image/png', hasAlpha: true}, 'legacy')
  assert.equal(photo.quality, 82)
  assert.equal(png.quality, 88)
  assert.equal(alpha.quality, 90)
  assert.ok(png.quality > photo.quality && alpha.quality > png.quality)
})

test('formatBytes switches units at KB and MB', () => {
  assert.equal(formatBytes(512), '512 B')
  assert.equal(formatBytes(2048), '2.0 KB')
  assert.equal(formatBytes(5 * 1024 * 1024), '5.00 MB')
  assert.equal(formatBytes(undefined), '—')
})

test('describeOptimization reports dimensions, format, size and savings', () => {
  const text = describeOptimization(
    {width: 3840, height: 2160, filesize: 1258291, mimeType: 'image/jpeg'},
    {width: 1920, height: 1080, filesize: 184320, mimeType: 'image/webp'}
  )
  assert.match(text, /3840 × 2160 → 1920 × 1080/)
  assert.match(text, /JPG → WEBP/)
  assert.match(text, /1\.20 MB → 180\.0 KB/)
  assert.match(text, /省 85%/)
})

test('describeOptimization falls back to placeholders when metadata is missing', () => {
  const text = describeOptimization({}, {})
  assert.match(text, /尺寸未知 → 尺寸未知/)
  assert.match(text, /未知格式 → 未知格式/)
  assert.match(text, /— → —/)
})
