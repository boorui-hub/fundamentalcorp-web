import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('scratch/hero-wearable-epop.jpg')

const ZH = {
  tab: '智能穿戴',
  tabTitle: '智能穿戴 · ePOP 封装',
  tabSubtitle: '3D 堆叠 · 微安级待机',
  titleLine1: '方寸之间',
  titleLine2: '澎湃于芯',
  titleHighlight: '新一代旗舰智能穿戴 · 高集成 ePOP 嵌入式存储方案',
  description: '打破穿戴设备的尺寸与功耗极限。通过高度集成的 ePOP（Embedded Package on Package）3D 立体堆叠封装技术，将高性能 eMMC/UFS 与 LPDDR 存储核心垂直集成于微米级架构之上，为紧凑的主板释放高达 60% 的宝贵空间，留给更大容量的电池与高精度生物传感器。超低静态功耗设计配合毫秒级瞬时唤醒，为专业级健康监测、独立蜂窝通信与流畅交互提供坚实后盾。',
  ctaLabel: '查看 ePOP 规格书与选型指南',
  ctaHref: '/products/series/epop',
}

const EN = {
  tab: 'Wearable ePOP',
  tabTitle: 'Wearable ePOP · 3D Stacked',
  tabSubtitle: 'µA Standby & High-Speed I/O',
  titleLine1: 'Ultra-Compact Architecture',
  titleLine2: 'Limitless Potential',
  titleHighlight: 'Next-Gen Flagship Wearables · Highly Integrated ePOP Storage',
  description: 'Break through the size and power limits of wearable devices. Our highly integrated ePOP (Embedded Package on Package) 3D stacked packaging vertically integrates high-performance eMMC/UFS and LPDDR storage cores in a micron-scale architecture, freeing up to 60% of valuable PCB space for larger batteries and high-precision biometric sensors. Ultra-low quiescent power and millisecond instant wake-up provide a solid foundation for professional-grade health monitoring, standalone cellular connectivity, and fluid interaction.',
  ctaLabel: 'View ePOP Specs & Selection Guide',
  ctaHref: '/products/series/epop',
}

const zh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const zhHero = zh.layout?.find((b: any) => b.blockType === 'hero')
if (zhHero?.slides?.[0]?.titleLine1 !== '工业平板与手持终端' || zhHero?.slides?.[1]?.titleLine1 !== '全场景智能车规存储') {
  throw new Error('中文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}
const en = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
const enHero = en.layout?.find((b: any) => b.blockType === 'hero')
if (enHero?.slides?.[1]?.titleLine1 !== 'Full-scenario smart automotive storage') {
  throw new Error('英文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-wearable-epop.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '户外岩石上的智能手表，展示 ePOP 高集成穿戴存储应用',
      purpose: 'heroDesktop',
      projectCategory: 'hero',
      projectUsage: '首页首屏第 2 屏背景',
      mediaType: 'image',
      copyright: '用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) {
  console.log('DRY media', { filename: 'hero-wearable-epop.jpg', path: imagePath })
}

function withSlide(g: any, copy: typeof ZH) {
  const layout = g.layout.map((b: any) => b.blockType === 'hero'
    ? {
        ...b,
        slides: b.slides.map((s: any, i: number) => i === 1 ? { ...s, ...copy } : s),
      }
    : b)
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  console.log(JSON.stringify({
    media: media?.id ?? 'new',
    zh: withSlide(zh, ZH).layout.find((b: any) => b.blockType === 'hero').slides[1],
    en: withSlide(en, EN).layout.find((b: any) => b.blockType === 'hero').slides[1],
  }, null, 2))
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'zh', data: withSlide(zh, ZH) })
await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'en', data: withSlide(en, EN) })

const checkZh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const checkEn = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
const hz = checkZh.layout.find((b: any) => b.blockType === 'hero')
const he = checkEn.layout.find((b: any) => b.blockType === 'hero')
console.log(JSON.stringify({
  zh: { first: hz.slides?.[0]?.titleLine1, second: hz.slides?.[1]?.titleLine1, cta: hz.slides?.[1]?.ctaHref },
  en: { second: he.slides?.[1]?.titleLine1, cta: he.slides?.[1]?.ctaHref },
  media: media.id,
}, null, 2))
process.exit(0)
