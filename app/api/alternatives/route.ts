import {searchCrossReference} from '@/lib/cross-reference-data'

/* 只读公开查询：仅经 Payload 公共访问规则读取已发布且满足来源/授权/核验门的记录。
   未收录/未启用返回 404，空查询返回 400，不猜测料号或参数。 */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 160)
  if (!q) return Response.json({error: '请提供料号查询参数 ?q=料号'}, {status: 400})

  const rawDirection = url.searchParams.get('direction')
  const direction =
    rawDirection === 'competitor-to-own' || rawDirection === 'own-to-competitor' ? rawDirection : null

  try {
    const result = await searchCrossReference(q, direction)
    if (result.status === 'empty') return Response.json({error: '请提供料号查询参数 ?q=料号'}, {status: 400})
    if (result.status === 'not_found') {
      return Response.json(result, {status: 404, headers: {'Cache-Control': 'no-store'}})
    }
    return Response.json(result, {headers: {'Cache-Control': 'no-store'}})
  } catch (error) {
    console.error('Cross-reference search failed', error)
    return Response.json({error: '查询服务暂时不可用，请稍后重试。'}, {status: 503})
  }
}
