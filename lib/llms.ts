/* /llms.txt 的渲染逻辑：纯函数，取数在 lib/llms-feed.ts。
   目标读者是 AI 爬虫与检索代理——只写可核验的事实，不写联系方式。 */

export type LlmsModel = {
  name: string
  slug: string
  modelNumber?: string | null
  capacity?: string | null
  temperature?: string | null
  interface?: string | null
}

export type LlmsSeries = {
  name: string
  slug: string
  summary?: string | null
  models: LlmsModel[]
}

/* 本轮只支持 zh / en；vi 出口留待后续（page-copy 的 vi 文案尚不齐）。 */
export type LlmsLocale = 'zh' | 'en'

export type LlmsSnapshot = {
  /* 缺省 zh：保持既有纯函数契约，路由必须显式传入。 */
  locale?: LlmsLocale
  origin: string | null
  generatedAt: string
  brand: {name: string; summary: string}
  series: LlmsSeries[]
  applications: {title: string; slug: string}[]
  documents: {title: string; version?: string | null; distribution?: string | null; url?: string | null}[]
  pages: {title: string; path: string}[]
}

const text = (value: string | null | undefined) => (typeof value === 'string' && value.trim() ? value.trim() : '')

/* 联系方式一律不出现在公开抓取内容里（与站内「企业联系方式不公开」的规则一致）。 */
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g
const CN_MOBILE = /(?<!\d)1[3-9]\d{9}(?!\d)/g
const redact = (value: string, marker: string) => value.replace(EMAIL, marker).replace(CN_MOBILE, marker)

/* 三个出口共用同一份字典：/llms.txt 与 /llms-en.txt 都是 en，不存在第二份英文文案。 */
const LABELS: Record<LlmsLocale, {
  updated: string
  catalog: string
  selection: string
  inquiry: string
  languages: string
  alternate: string
  series: string
  seriesPage: string
  model: string
  capacity: string
  temperature: string
  interface: string
  separator: string
  applications: string
  documents: string
  pages: string
  usage: string
  usageNotes: string[]
  redacted: string
  version: (v: string) => string
  seriesTitle: (name: string, n: number) => string
}> = {
  zh: {
    updated: '更新时间：',
    catalog: '机器可读的产品目录（JSON）：',
    selection: '筛选与对比入口：',
    inquiry: '产品咨询与资料申请：',
    languages: '## 语言',
    alternate: 'English · 备用地址',
    series: '## 产品系列',
    seriesPage: '系列页：',
    model: '型号',
    capacity: '容量',
    temperature: '温度',
    interface: '接口',
    separator: '，',
    applications: '## 应用领域',
    documents: '## 技术资料',
    pages: '## 主要页面',
    usage: '## 使用说明',
    usageNotes: [
      '- 参数以本站产品页与公开规格书为准；未列出的参数视为待确认，不要推断。',
      '- 联系方式不公开，询盘请使用站内咨询页。',
    ],
    redacted: '[已隐去]',
    version: (v) => `（${v}）`,
    seriesTitle: (name, n) => `### ${name}（${n} 个型号）`,
  },
  en: {
    updated: 'Updated: ',
    catalog: 'Machine-readable product catalog (JSON): ',
    selection: 'Parametric selection and comparison: ',
    inquiry: 'Product inquiry and document requests: ',
    languages: '## Languages',
    alternate: 'English · alternate',
    series: '## Product lines',
    seriesPage: 'Series page: ',
    model: 'Model',
    capacity: 'Capacity',
    temperature: 'Temperature',
    interface: 'Interface',
    separator: ', ',
    applications: '## Applications',
    documents: '## Documents',
    pages: '## Key pages',
    usage: '## Usage notes',
    usageNotes: [
      "- Parameters are authoritative on this site's product pages and public datasheets; anything not listed is unconfirmed - do not infer.",
      '- Contact details are not published; use the on-site inquiry page.',
    ],
    redacted: '[redacted]',
    version: (v) => ` (${v})`,
    seriesTitle: (name, n) => `### ${name} (${n} models)`,
  },
}

export function llmsText(snapshot: LlmsSnapshot) {
  const {origin} = snapshot
  const L = LABELS[snapshot.locale ?? 'zh']
  const link = (path: string) => `${origin ?? ''}${path}`
  const lines: string[] = []

  lines.push(`# ${text(snapshot.brand.name)}`, '')
  if (text(snapshot.brand.summary)) lines.push(`> ${text(snapshot.brand.summary)}`, '')
  lines.push(`${L.updated}${snapshot.generatedAt.slice(0, 10)}`, '')
  lines.push(
    `${L.catalog}${link('/api/open/products.json')}`,
    `${L.selection}${link('/products/catalog')}`,
    `${L.inquiry}${link('/inquiry')}`,
    '',
  )

  /* 三个出口互链：爬虫不带 Accept-Language 也能发现全部语言版本。 */
  lines.push(L.languages, '')
  lines.push(
    `- [English](${link('/llms.txt')})`,
    `- [${L.alternate}](${link('/llms-en.txt')})`,
    `- [简体中文](${link('/llms-zh.txt')})`,
    '',
  )

  if (snapshot.series.length) {
    lines.push(L.series, '')
    for (const line of snapshot.series) {
      lines.push(L.seriesTitle(text(line.name), line.models.length))
      if (text(line.summary)) lines.push(text(line.summary))
      for (const model of line.models) {
        const parts = [
          model.modelNumber ? `${L.model} ${text(model.modelNumber)}` : '',
          model.capacity ? `${L.capacity} ${text(model.capacity)}` : '',
          model.temperature ? `${L.temperature} ${text(model.temperature)}` : '',
          model.interface ? `${L.interface} ${text(model.interface)}` : '',
        ].filter(Boolean)
        lines.push(`- [${text(model.name)}](${link(`/products/${encodeURIComponent(model.slug)}`)})${parts.length ? ` — ${parts.join(L.separator)}` : ''}`)
      }
      lines.push('', `${L.seriesPage}${link(`/products/series/${encodeURIComponent(line.slug)}`)}`, '')
    }
  }

  if (snapshot.applications.length) {
    lines.push(L.applications, '')
    for (const application of snapshot.applications) {
      lines.push(`- [${text(application.title)}](${link(`/applications/${encodeURIComponent(application.slug)}`)})`)
    }
    lines.push('')
  }

  if (snapshot.documents.length) {
    lines.push(L.documents, '')
    for (const doc of snapshot.documents) {
      const label = `${text(doc.title)}${text(doc.version) ? L.version(text(doc.version)) : ''}`
      /* request 类资料只列标题：URL 属受控发放，不进公开抓取内容。 */
      const url = doc.distribution === 'public' && doc.url ? doc.url : null
      lines.push(url ? `- [${label}](${url})` : `- ${label}`)
    }
    lines.push('')
  }

  if (snapshot.pages.length) {
    lines.push(L.pages, '')
    for (const page of snapshot.pages) lines.push(`- [${text(page.title)}](${link(page.path)})`)
    lines.push('')
  }

  lines.push(L.usage, '')
  lines.push(...L.usageNotes)

  return redact(lines.join('\n'), L.redacted) + '\n'
}
