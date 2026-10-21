import {z} from 'zod'
import {cms} from '@/lib/payload'
import {applications,richText} from '@/lib/lead'
import {acceptRequest} from '@/lib/request'

const kinds = ['model-query', 'datasheet-upload', 'datasheet', 'sample', 'fae'] as const
const MAX_PDF = 20 * 1024 * 1024
const schema = z.object({
  kind: z.enum(kinds),
  brand: z.string().trim().max(80).optional(),
  modelNumber: z.string().trim().min(1).max(120),
  companyName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(1).max(80),
  email: z.email().max(180),
  phone: z.string().trim().max(40).optional(),
  application: z.enum(applications),
  requirement: z.string().trim().min(10).max(5000),
  consent: z.literal('true'),
  website: z.string().max(0).optional(),
  submissionId: z.uuid(),
  landingPath: z.string().trim().max(300).optional(),
})

export async function POST(req: Request) {
  if (!acceptRequest(req, 'part-query', 8)) return Response.json({error: '请求过于频繁或来源无效，请稍后重试。'}, {status: 429})
  const declared = Number(req.headers.get('content-length') || 0)
  if (declared > MAX_PDF + 1024 * 1024) return Response.json({error: '上传文件不能超过 20 MB。'}, {status: 413})

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return Response.json({error: '请求格式无效。'}, {status: 400})
  }
  const value = (key: string) => {
    const item = form.get(key)
    return typeof item === 'string' ? item.trim() : ''
  }
  const parsed = schema.safeParse({
    kind: value('kind'),
    brand: value('brand') || undefined,
    modelNumber: value('modelNumber'),
    companyName: value('companyName'),
    contactName: value('contactName'),
    email: value('email'),
    phone: value('phone') || undefined,
    application: value('application'),
    requirement: value('requirement'),
    consent: value('consent'),
    website: value('website'),
    submissionId: value('submissionId'),
    landingPath: value('landingPath') || undefined,
  })
  if (!parsed.success) {
    return Response.json({error: '请检查必填字段，需求至少 10 个字，并同意隐私政策。'}, {status: 400})
  }

  const data = parsed.data
  const attachment = form.get('file')
  let file: {data: Buffer; mimetype: string; name: string; size: number} | undefined
  if (attachment instanceof File && attachment.size > 0) {
    if (attachment.size > MAX_PDF) return Response.json({error: 'PDF 不能超过 20 MB。'}, {status: 413})
    const buffer = Buffer.from(await attachment.arrayBuffer())
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') return Response.json({error: '请上传有效的 PDF 文件。'}, {status: 400})
    const base = (attachment.name || 'datasheet').replace(/\.[^.]+$/, '').replace(/[^\w\u4e00-\u9fa5.-]+/g, '_').slice(0, 80) || 'datasheet'
    file = {data: buffer, mimetype: 'application/pdf', name: `${base}.pdf`, size: buffer.length}
  }
  if (data.kind === 'datasheet-upload' && !file) return Response.json({error: '请选择要上传的 PDF 文件。'}, {status: 400})

  try {
    const p = await cms()
    const existing = (await p.find({collection: 'part-queries', where: {submissionId: {equals: data.submissionId}}, limit: 1, depth: 0})).docs[0]
    if (existing) return Response.json({ok: true})

    let lead = (await p.find({collection: 'leads', where: {submissionId: {equals: data.submissionId}}, limit: 1, depth: 0})).docs[0]
    if (!lead) {
      try {
        lead = await p.create({
          collection: 'leads',
          data: {
            companyName: data.companyName,
            contactName: data.contactName,
            email: data.email,
            phone: data.phone,
            application: data.application,
            requirement: richText(`${data.requirement}\n——\n选型中心提交：${data.kind} · ${data.brand ? `${data.brand} ` : ''}${data.modelNumber}`),
            source: 'website_inquiry',
            status: 'new',
            submissionId: data.submissionId,
            consentAt: new Date().toISOString(),
          },
        })
      } catch (error) {
        lead = (await p.find({collection: 'leads', where: {submissionId: {equals: data.submissionId}}, limit: 1, depth: 0})).docs[0]
        if (!lead) throw error
      }
    }

    try {
      await p.create({
        collection: 'part-queries',
        data: {
          lead: lead.id,
          submissionId: data.submissionId,
          kind: data.kind,
          brand: data.brand || null,
          modelNumber: data.modelNumber,
          companyName: data.companyName,
          contactName: data.contactName,
          email: data.email,
          phone: data.phone || null,
          application: data.application,
          requirement: data.requirement,
          status: 'pending',
          source: 'selection-center',
          landingPath: data.landingPath || null,
          consentAt: new Date().toISOString(),
        },
        file,
      })
    } catch (error) {
      const saved = await p.count({collection: 'part-queries', where: {submissionId: {equals: data.submissionId}}})
      if (!saved.totalDocs) throw error
    }
    return Response.json({ok: true})
  } catch (error) {
    console.error('Part query persistence failed', error)
    return Response.json({error: '暂时无法提交，请稍后重试。'}, {status: 503})
  }
}
