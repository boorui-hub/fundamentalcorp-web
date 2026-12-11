/**
 * 首页首屏手机封面（合作模式竖版）入库脚本。
 * 说明：site-settings 的图片字段有尺寸校验，而库里历史值 heroPoster/socialImage 指向
 * circuit.jpg（2000×1333，purpose=heroDesktop，比例不符），导致整份 site-settings 无法通过
 * validate 保存。因此本脚本只负责创建 media，外键用一条 SQL 写入：
 *   update site_settings set hero_mobile_poster_id = <media.id>, updated_at = now() where id = 1;
 */import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('.runtime/upload/hero-partnership-mobile.jpg')

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-partnership-mobile.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '竖版：亚洲地图光点连线与商务握手、城市天际线、存储芯片',
      purpose: 'heroMobile',
      projectCategory: 'hero',
      projectUsage: '首页首屏手机封面',
      mediaType: 'image',
      copyright: '用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) {
  const meta = await import('sharp').then((m) => m.default(imagePath).metadata())
  console.log('DRY media', { filename: 'hero-partnership-mobile.jpg', width: meta.width, height: meta.height })
}

const settings = (await p.findGlobal({ slug: 'site-settings', draft: false, depth: 0 })) as any
const current = typeof settings.heroMobilePoster === 'object' && settings.heroMobilePoster ? settings.heroMobilePoster.filename : settings.heroMobilePoster

if (!apply) {
  console.log('DRY settings.heroMobilePoster 当前 =', current, '→ 将设为', media?.id ?? '(new)')
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

await p.updateGlobal({ slug: 'site-settings', draft: false, data: { heroMobilePoster: media.id } })

const verify = (await p.findGlobal({ slug: 'site-settings', draft: false, depth: 1 })) as any
const v = verify.heroMobilePoster
console.log(
  JSON.stringify(
    {
      heroMobilePoster: { id: v?.id, filename: v?.filename, url: v?.url, size: `${v?.width}x${v?.height}` },
      heroPoster: typeof verify.heroPoster === 'object' ? verify.heroPoster?.filename : verify.heroPoster,
    },
    null,
    2,
  ),
)
process.exit(0)

