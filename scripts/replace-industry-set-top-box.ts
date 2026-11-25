import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const sharp = (await import('sharp')).default

const p = await getPayload({ config })
const apply = process.argv.includes('--apply')
const src = path.resolve('scratch/set-top-box-foresee.jpg')

/* 用户 2026-10-23 要求：行业方案轮播第 07 屏「智慧终端」配图换成 FORESEE 客厅原图。
   这里只能原地替换 media id 26 的文件：applications.image 字段会按媒体像素校验比例，
   2.36:1 不在 ['sceneCard','sceneCardWide'] 内，新建记录再挂上去会被拒；而 FK 指向的
   记录一旦删除就置空，无法再挂回。文件名改掉即可让 URL 变化，绕开媒体响应无缓存头的坑。 */
const ALT: Record<string, string> = {
  zh: '客厅电视柜上的 4K 智能机顶盒与电视界面，标注 FORESEE eMMC 5.1 机顶盒存储应用',
  en: 'A 4K set-top box and living-room TV interface annotated with FORESEE eMMC 5.1 storage for STB / OTT',
  vi: 'Đầu thu 4K trên kệ tivi phòng khách, chú thích lưu trữ FORESEE eMMC 5.1 cho STB / OTT',
}

const meta = await sharp(src).metadata()
if (!meta.width || !meta.height) throw new Error('无法读取待替换图片尺寸')
const srcStat = await fs.stat(src)
console.log('source', {
  path: src,
  width: meta.width,
  height: meta.height,
  ratio: (meta.width / meta.height).toFixed(3),
  bytes: srcStat.size,
})

const found = await p.find({ collection: 'media', where: { filename: { like: 'set-top-box%' } }, limit: 10 })
const media = found.docs.find((d: any) => d.id === 26) as any
if (!media) throw new Error('未找到行业轮播机顶盒媒体记录（id 26）')
console.log('before', {
  id: media.id,
  filename: media.filename,
  width: media.width,
  height: media.height,
  filesize: media.filesize,
  purpose: media.purpose,
  url: media.url,
})

if (!apply) {
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

const updated = (await p.update({
  collection: 'media',
  id: media.id,
  locale: 'zh',
  data: {
    purpose: 'heroDesktopWide',
    projectUsage: '行业解决方案轮播第 07 屏「智慧终端」配图（用户提供原图直出，宽幅 2.36:1）',
    copyright: '用户提供',
    alt: ALT.zh,
  },
  filePath: src,
})) as any
console.log('after', {
  id: updated.id,
  filename: updated.filename,
  width: updated.width,
  height: updated.height,
  filesize: updated.filesize,
  aspectRatio: updated.aspectRatio,
  resolution: updated.resolution,
  url: updated.url,
})

if (updated.filename === media.filename) throw new Error('文件名未变化，浏览器会继续命中旧缓存')

for (const locale of ['en', 'vi']) {
  await p.update({ collection: 'media', id: media.id, locale, data: { alt: ALT[locale] } })
}
for (const locale of ['zh', 'en', 'vi']) {
  const row = (await p.findByID({ collection: 'media', id: media.id, locale, depth: 0 })) as any
  console.log('alt', locale, row.alt)
}

const onDisk = await sharp(path.resolve('public/media', updated.filename)).metadata()
console.log('onDisk', updated.filename, `${onDisk.width}x${onDisk.height}`)
if (onDisk.width !== meta.width || onDisk.height !== meta.height) throw new Error('磁盘文件与源图尺寸不一致，替换未生效')
const diskStat = await fs.stat(path.resolve('public/media', updated.filename))
if (diskStat.size !== srcStat.size) throw new Error('磁盘文件与源图字节数不一致')
process.exit(0)
