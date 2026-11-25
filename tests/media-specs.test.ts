import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checkImage, checkImageAny, imageRequirement} from '../lib/media-specs'

test('a card image must match the 4:3 card spec', () => {
  assert.equal(checkImage('sceneCard', 1200, 900), true)
  assert.match(String(checkImage('sceneCard', 3904, 1088)), /图片比例不符/)
})

test('the wide banner spec accepts the user-supplied 3.6:1 surveillance master', () => {
  assert.equal(checkImage('sceneCardWide', 3904, 1088), true)
  assert.match(String(checkImage('sceneCardWide', 2400, 1792)), /分辨率不足/)
})

test('checkImageAny passes when the media matches any one allowed spec', () => {
  const specs = ['sceneCard', 'sceneCardWide'] as const
  assert.equal(checkImageAny([...specs], 2400, 1792), true)
  assert.equal(checkImageAny([...specs], 3904, 1088), true)
})

test('checkImageAny rejects media that matches none of the allowed specs', () => {
  const rejected = checkImageAny(['sceneCard', 'sceneCardWide'], 1200, 630)
  assert.notEqual(rejected, true)
  assert.match(String(rejected), /图片不符合任一允许规格/)
  assert.ok(String(rejected).includes(imageRequirement('sceneCard')))
  assert.ok(String(rejected).includes(imageRequirement('sceneCardWide')))
})

test('a single-spec allow-list keeps the exact wording of checkImage', () => {
  assert.equal(checkImageAny(['sceneCard'], 1200, 900), true)
  assert.equal(checkImageAny(['sceneCard'], 3904, 1088), checkImage('sceneCard', 3904, 1088))
})

test('the blueprint panel accepts a 4:3 landscape master alongside the square spec', () => {
  assert.equal(checkImage('technologyWide', 2400, 1792), true)
  assert.equal(checkImageAny(['technology', 'technologyWide'], 2400, 1792), true)
  // 旧素材是 3:2：两条规格都不命中，这正是它只能标 legacy 绕过校验的原因。
  assert.match(String(checkImageAny(['technology', 'technologyWide'], 1536, 1024)), /图片不符合任一允许规格/)
})
