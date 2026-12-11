/**
 * 首屏轮播文案优化（中文，写入 site-builder 的 hero 区块）。
 * 只改文案字段，不动海报与图片；带基线断言，避免覆盖他人改动。
 * 用法：npx tsx scripts/update-hero-slides-copy.ts [--apply]
 */
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')
const p = await getPayload({ config })

const apply = process.argv.includes('--apply')

type SlideCopy = {
  tab: string
  tabTitle: string
  tabSubtitle: string
  titleLine1: string
  titleLine2: string
  titleHighlight: string
  ctaLabel?: string
  ctaHref?: string
}

const SLIDES: SlideCopy[] = [
  {
    tab: '合作模式',
    tabTitle: '合作模式 · 亚洲伙伴网络',
    tabSubtitle: '分销 · Design-In · 本地支持',
    titleLine1: '携手亚洲合作伙伴',
    titleLine2: '共建半导体供应链网络',
    titleHighlight: '分销 · Design-In · 本地技术支持|覆盖亚洲主要市场',
    ctaLabel: '洽谈合作',
    ctaHref: '/inquiry',
  },
  {
    tab: '智能穿戴',
    tabTitle: '智能穿戴 · ePOP 三维堆叠',
    tabSubtitle: '省空间 · 微安级待机',
    titleLine1: '方寸之间',
    titleLine2: '澎湃于芯',
    titleHighlight: '三维堆叠 ePOP|最多释放 60% 的 PCB 空间',
  },
  {
    tab: '微型存储',
    tabTitle: '微型存储 · 极小型封装',
    tabSubtitle: '智能指环 · 微型 IoT',
    titleLine1: '微型封装',
    titleLine2: '赋能微界智能',
    titleHighlight: '微安级静态功耗|7×24 连续写入不掉速',
  },
  {
    tab: '智能机顶盒',
    tabTitle: '智能机顶盒 · 全栈存储',
    tabSubtitle: 'eMMC 5.1 · SPI NAND · DDR',
    titleLine1: '全栈存储',
    titleLine2: '支撑 4K 智能视界',
    titleHighlight: 'eMMC 5.1 + SPI NAND + DDR|主流 SoC 全兼容',
  },
]

const doc = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' })) as any
const heroIndex = doc.layout?.findIndex((b: any) => b.blockType === 'hero') ?? -1
if (heroIndex < 0) throw new Error('site-builder 中找不到 hero 区块')
const hero = doc.layout[heroIndex]
if (!hero.slides || hero.slides.length < 4) throw new Error(`首屏轮播结构异常（slides=${hero.slides?.length}）`)
if (!['合作模式', '携手亚洲合作伙伴'].includes(hero.slides[0]?.titleLine1)) {
  throw new Error(`首屏第 1 页基线不符（当前：${hero.slides[0]?.titleLine1}），已中止`)
}

const nextSlides = hero.slides.map((slide: any, i: number) => {
  const copy = SLIDES[i]
  if (!copy) return slide
  return {
    ...slide,
    tab: copy.tab,
    tabTitle: copy.tabTitle,
    tabSubtitle: copy.tabSubtitle,
    titleLine1: copy.titleLine1,
    titleLine2: copy.titleLine2,
    titleHighlight: copy.titleHighlight,
    ...(copy.ctaLabel ? { ctaLabel: copy.ctaLabel } : {}),
    ...(copy.ctaHref ? { ctaHref: copy.ctaHref } : {}),
  }
})

const layout = doc.layout.map((b: any, i: number) =>
  i === heroIndex
    ? {
        ...b,
        title: SLIDES[0].titleLine1,
        subtitle: SLIDES[0].titleLine2,
        titleHighlight: SLIDES[0].titleHighlight,
        buttonLabel: SLIDES[0].ctaLabel,
        buttonURL: SLIDES[0].ctaHref,
        slides: nextSlides,
      }
    : b,
)

if (!apply) {
  console.log(JSON.stringify(nextSlides.map((s: any) => ({ tab: s.tabTitle, l1: s.titleLine1, l2: s.titleLine2, hl: s.titleHighlight, cta: s.ctaLabel })), null, 1))
  console.log('DRY RUN — 加 --apply 才会写入')
  process.exit(0)
}

await p.updateGlobal({ slug: 'site-builder', draft: false, locale: 'zh', data: { ...doc, layout, _status: 'published' } })

const verify = (await p.findGlobal({ slug: 'site-builder', draft: false, depth: 0, locale: 'zh' })) as any
const h = verify.layout.find((b: any) => b.blockType === 'hero')
console.log(JSON.stringify({ btn: h.buttonLabel, url: h.buttonURL, slides: h.slides.map((s: any) => `${s.tabTitle}｜${s.titleLine1}｜${s.titleHighlight}`) }, null, 1))
process.exit(0)

