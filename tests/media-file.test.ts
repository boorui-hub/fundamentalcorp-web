import assert from 'node:assert/strict'
import test from 'node:test'
import { mediaCacheControl, mediaContentType, resolveMediaPath } from '../lib/media-file'

test('媒体路径只允许 public/media 内的相对路径', () => {
  assert.equal(resolveMediaPath(['hero-industrial-tablet.jpg']), 'hero-industrial-tablet.jpg')
  assert.equal(resolveMediaPath(['sub', 'a.png']), 'sub/a.png')
  assert.equal(resolveMediaPath([]), null)
  assert.equal(resolveMediaPath(['..', 'secret']), null)
  assert.equal(resolveMediaPath(['a', '..', '..', 'etc', 'passwd']), null)
  assert.equal(resolveMediaPath(['a\\b.png']), null)
  assert.equal(resolveMediaPath(['/abs.png']), null)
  assert.equal(resolveMediaPath(['a\0.png']), null)
})

test('媒体 Content-Type 按扩展名判定且大小写不敏感', () => {
  assert.equal(mediaContentType('a.jpg'), 'image/jpeg')
  assert.equal(mediaContentType('a.JPEG'), 'image/jpeg')
  assert.equal(mediaContentType('a.png'), 'image/png')
  assert.equal(mediaContentType('a.webp'), 'image/webp')
  assert.equal(mediaContentType('a.mp4'), 'video/mp4')
  assert.equal(mediaContentType('a.bin'), 'application/octet-stream')
  assert.equal(mediaContentType('noext'), 'application/octet-stream')
})

test('带版本号的媒体地址可永久缓存，其余地址强缓存一天并后台刷新', () => {
  assert.equal(
    mediaCacheControl(new URL('https://example.com/api/media/file/hero.jpg?v=20261209-1')),
    'public, max-age=31536000, immutable',
  )
  assert.equal(
    mediaCacheControl(new URL('https://example.com/api/media/file/hero.jpg')),
    'public, max-age=86400, stale-while-revalidate=604800',
  )
})