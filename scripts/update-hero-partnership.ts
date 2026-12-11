import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import path from 'node:path'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')
const imagePath = path.resolve('.runtime/upload/hero-partnership.jpg')

const ZH = {
  tab: '合作模式',
  tabTitle: '亚洲合作伙伴网络',
  tabSubtitle: '渠道分销 / Design-In / 联合开发',
  titleLine1: '合作模式',
  titleLine2: '携手亚洲合作伙伴，共建半导体供应链网络',
  titleHighlight: '覆盖亚洲的分销、Design-In 与本地技术支持网络',
  description:
    '我们与亚洲各地的分销商、方案设计公司与整机厂商建立长期合作，把参考设计、样品支持、本地备货与工程升级通道整合为清晰的合作路径，帮助客户缩短 Design-In 周期，也让供应计划更可预期。',
  ctaLabel: '了解合作模式',
  ctaHref: '/partnership',
  secondaryLabel: '洽谈合作',
  secondaryHref: '/inquiry',
}

const EN = {
  tab: 'Partnership Models',
  tabTitle: 'Asia Partner Network',
  tabSubtitle: 'Distribution / Design-In / Joint Development',
  titleLine1: 'Partnership Models',
  titleLine2: 'The Asia Semiconductor Supply Chain, Together',
  titleHighlight: 'Distribution, Design-In and Local Support Across Asia',
  description:
    'We build long-term partnerships with distributors, design houses and OEMs across Asia — combining reference designs, sample support, local inventory and direct engineering escalation into clear partnership paths that shorten design-in cycles and make supply planning predictable.',
  ctaLabel: 'Explore Partnership Models',
  ctaHref: '/partnership',
  secondaryLabel: 'Talk to Our Team',
  secondaryHref: '/inquiry',
}

const publishedZh = await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' }) as any
const heroIndex = publishedZh.layout?.findIndex((b: any) => b.blockType === 'hero') ?? -1
if (heroIndex < 0) throw new Error('site-builder 中找不到 hero 区块')
const hero = publishedZh.layout[heroIndex]

const BASELINE = ['工业平板与手持终端', '面向工业现场的', ZH.titleLine1, EN.titleLine1]
if (!BASELINE.includes(hero.slides?.[0]?.titleLine1)) {
  throw new Error(`首屏文案不是预期基线（当前：${hero.slides?.[0]?.titleLine1}），已中止，避免覆盖其他人正在进行的修改`)
}
if (!hero.slides || hero.slides.length < 4) {
  throw new Error(`首屏轮播结构异常（slides=${hero.slides?.length}），已中止`)
}

let media = (await p.find({ collection: 'media', where: { filename: { equals: 'hero-partnership.jpg' } }, limit: 1 })).docs[0] as any
if (!media && apply) {
  const stat = await fs.stat(imagePath)
  media = await p.create({
    collection: 'media',
    data: {
      alt: '亚洲合作伙伴握手，背景为亚洲地图光点连线与城市天际线、存储芯片',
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
  const meta = await import('sharp').then((m) => m.default(imagePath).metadata())
  console.log('DRY media', { filename: 'hero-partnership.jpg', width: meta.width, height: meta.height })
}

function withCopy(g: any, copy: typeof ZH, imageId: number | null) {
  const layout = g.layout.map((b: any) =>
    b.blockType === 'hero'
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
          slides: b.slides.map((s: any, i: number) =>
            i === 0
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
              : s,
          ),
        }
      : b,
  )
  return { ...g, layout, _status: 'published' }
}

if (!apply) {
  const preview = withCopy(publishedZh, ZH, null)
  const h = preview.layout[heroIndex]
  console.log(
    JSON.stringify(
      { image: media?.id ?? 'new', hero: { ...h, image: undefined, slides: h.slides.map((s: any) => ({ tab: s.tab, l1: s.titleLine1, l2: s.titleLine2 })) } },
      null,
      2,
    ),
  )
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'zh', data: withCopy(publishedZh, ZH, media.id) })

const publishedEn = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' })) as any
await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'en', data: withCopy(publishedEn, EN, media.id) })

const verifyZh = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' })) as any
const verifyEn = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'en' })) as any
const hz = verifyZh.layout.find((b: any) => b.blockType === 'hero')
const he = verifyEn.layout.find((b: any) => b.blockType === 'hero')
console.log(
  JSON.stringify(
    {
      zh: { image: hz.image, title: hz.title, l2: hz.subtitle, slide0: hz.slides?.[0]?.titleLine1, slides: hz.slides?.length },
      en: { title: he.title, l2: he.subtitle, highlight: he.titleHighlight, cta: he.buttonLabel, slides: he.slides?.length },
      media: media.id,
    },
    null,
    2,
  ),
)
process.exit(0)

