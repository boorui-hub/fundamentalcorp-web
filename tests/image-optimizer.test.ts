import {test} from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {optimizeImage} from '../lib/image-optimizer'

// 确定性噪声：保证压缩前后体积差距稳定，不依赖真实素材。
function noise(width: number, height: number, channels: 3 | 4) {
  const buffer = Buffer.alloc(width * height * channels)
  let seed = 123456789
  for (let i = 0; i < buffer.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    buffer[i] = seed & 0xff
  }
  return buffer
}

async function jpeg(width: number, height: number) {
  return sharp(noise(width, height, 3), {raw: {width, height, channels: 3}}).jpeg({quality: 92}).toBuffer()
}

test('a 16:9 master is resized to the hero spec, converted to WebP and shrunk', async () => {
  const buffer = await jpeg(2000, 1125)
  const result = await optimizeImage({
    buffer,
    name: 'Hero Master.JPG',
    mimetype: 'image/jpeg',
    purpose: 'heroDesktop'
  })
  assert.equal(result.changed, true)
  assert.equal(result.resized, true)
  assert.equal(result.converted, true)
  assert.equal(result.mimetype, 'image/webp')
  assert.equal(result.name, 'Hero Master.webp')
  assert.equal(result.width, 1920)
  assert.equal(result.height, 1080)
  assert.ok(result.bytes < result.originalBytes)
  assert.equal(result.originalMimeType, 'image/jpeg')
})

test('the purpose decides the target box instead of a fixed size', async () => {
  const buffer = await jpeg(2000, 1125)
  const result = await optimizeImage({
    buffer,
    name: 'card.jpg',
    mimetype: 'image/jpeg',
    purpose: 'sceneCard'
  })
  assert.equal(result.changed, true)
  assert.equal(result.width, 1600)
  assert.equal(result.height, 900)
})

test('images below the spec are left at their own size (no upscaling)', async () => {
  const buffer = await jpeg(800, 600)
  const result = await optimizeImage({
    buffer,
    name: 'small.jpg',
    mimetype: 'image/jpeg',
    purpose: 'product'
  })
  assert.equal(result.width, 800)
  assert.equal(result.height, 600)
  assert.ok(result.bytes <= result.originalBytes)
})

test('transparent PNG graphics keep transparency through the WebP conversion', async () => {
  const width = 1400
  const height = 1400
  const pixels = Buffer.alloc(width * height * 4)
  for (let i = 0; i < width * height; i++) {
    const x = i % width
    const y = Math.floor(i / width)
    pixels[i * 4] = (x * 7) & 0xff
    pixels[i * 4 + 1] = (y * 5) & 0xff
    pixels[i * 4 + 2] = (x + y) & 0xff
    pixels[i * 4 + 3] = x < width / 2 ? 0 : 255
  }
  const buffer = await sharp(pixels, {raw: {width, height, channels: 4}}).png().toBuffer()
  const result = await optimizeImage({
    buffer,
    name: 'logo.png',
    mimetype: 'image/png',
    purpose: 'product'
  })
  assert.equal(result.changed, true)
  assert.equal(result.width, 1200)
  assert.equal(result.height, 1200)
  const meta = await sharp(result.buffer).metadata()
  assert.equal(meta.format, 'webp')
  assert.equal(meta.hasAlpha, true)
})

test('animated WebP assets are passed through instead of being flattened', async () => {
  const {readFile} = await import('node:fs/promises')
  const buffer = await readFile('public/media/sy.webp')
  const result = await optimizeImage({
    buffer,
    name: 'sy.webp',
    mimetype: 'image/webp',
    purpose: 'heroDesktop'
  })
  assert.equal(result.changed, false)
  assert.equal(result.buffer, buffer)
  assert.equal(result.name, 'sy.webp')
  assert.equal(result.width, 640)
})

test('EXIF-rotated photos are measured by their displayed orientation', async () => {
  const buffer = await sharp(noise(1500, 2000, 3), {raw: {width: 1500, height: 2000, channels: 3}})
    .jpeg({quality: 92})
    .withMetadata({orientation: 6})
    .toBuffer()
  const result = await optimizeImage({
    buffer,
    name: 'portrait.jpg',
    mimetype: 'image/jpeg',
    purpose: 'heroDesktop'
  })
  // 原图 1500×2000 + EXIF 6 => 显示 2000×1500；按 16:9 目标缩到 1920×1440
  assert.equal(result.changed, true)
  assert.equal(result.width, 1920)
  assert.equal(result.height, 1440)
  const meta = await sharp(result.buffer).metadata()
  assert.equal(meta.width, 1920)
  assert.equal(meta.height, 1440)
})
