/**
 * 需要进入 Payload localization 的内容字段（值会存进 <collection>_locales 表，按语言各一行）。
 * 只收「给人读的语言内容」；slug、链接、邮箱、电话、上传、枚举、数字、料号一律不收。
 * 数组子字段用 `父>子` 路径。改这里 = 改 schema：改完要迁移并重新生成 payload-types.ts。
 */
export const LOCALIZED_CONTENT_FIELDS: Record<string, string[]> = {
  series: ['name', 'summary', 'description', 'note', 'specRowsHeading',
    'advantages>text', 'features>title', 'features>description', 'applications>label', 'platforms>name', 'tableColumns>label'],
  products: ['name', 'tagline', 'description', 'seoTitle', 'seoDescription',
    'capacity', 'interface', 'temperature', 'package', 'nandFlash', 'protocol', 'voltage', 'dimensions', 'bitWidth', 'dataRate'],
  applications: ['title', 'eyebrow', 'headline', 'description', 'needs>title', 'needs>description',
    'intro', 'faq>question', 'faq>answer', 'ctaBody', 'seoTitle', 'metaDescription'],
  documents: ['title', 'summary', 'changeLog'],
  posts: ['title', 'summary', 'content'],
  media: ['alt'],
  'global:site-settings': ['applicationsDescription', 'technologyHeading', 'technologyDescription',
    'processHeading', 'processTitle1', 'processBody1', 'processTitle2', 'processBody2', 'processTitle3', 'processBody3',
    'insightsHeading', 'heroTitleLine1', 'heroTitleLine2', 'heroTitleHighlight', 'heroDescription',
    'heroCtaLabel', 'heroSecondaryCtaLabel', 'productsHeading', 'applicationsHeading', 'ctaHeading',
    'aboutTitle', 'aboutDescription', 'brandName', 'tagline', 'address',
    'heroSlides>tab', 'heroSlides>tabTitle', 'heroSlides>tabSubtitle', 'heroSlides>titleLine1',
    'heroSlides>titleLine2', 'heroSlides>titleHighlight', 'heroSlides>description', 'heroSlides>ctaLabel'],
  'global:site-builder': ['layout>title', 'layout>subtitle', 'layout>titleHighlight', 'layout>text',
    'layout>buttonLabel', 'layout>secondaryButtonLabel', 'layout>marqueeText', 'layout>formGoal',
    'layout>slides>tab', 'layout>slides>tabTitle', 'layout>slides>tabSubtitle', 'layout>slides>titleLine1',
    'layout>slides>titleLine2', 'layout>slides>titleHighlight', 'layout>slides>description', 'layout>slides>ctaLabel',
    'layout>features>badge', 'layout>features>title', 'layout>features>description',
    'navigation>label', 'navigation>children>label', 'seoTitle', 'seoDescription', 'seoKeywords'],
}

type AnyField = { name?: string; defaultValue?: unknown; fields?: unknown[]; blocks?: { fields?: unknown[] }[]; tabs?: { name?: string; fields?: unknown[] }[]; localized?: boolean }
type FieldHost = { slug?: string; fields?: unknown[] }

const mark = (fields: unknown[], prefix: string | undefined, wanted: Set<string>, slug: string, hit: Set<string>) => {
  for (const raw of fields) {
    if (!raw || typeof raw !== 'object') continue
    const field = raw as AnyField
    const path = field.name ? (prefix ? `${prefix}>${field.name}` : field.name) : prefix
    if (path && wanted.has(path)) {
      field.localized = true
      // Payload 读取时用 defaultValue 补缺失语种，中文默认值会漏进英/越文页面。
      delete field.defaultValue
      hit.add(`${slug}:${path}`)
    }
    // 匿名 tabs / row / group 不产生路径层级，直接沿用上层前缀继续往下找。
    if (Array.isArray(field.fields)) mark(field.fields, path, wanted, slug, hit)
    if (Array.isArray(field.tabs)) for (const tab of field.tabs) if (Array.isArray(tab?.fields)) mark(tab.fields, tab.name ? (path ? `${path}>${tab.name}` : tab.name) : path, wanted, slug, hit)
    if (Array.isArray(field.blocks)) for (const block of field.blocks) if (Array.isArray(block?.fields)) mark(block.fields, path, wanted, slug, hit)
  }
}

/** 在 buildConfig 之后执行：给清单里的字段打 localized 标记。返回命中的 `集合:字段路径`，供脚本核对清单有没有写错名字。 */
export function applyLocalizedContentFields(config: { collections?: FieldHost[]; globals?: FieldHost[] }): string[] {
  const hit = new Set<string>()
  for (const collection of config.collections ?? []) {
    const slug = collection.slug
    const wanted = slug ? LOCALIZED_CONTENT_FIELDS[slug] : undefined
    if (!slug || !wanted || !Array.isArray(collection.fields)) continue
    mark(collection.fields, undefined, new Set(wanted), slug, hit)
  }
  for (const global of config.globals ?? []) {
    const key = global.slug ? `global:${global.slug}` : undefined
    const wanted = key ? LOCALIZED_CONTENT_FIELDS[key] : undefined
    if (!key || !wanted || !Array.isArray(global.fields)) continue
    mark(global.fields, undefined, new Set(wanted), key, hit)
  }
  return [...hit]
}
