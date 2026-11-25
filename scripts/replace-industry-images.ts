import nextEnv from '@next/env'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const sharp = (await import('sharp')).default
const { checkImage } = await import('../lib/media-specs')

// 首页行业轮播各屏配图：新建媒体记录后重新挂到对应 applications，
// 不原地覆盖 media 29（circuit.jpg）——它同时是首屏第 1 屏的海报。
// alt 是本地化字段（media: ['alt']），必须逐语种写；只写默认语种会让中文站回落到英文说明。
const TARGETS = [
  { slug: 'ai-edge', file: 'scratch/industry-ai-edge-robot.jpg', purpose: 'sceneCard', alt: { zh: '人形机器人与四足机器人在实验车间协同调试', en: 'Humanoid and quadruped robots cooperating in a robotics lab' }, usage: '行业解决方案 · 人工智能（首页轮播第 11 屏）' },
  { slug: 'security', file: 'scratch/industry-security-surveillance.jpg', purpose: 'sceneCardWide', alt: { zh: '厂区走廊枪机监控与 FORESEE eMMC / MicroSD 存储卡', en: 'Factory-corridor bullet camera with FORESEE eMMC / MicroSD storage' }, usage: '行业解决方案 · 安防监控（首页轮播第 9 屏，超宽原图右对齐裁切）' },
  { slug: 'consumer', file: 'scratch/industry-feature-device-pos.jpg', purpose: 'sceneCard', alt: { zh: 'POS 收银终端与手持数据采集器围绕 SPI NAND 芯片组网', en: 'POS terminals and handheld collectors built around SPI NAND' }, usage: '行业解决方案 · 功能设备（首页轮播第 2 屏）' },
  { slug: 'smart-car', file: 'scratch/industry-automotive-hbm.jpg', purpose: 'sceneCard', alt: { zh: '智能座舱仪表台、中控屏与车载内存芯片', en: 'Smart cockpit dashboard, centre display and an in-vehicle memory chip' }, usage: '行业解决方案 · 车载应用（首页轮播第 10 屏）' },
]

const p = await getPayload({ config })
const apply = process.argv.includes('--apply')

const md5 = async (file: string) => createHash('md5').update(await fs.readFile(file)).digest('hex')
const sameFile = async (a: string, b: string) => {
  try {
    return (await md5(a)) === (await md5(b))
  } catch {
    return false
  }
}

for (const target of TARGETS) {
  const src = path.resolve(target.file)
  const meta = await sharp(src).metadata()
  if (!meta.width || !meta.height) throw new Error(`${target.file} 无法读取尺寸`)
  const app = (await p.find({ collection: 'applications', where: { slug: { equals: target.slug } }, limit: 1 })).docs[0] as any
  if (!app) throw new Error(`未找到 applications/${target.slug}`)
  const current = typeof app.image === 'object' && app.image ? app.image : null
  const hero = typeof app.heroImage === 'object' && app.heroImage ? app.heroImage : null
  console.log(target.slug, {
    from: current ? `${current.filename} (${current.width}x${current.height})` : '(无)',
    to: `${path.basename(src)} (${meta.width}x${meta.height}, ${target.purpose})`,
    hero: hero ? `${hero.filename} (${hero.width}x${hero.height})` : '(无)',
  })
  if (!apply) continue

  const filename = path.basename(src)
  let existing = (await p.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })).docs[0] as any
  // Payload 对同名重传会追加 -1/-2 后缀（applications_image_id 的 FK 是 ON DELETE SET NULL，删了不会伤到文档）。
  // 一旦文件名被改写过就重建，保证脚本可反复运行而不产生 industry-xxx-2.jpg 这样的副本。
  if (existing) {
    const onDisk = path.resolve('public/media', existing.filename)
    const identical = await sameFile(onDisk, src)
    if (!identical || existing.filename !== filename) {
      await p.delete({ collection: 'media', id: existing.id })
      existing = null
    }
  }
  const media = existing
    ? await p.update({ collection: 'media', id: existing.id, data: { purpose: target.purpose, projectUsage: target.usage } })
    : await p.create({ collection: 'media', data: { alt: target.alt.zh, purpose: target.purpose, projectUsage: target.usage, projectCategory: 'applications' }, filePath: src })
  for (const locale of ['zh', 'en'] as const) {
    await p.update({ collection: 'media', id: (media as any).id, locale, data: { alt: target.alt[locale] } })
  }

  const data: Record<string, unknown> = { image: (media as any).id }
  // 早期把 media 29（1.5:1 的 circuit.jpg）同时挂成 heroImage，本身就不满足 sceneHero 的 16:9，
  // 字段校验会拒绝该文档的任何一次保存。清空后详情页回落到 fallbackImage——同一张内置图，视觉不变。
  if (hero && hero.purpose && hero.purpose !== 'legacy' && checkImage('sceneHero', hero.width || 0, hero.height || 0) !== true) {
    data.heroImage = null
    console.log('  heroImage 清空:', `${hero.filename} (${hero.width}x${hero.height}) 不符合 sceneHero`)
  }
  await p.update({ collection: 'applications', id: app.id, data })
  const onDisk = await sharp(path.resolve('public/media', (media as any).filename)).metadata()
  if (onDisk.width !== meta.width || onDisk.height !== meta.height) throw new Error(`${filename} 磁盘文件与源图尺寸不一致`)
  console.log('  ->', (media as any).id, (media as any).url)
}

if (!apply) console.log('DRY RUN — 加 --apply 才会写入')
process.exit(0)
