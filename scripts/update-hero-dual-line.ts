/**
 * 首屏第 2 屏：把「双线产品体系」海报接进轮播，并写入三语文案。
 * 只动第 2 屏（index 1）的文案与素材，其它屏与图片保持原状；带基线断言，避免覆盖他人改动。
 * 用法：npx tsx scripts/update-hero-dual-line.ts [--apply]
 */
import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('scratch/hero-dual-line.jpg')
const FILENAME = 'hero-dual-line.jpg'

const ZH = {
  tab: '双线产品',
  tabTitle: '双线产品 · 嵌入式 + 标准存储',
  tabSubtitle: 'FORESEE · H-Flash · 深港双仓',
  titleLine1: '双线协同',
  titleLine2: '嵌入式 + 标准存储',
  titleHighlight: 'FORESEE 嵌入式存储 + H-Flash 标准模组|深港双枢纽，一站式配套采购',
  description:
    '一条线是 FORESEE 嵌入式存储，覆盖 eMMC / UFS / LPDDR / ePOP / SPI NAND；另一条是 H-Flash 标准存储，补齐 SSD / DRAM / 存储卡。深港两地仓储，一站式配套采购。',
  ctaLabel: '查看双线产品',
  ctaHref: '/news',
}

const EN = {
  tab: 'Dual Product Lines',
  tabTitle: 'Dual Lines · Embedded + Standard',
  tabSubtitle: 'FORESEE · H-Flash · Shenzhen & HK',
  titleLine1: 'Two Product Lines',
  titleLine2: 'Embedded + Standard',
  titleHighlight: 'FORESEE embedded + H-Flash modules|One-stop procurement from Shenzhen & Hong Kong',
  description:
    'FORESEE embedded covers eMMC, UFS, LPDDR, ePOP and SPI NAND; H-Flash adds SSD, DRAM and memory cards. Shenzhen and Hong Kong warehousing make both lines one-stop procurement.',
  ctaLabel: 'Explore Both Lines',
  ctaHref: '/news',
}

const VI = {
  tab: 'Hai dòng sản phẩm',
  tabTitle: 'Hai dòng · Nhúng + Tiêu chuẩn',
  tabSubtitle: 'FORESEE · H-Flash · Thâm Quyến & HK',
  titleLine1: 'Hai dòng sản phẩm',
  titleLine2: 'Nhúng + Tiêu chuẩn',
  titleHighlight: 'FORESEE nhúng + H-Flash tiêu chuẩn|Một đầu mối từ Thâm Quyến & Hồng Kông',
  description:
    'FORESEE phủ eMMC, UFS, LPDDR, ePOP, SPI NAND; H-Flash bổ sung SSD, DRAM và thẻ nhớ. Kho Thâm Quyến – Hồng Kông gộp hai dòng vào một đầu mối mua sắm.',
  ctaLabel: 'Xem hai dòng sản phẩm',
  ctaHref: '/news',
}

// 第 2 屏基线：允许穿戴屏旧文案、本脚本上一版文案，以及并行改稿后的穿戴版，保证脚本可重复执行。
const BASELINE: Record<string, string[]> = {
  zh: ['方寸之间', '双线协同'],
  en: ['Ultra-Compact Architecture', 'Two Product Lines', 'Ultra-Compact ePOP'],
  vi: ['Ultra-Compact Architecture', 'Hai dòng sản phẩm', 'ePOP siêu nhỏ gọn'],
}

const docs: Record<string, any> = {}
for (const locale of ['zh', 'en', 'vi']) {
  const doc = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale })) as any
  const hero = doc?.layout?.find((b: any) => b.blockType === 'hero')
  if (!hero) throw new Error(`${locale}: site-builder 中找不到 hero 区块`)
  if (!Array.isArray(hero.slides) || hero.slides.length < 4) {
    throw new Error(`${locale}: 首屏轮播结构异常（slides=${hero.slides?.length}）`)
  }
  if (!BASELINE[locale].includes(hero.slides[1]?.titleLine1)) {
    throw new Error(`${locale}: 第 2 屏基线不符（当前：${hero.slides[1]?.titleLine1}），已中止，避免覆盖其他人正在进行的修改`)
  }
  docs[locale] = doc
}

let media = (
  await p.find({ collection: 'media', where: { filename: { equals: FILENAME } }, limit: 1 })
).docs[0] as any

if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: 'FORESEE 嵌入式存储与 H-Flash 标准存储双线产品矩阵，含 eMMC / UFS / LPDDR / ePOP / SPI NAND 与 SSD / DRAM / 存储卡',
      purpose: 'heroDesktop',
      projectCategory: 'hero',
      projectUsage: '首页首屏第 2 屏背景',
      mediaType: 'image',
      copyright: '厂商公开产品矩阵图（FORESEE / H-Flash），由用户提供',
    },
    filePath: imagePath,
  })
  console.log('media created', media.id, media.filename, media.width, media.height, stat.size)
}
if (!media) console.log('DRY media', { filename: FILENAME, path: imagePath })

function withSlide(g: any, copy: typeof ZH) {
  const layout = g.layout.map((b: any) =>
    b.blockType === 'hero'
      ? { ...b, slides: b.slides.map((s: any, i: number) => (i === 1 ? { ...s, ...copy } : s)) }
      : b,
  )
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  const hero = withSlide(docs.zh, ZH).layout.find((b: any) => b.blockType === 'hero')
  console.log(JSON.stringify({ media: media?.id ?? media?.id ?? 'new', zh: hero.slides[1] }, null, 2))
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

for (const [locale, copy] of [['zh', ZH], ['en', EN], ['vi', VI]] as const) {
  await p.updateGlobal({ slug: 'site-builder', draft: false, locale, data: withSlide(docs[locale], copy) })
}

for (const locale of ['zh', 'en', 'vi']) {
  const check = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale })) as any
  const h = check.layout.find((b: any) => b.blockType === 'hero')
  console.log(
    JSON.stringify({
      locale,
      slides: h.slides.length,
      second: `${h.slides[1].tabTitle}｜${h.slides[1].titleLine1}｜${h.slides[1].titleHighlight}｜${h.slides[1].ctaHref}`,
      first: h.slides[0].titleLine1,
    }),
  )
}
console.log(JSON.stringify({ media: media?.id, filename: media?.filename, url: media?.url }))
process.exit(0)
