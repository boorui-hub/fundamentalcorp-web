import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

/* 把 docs/content/application-articles.{en,zh}.json 写入对应的「应用场景」（按 slug 匹配），
   字段：headline / intro / needs（三张选型关注点卡）/ faq / ctaBody / seoTitle / metaDescription。
   先写英文（替换数组行），再按行 id 写中文，避免中英互相覆盖。
   用法：
     本地：npx tsx scripts/import-application-articles.ts
     生产：npx tsx --env-file=.runtime/neon.prod.env scripts/import-application-articles.ts
   加 --dry-run 只列出将要更新的场景。 */
type Locale = 'en' | 'zh'
interface ArticleItem {
  application: string
  headline: string
  intro: string
  needs: Array<{ title: string; description: string }>
  faq: Array<{ question: string; answer: string }>
  ctaBody: string
  seoTitle: string
  metaDescription: string
}

const dryRun = process.argv.includes('--dry-run')
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const contentDir = path.join(root, 'docs', 'content')
const load = (locale: Locale) =>
  (JSON.parse(fs.readFileSync(path.join(contentDir, `application-articles.${locale}.json`), 'utf8')).items as ArticleItem[])

const en = load('en')
const zh = load('zh')
const zhByApp = new Map(zh.map(item => [item.application, item]))

const config = (await import('../payload.config')).default
/* 旧数据的卡片图 / 详情大图不满足今天的图片规格校验，而本脚本不改动图片；
   导入时只对这两个上传字段关闭校验，其他字段与 hooks 照常执行。 */
const resolved = await config
for (const field of resolved.collections.find(c => c.slug === 'applications')?.fields ?? []) {
  if (field.name === 'image' || field.name === 'heroImage') field.validate = () => true
}
console.log('initializing payload…')
const payload = await getPayload({ config: resolved })
console.log('payload ready')
let updated = 0

try {
  for (const item of en) {
    const zhItem = zhByApp.get(item.application)
    if (!zhItem) throw new Error(`缺少中文版本：${item.application}`)
    const { docs } = await payload.find({ collection: 'applications', where: { slug: { equals: item.application } }, limit: 1, locale: 'all', depth: 0 })
    const doc = docs[0]
    if (!doc) throw new Error(`找不到应用场景：${item.application}`)
    if (dryRun) {
      console.log(`[dry-run] ${item.application}: needs ${item.needs.length}, faq ${item.faq.length}`)
      continue
    }

    const step = async (label: string, run: () => Promise<unknown>) => {
      try { await run() } catch (error) { console.error(`failed ${item.application} at ${label}:`, error instanceof Error ? error.message : error); throw error }
    }
    const docId = typeof doc.id === 'string' && /^\d+$/.test(doc.id) ? Number(doc.id) : doc.id
    await step('en', () => payload.update({
      collection: 'applications', id: docId, locale: 'en',
      data: {
        headline: item.headline, intro: item.intro,
        needs: item.needs.map(n => ({ title: n.title, description: n.description })),
        faq: item.faq.map(f => ({ question: f.question, answer: f.answer })),
        ctaBody: item.ctaBody, seoTitle: item.seoTitle, metaDescription: item.metaDescription,
      },
    }))
    /* 英文写入后数组行已被替换，重新读取拿到新行 id，再按 id 写中文，避免再次整表替换。 */
    const fresh = await payload.findByID({ collection: 'applications', id: docId, locale: 'all', depth: 0 })
    const needsIds = (fresh.needs ?? []).map(n => n.id)
    const faqIds = (fresh.faq ?? []).map(f => f.id)
    await step('zh', () => payload.update({
      collection: 'applications', id: docId, locale: 'zh',
      data: {
        headline: zhItem.headline, intro: zhItem.intro,
        needs: zhItem.needs.map((n, i) => ({ id: needsIds[i], title: n.title, description: n.description })),
        faq: zhItem.faq.map((f, i) => ({ id: faqIds[i], question: f.question, answer: f.answer })),
        ctaBody: zhItem.ctaBody, seoTitle: zhItem.seoTitle, metaDescription: zhItem.metaDescription,
      },
    }))
    updated++
    console.log(`updated ${item.application} (#${doc.id})`)
  }
  console.log(dryRun ? `dry-run 完成：${en.length} 个场景待更新` : `完成：已更新 ${updated} 个应用场景`)
} finally {
  await payload.destroy()
}
/* Payload 的连接池会留下句柄，显式退出。 */
process.exit(0)
