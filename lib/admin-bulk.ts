/* 批量发布 / 批量下架的请求构造与结果汇总（纯函数，组件只调用）。
   走 Payload 的 bulk PATCH：PATCH /api/{slug}?where[id][in]=1,2  请求体＝要改的字段。
   这条路径仍会逐行跑集合自己的 beforeChange，所以「正式型号发布前必须补齐型号、系列、参数」
   这条服务端校验不会因为批量而失效；失败行从响应 errors[] 里原样回显，不做前端预检来绕过它。
   已核对：node_modules/payload/dist/collections/operations/update.js 的 errors 形状；
   过滤条件形状与后台原生批量一致（Selection provider 的 getQueryParams 生成 {id:{in:[...]}}），
   2026-10-24 用真实 REST 请求验证过：where[id][in]=171,170 返回 200，
   写成 where[in][id] 会被解析器当成路径 in.id 直接 400。 */
export type BulkStatusAction = 'publish' | 'unpublish'

/** 作用范围：要么是一批明确的行 id，要么是列表当前的筛选条件（"全选全部"时）。 */
export type BulkScope = {ids: (string | number)[]} | {where: URLSearchParams}

export function bulkStatusValue(action: BulkStatusAction): 'published' | 'draft' {
  return action === 'publish' ? 'published' : 'draft'
}

export function bulkStatusData(action: BulkStatusAction): {publicationStatus: 'published' | 'draft'} {
  return {publicationStatus: bulkStatusValue(action)}
}

/** 已经是目标状态的行不必再发一次写请求；返回真正需要改的行。 */
export function bulkTargets<T extends {publicationStatus?: string | null}>(rows: T[], action: BulkStatusAction): T[] {
  const target = bulkStatusValue(action)
  return rows.filter(row => (row.publicationStatus ?? 'draft') !== target)
}

export function bulkUpdateUrl(slug: string, scope: BulkScope): string {
  const params = new URLSearchParams({depth: '0'})
  if ('ids' in scope) {
    if (!scope.ids.length) throw new Error('批量请求需要至少一行 id')
    /* limit 默认只有 10：勾选超过 10 行时读回来的状态会缺，按 id 数放开。 */
    params.set('limit', String(scope.ids.length))
    params.set('where[id][in]', scope.ids.join(','))
  } else {
    for (const [key, value] of scope.where.entries()) if (key.startsWith('where')) params.set(key, value)
  }
  return `/api/${slug}?${params.toString()}`
}

export type BulkResponse = {docs?: {id: string | number}[]; errors?: {id?: string | number; message?: string}[]}

export type BulkSummary = {ok: number; failed: number; failures: string[]}

export function summarizeBulk(response: BulkResponse): BulkSummary {
  const errors = response.errors ?? []
  return {
    ok: (response.docs ?? []).length,
    failed: errors.length,
    failures: errors.map(error => String(error.message || '').trim() || `第 ${error.id ?? '?'} 行未成功`),
  }
}
