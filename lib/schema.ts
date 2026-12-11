/* 结构化数据的构建器：零依赖、纯函数，服务端与客户端组件都能引用。
   放到独立文件的原因：客户端模板（FAQ 区）也要渲染 JSON-LD，
   而 lib/seo.ts 依赖 next/headers（读 locale），不能被客户端组件拉进包。 */

export type BreadcrumbItem = {name: string; path: string}

const absolute = (base: string, path: string) =>
  path.startsWith('http://') || path.startsWith('https://') ? path : base + (path.startsWith('/') ? path : `/${path}`)

const clean = (value: string | null | undefined) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

export function breadcrumbSchema(base: string, items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(base, item.path),
    })),
  }
}

export type ArticleInput = {
  base: string
  path: string
  headline: string
  description?: string | null
  image?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  authorName?: string
}

export function articleSchema(input: ArticleInput) {
  const url = absolute(input.base, input.path)
  const authorName = input.authorName || 'Fundamental'
  const description = clean(input.description)
  const published = clean(input.publishedAt)
  const updated = clean(input.updatedAt)
  const image = clean(input.image)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.headline,
    ...(description ? {description} : {}),
    url,
    mainEntityOfPage: url,
    ...(image ? {image: [absolute(input.base, image)]} : {}),
    ...(published ? {datePublished: published} : {}),
    ...(updated ? {dateModified: updated} : {}),
    author: { '@type': 'Organization', name: authorName },
    publisher: { '@type': 'Organization', name: authorName, url: input.base + '/' },
  }
}

export function itemListSchema({base, path, name, items}:{base:string; path:string; name:string; items:BreadcrumbItem[]}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: absolute(base, path),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: absolute(base, item.path),
      })),
    },
  }
}

export function faqPageSchema(items: Array<{question: string; answer: string}>) {
  const pairs = items
    .map(item => ({question: clean(item.question), answer: clean(item.answer)}))
    .filter((item): item is {question: string; answer: string} => !!item.question && !!item.answer)
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(pair => ({
      '@type': 'Question',
      name: pair.question,
      acceptedAnswer: { '@type': 'Answer', text: pair.answer },
    })),
  }
}

export function jsonLD(value: unknown) { return JSON.stringify(value).replace(/</g, '\\u003c') }
