/* Storage Cross-Reference 服务端取数：只经 Payload 公共访问规则读取已发布数据，
   再交给纯函数内核计算；不直连数据库、不返回草稿/未授权/被拒/UFS 公开记录。 */

import {cms} from './payload'
import {
  isEligibleOwnProduct,
  isPublicCompetitorPart,
  searchCrossReferenceData,
  type CandidateRelationLike,
  type CompetitorPartLike,
  type OwnProductLike,
  type SearchResponse,
} from './cross-reference-search'

const idOf = (value: unknown): string | null => {
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as {id?: unknown}).id
    return id == null ? null : String(id)
  }
  return value == null ? null : String(value)
}

const asIdList = (value: unknown): string[] => {
  const rows = Array.isArray(value) ? value : value == null ? [] : [value]
  return rows.map(idOf).filter((id): id is string => id != null)
}

export type CrossReferenceDataset = {
  competitorParts: CompetitorPartLike[]
  ownProducts: OwnProductLike[]
  candidates: CandidateRelationLike[]
}

export async function loadCrossReferenceDataset(): Promise<CrossReferenceDataset> {
  const payload = await cms()
  const [competitorRes, productRes, candidateRes, documentRes] = await Promise.all([
    payload.find({
      collection: 'competitor-parts',
      overrideAccess: false,
      where: {publicationStatus: {equals: 'published'}},
      depth: 0,
      limit: 500,
      pagination: false,
    }),
    payload.find({
      collection: 'products',
      overrideAccess: false,
      where: {
        and: [
          {publicationStatus: {equals: 'published'}},
          {recordType: {equals: 'model'}},
        ],
      },
      depth: 0,
      limit: 500,
      pagination: false,
    }),
    payload.find({
      collection: 'cross-reference-candidates',
      overrideAccess: false,
      where: {publicationStatus: {equals: 'published'}},
      depth: 0,
      limit: 1000,
      pagination: false,
    }),
    payload.find({
      collection: 'documents',
      overrideAccess: false,
      where: {
        and: [
          {publicationStatus: {equals: 'published'}},
          {distribution: {equals: 'public'}},
        ],
      },
      depth: 0,
      limit: 500,
      pagination: false,
    }),
  ])

  const docsByProduct = new Map<string, {id: string; title: string; url: string}[]>()
  const docsBySeries = new Map<string, {id: string; title: string; url: string}[]>()
  for (const doc of documentRes.docs) {
    if (!doc.url || !doc.title) continue
    const row = {id: String(doc.id), title: String(doc.title), url: String(doc.url)}
    for (const productId of asIdList(doc.products)) {
      const rows = docsByProduct.get(productId) ?? []
      rows.push(row)
      docsByProduct.set(productId, rows)
    }
    for (const seriesId of asIdList(doc.series)) {
      const rows = docsBySeries.get(seriesId) ?? []
      rows.push(row)
      docsBySeries.set(seriesId, rows)
    }
  }

  const ownProducts: OwnProductLike[] = productRes.docs.map((product) => {
    const productId = String(product.id)
    const seriesIds = asIdList(product.series)
    const merged = new Map<string, {id: string; title: string; url: string}>()
    for (const doc of [...(docsByProduct.get(productId) ?? []), ...seriesIds.flatMap((id) => docsBySeries.get(id) ?? [])]) {
      if (!merged.has(doc.id)) merged.set(doc.id, doc)
    }
    const row = product as unknown as Record<string, unknown>
    return {
      ...row,
      id: product.id,
      datasheets: [...merged.values()].map((doc) => ({title: doc.title, url: doc.url})),
    } as OwnProductLike
  })

  const competitorParts = (competitorRes.docs as unknown as CompetitorPartLike[]).filter(isPublicCompetitorPart)
  const candidates = candidateRes.docs.map((doc) => ({
    id: doc.id,
    competitorPart: doc.competitorPart,
    fundamentalProduct: doc.fundamentalProduct,
    reviewStatus: doc.reviewStatus,
    publicationStatus: doc.publicationStatus,
    note: doc.note,
    sortOrder: doc.sortOrder,
  })) as CandidateRelationLike[]

  return {
    competitorParts,
    ownProducts: ownProducts.filter(isEligibleOwnProduct),
    candidates,
  }
}

export async function searchCrossReference(
  query: string,
  direction?: 'competitor-to-own' | 'own-to-competitor' | null
): Promise<SearchResponse> {
  const data = await loadCrossReferenceDataset()
  return searchCrossReferenceData({query, direction: direction ?? null, ...data})
}
