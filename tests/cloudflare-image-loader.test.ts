import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import cloudflareImageLoader, { resolveMediaVariant, type MediaVariantManifest } from '../lib/cloudflare-image-loader'
import mediaVariants from '../lib/media-variants.json'

const manifest = mediaVariants as MediaVariantManifest

test('CMS 媒体命中预生成变体时按宽度选最小够用档位', () => {
  const fake: MediaVariantManifest = { 'hero-industrial-tablet.jpg': { width: 2064, variants: [480, 768, 1200, 1600] } }
  assert.equal(resolveMediaVariant('/api/media/file/hero-industrial-tablet.jpg?v=20261209-1', 750, fake), '/media/variants/hero-industrial-tablet-768.webp')
  assert.equal(resolveMediaVariant('/api/media/file/hero-industrial-tablet.jpg', 1200, fake), '/media/variants/hero-industrial-tablet-1200.webp')
  assert.equal(resolveMediaVariant('/api/media/file/hero-industrial-tablet.jpg', 3840, fake), '/media/variants/hero-industrial-tablet-1600.webp')
  assert.equal(
    cloudflareImageLoader({ src: '/api/media/file/hero-industrial-tablet.jpg?v=20261209-1', width: 1080, quality: 75 }),
    '/media/variants/hero-industrial-tablet-1200.webp',
  )
})

test('未生成变体的 CMS 媒体保持原地址，避免指向不存在的静态文件', () => {
  const fake: MediaVariantManifest = {}
  assert.equal(resolveMediaVariant('/api/media/file/just-uploaded.jpg', 750, fake), null)
  assert.equal(
    cloudflareImageLoader({ src: '/api/media/file/just-uploaded.jpg?v=20261209-1', width: 750, quality: 75 }),
    '/api/media/file/just-uploaded.jpg?v=20261209-1',
  )
  assert.equal(resolveMediaVariant('/images/industry/circuit.jpg', 750, fake), null)
})

test('其他本地与远程图片继续使用 Next 图片优化器', () => {
  assert.equal(
    cloudflareImageLoader({ src: '/images/industry/circuit.jpg', width: 750, quality: 80 }),
    '/_next/image?url=%2Fimages%2Findustry%2Fcircuit.jpg&w=750&q=80',
  )
  assert.equal(
    cloudflareImageLoader({ src: 'https://cdn.example.com/hero.jpg', width: 1200 }),
    '/_next/image?url=https%3A%2F%2Fcdn.example.com%2Fhero.jpg&w=1200&q=75',
  )
})

test('变体清单里的每个档位都在磁盘上真实存在', () => {
  for (const [name, entry] of Object.entries(manifest)) {
    const base = name.replace(/\.[^./\\]+$/, '')
    assert.ok(entry.variants.length > 0, `${name} 至少要有一个变体`)
    assert.deepEqual([...entry.variants].sort((a, b) => a - b), entry.variants, `${name} 的档位应升序`)
    for (const width of entry.variants) {
      assert.ok(width <= entry.width, `${name} 的 ${width} 档位不应超过原图宽度 ${entry.width}`)
      assert.ok(
        existsSync(path.join(process.cwd(), 'public', 'media', 'variants', `${base}-${width}.webp`)),
        `${name} 的 ${width} 档位文件缺失，请重新运行 npm run media:variants`,
      )
    }
  }
})
