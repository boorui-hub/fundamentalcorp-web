import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('scratch/hero-wearable-ring.jpg')

const ZH = {
  tab: '微型存储',
  tabTitle: '智能指环 · 微型封装',
  tabSubtitle: 'ePOP / BGA eMMC / SPI NAND',
  titleLine1: '微型封装',
  titleLine2: '赋能微界智能',
  titleHighlight: '超微型嵌入式存储解决方案 · 智能穿戴与微型IoT核心动力',
  description: '专为智能指环、穿戴设备及超紧凑硬件打造的超低功耗、高集成度存储芯片。在微米级的空间限制下，为智能指环与轻量化穿戴设备释放极致潜能。我们提供涵盖 ePOP、超微型 BGA eMMC 以及超低功耗 SPI NAND/NOR Flash 的全栈嵌入式存储解决方案。依托先进的 3D 芯片堆叠与微型封装工艺，将控制器与存储颗粒无缝集成于极紧凑的封装内，显著缩减 PCB 占用面积。具备微安级（μA）超低静态功耗与微秒级瞬时唤醒特性，为连续多维健康监测、连续传感器数据采集（HRV/SpO2/EDA）及本地加密算法提供稳定、耐久且兼具高能效比的底层存储支撑。',
  ctaLabel: '查看微型存储选型指南',
  ctaHref: '/products/selection',
}

const EN = {
  tab: 'Micro Storage',
  tabTitle: 'Smart Ring · Micro Packaging',
  tabSubtitle: 'ePOP / BGA eMMC / SPI NAND',
  titleLine1: 'Micro-Engineered Storage',
  titleLine2: 'for Next-Gen Wearables',
  titleHighlight: 'Ultra-Compact Embedded Storage Solutions for Smart Wearables & Micro-IoT',
  description: 'Engineered for smart rings, advanced hearables, and compact form factors with ultra-low standby power and high-density 3D integration. Delivering uncompromising performance and density to the world’s most compact wearable form factors. Our portfolio—spanning ultra-low-power ePOP, miniature BGA eMMC, and high-reliability SPI NAND/NOR Flash—is engineered to fit extreme PCB constraints without sacrificing capacity or endurance. Utilizing advanced 3D packaging and multi-chip stacking technologies, our embedded memory solutions optimize board space by up to 50% while operating on ultra-low micro-amp (µA) standby power. Designed to empower uninterrupted multi-sensor bio-logging, real-time edge processing, and extended battery cycles for next-generation smart rings and IoT innovations.',
  ctaLabel: 'View Wearable Spec Guide',
  ctaHref: '/products/selection',
}

const zh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const zhHero = zh.layout?.find((b: any) => b.blockType === 'hero')
if (zhHero?.slides?.[0]?.titleLine1 !== '工业平板与手持终端' || zhHero?.slides?.[1]?.titleLine1 !== '方寸之间' || zhHero?.slides?.[2]?.titleLine1 !== '高集成度微型闪存') {
  throw new Error('中文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}
const en = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
const enHero = en.layout?.find((b: any) => b.blockType === 'hero')
if (enHero?.slides?.[2]?.titleLine1 !== 'Highly integrated micro flash') {
  throw new Error('英文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-wearable-ring.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '展台上的智能指环，展示超微型 ePOP 与 BGA 嵌入式存储应用',
      purpose: 'heroDesktop',
      projectCategory: 'hero',
      projectUsage: '首页首屏第 3 屏背景',
      mediaType: 'image',
      copyright: '用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) {
  console.log('DRY media', { filename: 'hero-wearable-ring.jpg', path: imagePath })
}

function withSlide(g: any, copy: typeof ZH) {
  const layout = g.layout.map((b: any) => b.blockType === 'hero'
    ? {
        ...b,
        slides: b.slides.map((s: any, i: number) => i === 2 ? { ...s, ...copy } : s),
      }
    : b)
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  console.log(JSON.stringify({
    media: media?.id ?? 'new',
    zh: withSlide(zh, ZH).layout.find((b: any) => b.blockType === 'hero').slides[2],
    en: withSlide(en, EN).layout.find((b: any) => b.blockType === 'hero').slides[2],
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
  zh: { third: hz.slides?.[2]?.titleLine1, cta: hz.slides?.[2]?.ctaHref },
  en: { third: he.slides?.[2]?.titleLine1, cta: he.slides?.[2]?.ctaHref },
  media: media.id,
}, null, 2))
process.exit(0)
