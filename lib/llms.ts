/* /llms.txt 的渲染逻辑：纯函数，取数在路由里做。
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

export type LlmsSnapshot = {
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
const redact = (value: string) => value.replace(EMAIL, '[已隐去]').replace(CN_MOBILE, '[已隐去]')

export function llmsText(snapshot: LlmsSnapshot) {
  const {origin} = snapshot
  const link = (path: string) => `${origin ?? ''}${path}`
  const lines: string[] = []

  lines.push(`# ${text(snapshot.brand.name)}`, '')
  if (text(snapshot.brand.summary)) lines.push(`> ${text(snapshot.brand.summary)}`, '')
  lines.push(`更新时间：${snapshot.generatedAt.slice(0, 10)}`, '')
  lines.push(
    `机器可读的产品目录（JSON）：${link('/api/open/products.json')}`,
    `筛选与对比入口：${link('/products/catalog')}`,
    `产品咨询与资料申请：${link('/inquiry')}`,
    '',
  )

  if (snapshot.series.length) {
    lines.push('## 产品系列', '')
    for (const line of snapshot.series) {
      lines.push(`### ${text(line.name)}（${line.models.length} 个型号）`)
      if (text(line.summary)) lines.push(text(line.summary))
      for (const model of line.models) {
        const parts = [
          model.modelNumber ? `型号 ${text(model.modelNumber)}` : '',
          model.capacity ? `容量 ${text(model.capacity)}` : '',
          model.temperature ? `温度 ${text(model.temperature)}` : '',
          model.interface ? `接口 ${text(model.interface)}` : '',
        ].filter(Boolean)
        lines.push(`- [${text(model.name)}](${link(`/products/${encodeURIComponent(model.slug)}`)})${parts.length ? ` — ${parts.join('，')}` : ''}`)
      }
      lines.push('', `系列页：${link(`/products/series/${encodeURIComponent(line.slug)}`)}`, '')
    }
  }

  if (snapshot.applications.length) {
    lines.push('## 应用领域', '')
    for (const application of snapshot.applications) {
      lines.push(`- [${text(application.title)}](${link(`/applications/${encodeURIComponent(application.slug)}`)})`)
    }
    lines.push('')
  }

  if (snapshot.documents.length) {
    lines.push('## 技术资料', '')
    for (const doc of snapshot.documents) {
      const label = `${text(doc.title)}${text(doc.version) ? `（${text(doc.version)}）` : ''}`
      /* request 类资料只列标题：URL 属受控发放，不进公开抓取内容。 */
      const url = doc.distribution === 'public' && doc.url ? doc.url : null
      lines.push(url ? `- [${label}](${url})` : `- ${label}`)
    }
    lines.push('')
  }

  if (snapshot.pages.length) {
    lines.push('## 主要页面', '')
    for (const page of snapshot.pages) lines.push(`- [${text(page.title)}](${link(page.path)})`)
    lines.push('')
  }

  lines.push('## 使用说明', '')
  lines.push('- 参数以本站产品页与公开规格书为准；未列出的参数视为待确认，不要推断。')
  lines.push('- 联系方式不公开，询盘请使用站内咨询页。')

  return redact(lines.join('\n')) + '\n'
}
