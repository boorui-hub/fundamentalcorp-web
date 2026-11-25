import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('scratch/hero-industrial-tablet.jpg')

const ZH = {
  tab: '工业平板存储',
  tabTitle: '工业级 eMMC / 宽温 Flash',
  tabSubtitle: '-40°C~+85°C/105°C 宽温工况 & 工业级严选',
  titleLine1: '工业平板与手持终端',
  titleLine2: '专用嵌入式存储芯片方案',
  titleHighlight: '工业级 eMMC 5.1 / UFS 3.1 及高可靠 LPDDR 存储解决方案',
  description: '专为严苛环境下的工业平板、防爆手持机及三防终端打造。具备出色的抗震动耐跌落能力、断电保护机制与严苛宽温特性，保障终端高负荷运行下的数据零丢失与长周期写入寿命。',
  ctaLabel: '查看存储选型表',
  ctaHref: '/products/selection',
  secondaryLabel: '获取报价 / 申请样品',
  secondaryHref: '/inquiry',
}

const EN = {
  tab: 'Industrial Tablets',
  tabTitle: 'Industrial Flash & eMMC',
  tabSubtitle: '-40°C~+85°C/105°C & Wide-Temp Qualified',
  titleLine1: 'High-Reliability Embedded Storage',
  titleLine2: 'for Industrial Tablets & Rugged Handhelds',
  titleHighlight: 'Industrial-Grade eMMC 5.1 / UFS 3.1 & LPDDR4x/5 Solutions',
  description: 'Engineered for industrial tablet PCs, rugged handheld terminals, and smart warehouse devices. Delivering deterministic write endurance, zero-latency high-speed boot, and rock-solid reliability under extreme temperature shifts and continuous multi-task loads.',
  ctaLabel: 'View Storage Specs',
  ctaHref: '/products/selection',
  secondaryLabel: 'Request a Quote / Samples',
  secondaryHref: '/inquiry',
}

const publishedZh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const heroIndex = publishedZh.layout?.findIndex((b: any) => b.blockType === 'hero') ?? -1
if (heroIndex < 0) throw new Error('site-builder 中找不到 hero 区块')
const hero = publishedZh.layout[heroIndex]
if (![ '面向工业现场的', ZH.titleLine1 ].includes(hero.title) || ![ '面向工业现场的', ZH.titleLine1 ].includes(hero.slides?.[0]?.titleLine1)) {
  throw new Error('首屏文案不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-industrial-tablet.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '工业平板与手持终端在智能制造产线运行',
      purpose: 'heroDesktop',
      projectCategory: 'hero',
      projectUsage: '首页首屏背景',
      mediaType: 'image',
      copyright: '用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) {
  const meta = await import('sharp').then(m => m.default(imagePath).metadata())
  console.log('DRY media', { filename: 'hero-industrial-tablet.jpg', width: meta.width, height: meta.height })
}

function withCopy(g: any, copy: typeof ZH, imageId: number | null) {
  const layout = g.layout.map((b: any) => b.blockType === 'hero'
    ? {
        ...b,
        title: copy.titleLine1,
        subtitle: copy.titleLine2,
        titleHighlight: copy.titleHighlight,
        text: copy.description,
        buttonLabel: copy.ctaLabel,
        buttonURL: copy.ctaHref,
        secondaryButtonLabel: copy.secondaryLabel,
        secondaryButtonURL: copy.secondaryHref,
        ...(imageId ? { image: imageId } : {}),
        slides: b.slides.map((s: any, i: number) => i === 0
          ? {
              ...s,
              tab: copy.tab,
              tabTitle: copy.tabTitle,
              tabSubtitle: copy.tabSubtitle,
              titleLine1: copy.titleLine1,
              titleLine2: copy.titleLine2,
              titleHighlight: copy.titleHighlight,
              description: copy.description,
              ctaLabel: copy.ctaLabel,
              ctaHref: copy.ctaHref,
            }
          : s),
      }
    : b)
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  const preview = withCopy(publishedZh, ZH, null)
  const h = preview.layout[heroIndex]
  console.log(JSON.stringify({ image: media?.id ?? 'new', hero: { ...h, image: undefined }, nav: preview.navigation?.length }, null, 2))
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'zh', data: withCopy(publishedZh, ZH, media.id) })

const publishedEn = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'en', data: withCopy(publishedEn, EN, media.id) })

const verifyZh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const verifyEn = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
const hz = verifyZh.layout.find((b: any) => b.blockType === 'hero')
const he = verifyEn.layout.find((b: any) => b.blockType === 'hero')
console.log(JSON.stringify({
  zh: { image: hz.image, title: hz.title, highlight: hz.titleHighlight, slide0: hz.slides?.[0]?.titleLine1, nav: verifyZh.navigation?.length },
  en: { title: he.title, highlight: he.titleHighlight, cta: he.buttonLabel, nav: verifyEn.navigation?.length },
  media: media.id,
}, null, 2))
process.exit(0)
