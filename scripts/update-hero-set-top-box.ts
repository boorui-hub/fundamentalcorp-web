import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('scratch/hero-set-top-box.jpg')

const ZH = {
  tab: '智能机顶盒',
  tabTitle: '智慧家庭 · 机顶盒存储',
  tabSubtitle: 'eMMC 5.1 / SPI NAND / DDR3L·DDR4',
  titleLine1: '智能机顶盒',
  titleLine2: '全栈存储方案',
  titleHighlight: 'Android TV 系统盘 · IPTV 启动盘 · 低延迟运行内存',
  description: '面向运行 Android TV 或定制作业系统、需安装 App 与本地缓存的智能机顶盒：FORESEE eMMC 5.1 以 8–64GB 容量承载系统与数据，支持 LDPC 纠错与掉电保护；基础型 Linux / 直播 IPTV 盒子采用 SPI / Parallel NAND 完成启动与码流缓存；DDR3L / DDR4 提供低延迟运行内存，兼容晶晨、海思、瑞芯微、全志等主流 SoC 平台。',
  ctaLabel: '查看机顶盒存储选型',
  ctaHref: '/products/selection',
}

const EN = {
  tab: 'Smart STB',
  tabTitle: 'Smart STB · Full-Stack Storage',
  tabSubtitle: 'eMMC 5.1 / SPI NAND / DDR3L·DDR4',
  titleLine1: 'Full-Stack Storage',
  titleLine2: 'for Smart Set-Top Boxes',
  titleHighlight: 'Android TV System Drive · IPTV Boot Flash · Low-Latency DRAM',
  description: 'Built for Android TV and custom-OS set-top boxes running apps with local caches: FORESEE eMMC 5.1 provides 8–64GB of reliable system storage with LDPC ECC and power-loss protection. Entry Linux/IPTV boxes pair SPI or Parallel NAND for boot and stream buffering, while DDR3L/DDR4 delivers low-latency working memory across Amlogic, HiSilicon, Rockchip and Allwinner SoC platforms.',
  ctaLabel: 'View STB Storage Selection',
  ctaHref: '/products/selection',
}

const zh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const zhHero = zh.layout?.find((b: any) => b.blockType === 'hero')
if (zhHero?.slides?.[0]?.titleLine1 !== '工业平板与手持终端' || zhHero?.slides?.[1]?.titleLine1 !== '方寸之间' || zhHero?.slides?.[2]?.titleLine1 !== '微型封装' || zhHero?.slides?.[3]?.titleLine1 !== '面向 AI 算力与大模型') {
  throw new Error('中文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}
const en = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' }) as any
const enHero = en.layout?.find((b: any) => b.blockType === 'hero')
if (enHero?.slides?.[3]?.titleLine1 !== 'For AI computing and large models') {
  throw new Error('英文首屏不是预期基线，已中止，避免覆盖其他人正在进行的修改')
}

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-set-top-box.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '客厅中的 4K 智能机顶盒与电视，展示 FORESEE eMMC 5.1 机顶盒存储应用',
      purpose: 'heroDesktop',
      projectCategory: 'hero',
      projectUsage: '首页首屏第 4 屏背景',
      mediaType: 'image',
      copyright: '用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) {
  console.log('DRY media', { filename: 'hero-set-top-box.jpg', path: imagePath })
}

function withSlide(g: any, copy: typeof ZH) {
  const layout = g.layout.map((b: any) => b.blockType === 'hero'
    ? {
        ...b,
        slides: b.slides.map((s: any, i: number) => i === 3 ? { ...s, ...copy } : s),
      }
    : b)
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  console.log(JSON.stringify({
    media: media?.id ?? 'new',
    zh: withSlide(zh, ZH).layout.find((b: any) => b.blockType === 'hero').slides[3],
    en: withSlide(en, EN).layout.find((b: any) => b.blockType === 'hero').slides[3],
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
  zh: { fourth: hz.slides?.[3]?.titleLine1, cta: hz.slides?.[3]?.ctaHref },
  en: { fourth: he.slides?.[3]?.titleLine1, cta: he.slides?.[3]?.ctaHref },
  media: media.id,
}, null, 2))
process.exit(0)
