import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const sharp = (await import('sharp')).default

const p = await getPayload({ config })
const apply = process.argv.includes('--apply')
const src = path.resolve('scratch/hero-set-top-box.jpg')

const meta = await sharp(src).metadata()
if (!meta.width || !meta.height) throw new Error('无法读取待替换图片尺寸')
console.log('source', { path: src, width: meta.width, height: meta.height, ratio: (meta.width / meta.height).toFixed(3), bytes: (await fs.stat(src)).size })

const found = await p.find({ collection: 'media', where: { filename: { in: ['hero-set-top-box.jpg', 'hero-set-top-box-1.jpg'] } }, limit: 5 })
const media = found.docs[0] as any
if (!media) throw new Error('未找到机顶盒首屏媒体记录')
console.log('before', { id: media.id, filename: media.filename, width: media.width, height: media.height, filesize: media.filesize, aspectRatio: media.aspectRatio, url: media.url })

if (!apply) {
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

const updated = await p.update({
  collection: 'media',
  id: media.id,
  data: { purpose: 'heroDesktopWide', projectUsage: '首页首屏第 4 屏背景（用户提供原图直出，宽幅 2.36:1）' },
  filePath: src,
}) as any
console.log('after', { id: updated.id, filename: updated.filename, width: updated.width, height: updated.height, filesize: updated.filesize, aspectRatio: updated.aspectRatio, resolution: updated.resolution, url: updated.url })

const onDisk = await sharp(path.resolve('public/media', updated.filename)).metadata()
console.log('onDisk', updated.filename, `${onDisk.width}x${onDisk.height}`)
if (onDisk.width !== meta.width || onDisk.height !== meta.height) throw new Error('磁盘文件与源图尺寸不一致，替换未生效')
process.exit(0)
