import {cms} from '@/lib/payload'
import {compareCopy} from '@/lib/compare-copy'
import {getServerLocale} from '@/lib/locale'
import {compareSpecs, type CompareInput} from '@/lib/spec-compare'

/* 只读公开产品数据做规格对比；查不到/未确认的料号返回明确错误，不猜测、不编造。
   文案按站点语言 cookie 输出（en 默认、zh 完整、vi 回退 en）。 */
export async function GET(req: Request) {
  const locale = await getServerLocale()
  const copy = compareCopy(locale)
  const url = new URL(req.url)
  const partsParam = url.searchParams.get('parts') ?? ''
  const models = partsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 2)
  if (models.length !== 2) {
    return Response.json({error: copy.apiNeedTwoParts}, {status: 400})
  }

  const payload = await cms()
  const found: CompareInput[] = []
  const missing: string[] = []

  for (const model of models) {
    const {docs} = await payload.find({
      collection: 'products',
      overrideAccess: false,
      where: {
        and: [
          {modelNumber: {equals: model}},
          {publicationStatus: {equals: 'published'}},
          {isSample: {not_equals: true}},
          {specificationsConfirmed: {equals: true}},
          {recordType: {equals: 'model'}},
        ],
      },
      depth: 0,
      limit: 1,
    })
    const doc = docs[0]
    if (!doc) {
      missing.push(model)
      continue
    }
    found.push({
      modelNumber: doc.modelNumber || doc.name,
      name: doc.name,
      category: doc.category,
      href: `/products/${doc.slug}`,
      specs: {
        capacity: doc.capacity,
        interface: doc.interface,
        protocol: doc.protocol,
        temperature: doc.temperature,
        package: doc.package,
        voltage: doc.voltage,
        dimensions: doc.dimensions,
        dataRate: doc.dataRate,
        nandFlash: doc.nandFlash,
      },
    })
  }

  if (missing.length) {
    return Response.json(
      {error: copy.apiMissingModels.replace('{models}', missing.join(', '))},
      {status: 404}
    )
  }

  return Response.json(compareSpecs(found[0], found[1], locale))
}
