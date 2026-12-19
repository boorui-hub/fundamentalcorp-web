import nextEnv from '@next/env'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const sharp = (await import('sharp')).default
const { checkImageAny } = await import('../lib/media-specs')

/* 用户 2026-12-19 要求：首页 #technology 架构蓝图面板的配图换成新的封装分解图。
   新图由用户提供（1080×810，右下角带「豆包 AI 生成」水印）：裁掉底部 60px 去掉水印，
   左右各裁 40px 回到 4:3，再以 Lanczos 放大到规格下限 1600×1200，存为 scratch/tech-chip-exploded-v3.jpg。
   与行业轮播不同，这里必须原地替换 media 36 的文件：`siteSettings` 的 `heroPoster`
   指向 media 29（circuit.jpg，2000×1333），本身就不满足 heroDesktop 的 16:9，
   字段级校验会拒绝这份全局文档的任何一次保存，所以 technology_poster_id 改不动。
   换文件不动外键，并保持 purpose 为 technologyWide，让媒体库自己按规格把关。 */
const MEDIA_ID = 36
const src = path.resolve('scratch/tech-chip-exploded-v3.jpg')
const ALT: Record<string, string> = {
  zh: '存储芯片封装爆炸视图：外壳、裸片堆叠、基板与焊球阵列四层结构',
  en: 'Exploded view of a memory chip package: lid, die stack, substrate and solder-ball grid array',
  vi: 'Ảnh bóc tách vỏ chip bộ nhớ: nắp, chồng die, đế và mảng bi hàn',
}

const p = await getPayload({ config })
const apply = process.argv.includes('--apply')
const md5 = async (file: string) => createHash('md5').update(await fs.readFile(file)).digest('hex')

const meta = await sharp(src).metadata()
if (!meta.width || !meta.height) throw new Error('无法读取待替换图片尺寸')
const spec = checkImageAny(['technology', 'technologyWide'], meta.width, meta.height)
if (spec !== true) throw new Error(`源图不满足 technologyPoster 的允许规格，写库也会被拒：${spec}`)
const srcStat = await fs.stat(src)
console.log('source', {
  file: path.basename(src),
  width: meta.width,
  height: meta.height,
  ratio: (meta.width / meta.height).toFixed(3),
  bytes: srcStat.size,
  md5: await md5(src),
})

const media = (await p.findByID({ collection: 'media', id: MEDIA_ID, depth: 0 })) as any
console.log('before', {
  id: media.id,
  filename: media.filename,
  width: media.width,
  height: media.height,
  purpose: media.purpose,
  url: media.url,
})
if (media.filename === path.basename(src)) throw new Error('新旧文件名相同，浏览器会继续命中旧缓存')

const settings = (await p.findGlobal({ slug: 'site-settings', depth: 1 })) as any
const poster = typeof settings.technologyPoster === 'object' ? settings.technologyPoster : null
if (poster?.id !== MEDIA_ID) throw new Error(`siteSettings.technologyPoster 当前不是 media ${MEDIA_ID}（实际 ${poster?.id}），先确认再改`)

if (!apply) {
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

const updated = (await p.update({
  collection: 'media',
  id: MEDIA_ID,
  locale: 'zh',
  data: {
    purpose: 'technologyWide',
    projectUsage: '首页 #technology 架构蓝图面板配图（用户提供，裁去右下角水印后按 4:3 放大至 1600×1200）',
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
  purpose: updated.purpose,
  resolution: updated.resolution,
  aspectRatio: updated.aspectRatio,
  url: updated.url,
})
if (updated.filename === media.filename) throw new Error('文件名未变化，浏览器会继续命中旧缓存')

for (const locale of ['en', 'vi']) {
  await p.update({ collection: 'media', id: MEDIA_ID, locale, data: { alt: ALT[locale] } })
}
for (const locale of ['zh', 'en', 'vi']) {
  const row = (await p.findByID({ collection: 'media', id: MEDIA_ID, locale, depth: 0 })) as any
  console.log('alt', locale, row.alt)
}

const onDisk = path.resolve('public/media', updated.filename)
const diskMeta = await sharp(onDisk).metadata()
if (diskMeta.width !== meta.width || diskMeta.height !== meta.height) throw new Error('磁盘文件与源图尺寸不一致，替换未生效')
if ((await fs.stat(onDisk)).size !== srcStat.size) throw new Error('磁盘文件与源图字节数不一致')
if ((await md5(onDisk)) !== await md5(src)) throw new Error('磁盘文件与源图 md5 不一致，发生了二次编码')

const after = (await p.findGlobal({ slug: 'site-settings', depth: 1 })) as any
const afterPoster = typeof after.technologyPoster === 'object' ? after.technologyPoster : null
console.log('siteSettings.technologyPoster ->', afterPoster?.id, afterPoster?.url)
if (afterPoster?.id !== MEDIA_ID || afterPoster?.filename !== updated.filename) throw new Error('全局设置未读到新文件')
process.exit(0)
