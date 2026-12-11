// 预生成 CMS 媒体图的 WebP 变体，供 lib/cloudflare-image-loader.ts 直接指向静态资源。
// Worker 运行时没有 sharp，也不该为每个请求做图片处理；这里在构建期一次性算好。
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const mediaDir = path.join(root, 'public', 'media')
const outDir = path.join(mediaDir, 'variants')
const manifestFile = path.join(root, 'lib', 'media-variants.json')

const WIDTHS = [480, 768, 1200, 1600, 2400]
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp'])

const manifest = {}
const keep = new Set()

if (existsSync(mediaDir)) {
  await fs.mkdir(outDir, { recursive: true })
  const entries = await fs.readdir(mediaDir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const ext = path.extname(entry.name).toLowerCase()
    if (!IMAGE_EXT.has(ext)) continue

    const file = path.join(mediaDir, entry.name)
    const meta = await sharp(file).metadata()
    // 动图（如站点在用的多帧 WebP）重编码会只剩首帧，必须跳过。
    if (!meta.width || !meta.height || (meta.pages ?? 1) > 1) continue

    const widths = WIDTHS.filter(width => width <= meta.width)
    if (!widths.length) widths.push(meta.width)

    const graphic = ext === '.png' || ext === '.webp'
    const quality = graphic ? (meta.hasAlpha ? 90 : 88) : 80
    const base = entry.name.replace(/\.[^./\\]+$/, '')

    for (const width of widths) {
      const name = `${base}-${width}.webp`
      keep.add(name)
      await sharp(file)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 4, smartSubsample: true })
        .toFile(path.join(outDir, name))
    }
    manifest[entry.name] = { width: meta.width, variants: widths }
  }

  for (const name of await fs.readdir(outDir)) {
    if (!keep.has(name)) await fs.rm(path.join(outDir, name))
  }
}

await fs.writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)

const total = Object.values(manifest).reduce((sum, item) => sum + item.variants.length, 0)
console.log(`Built ${total} media variants for ${Object.keys(manifest).length} images`)
