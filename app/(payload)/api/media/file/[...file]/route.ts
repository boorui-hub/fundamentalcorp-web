import fs from 'node:fs/promises'
import path from 'node:path'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { mediaCacheControl, mediaContentType, resolveMediaPath } from '@/lib/media-file'

type AssetsFetcher = { fetch(input: Request): Promise<Response> }

// Worker 没有磁盘，Payload 默认的读盘取图在生产环境会 500；改从静态资源绑定取同一份文件。
export async function GET(request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const rel = resolveMediaPath((await params).file)
  if (!rel) return new Response('Not found', { status: 404 })

  const requestURL = new URL(request.url)
  const cacheControl = mediaCacheControl(requestURL)

  let assets: AssetsFetcher | undefined
  if (process.env.NODE_ENV === 'production') {
    try {
      const { env } = await getCloudflareContext()
      assets = (env as { ASSETS?: AssetsFetcher }).ASSETS
    } catch {
      assets = undefined
    }
  }

  if (assets) {
    const url = new URL(requestURL)
    url.pathname = `/media/${rel}`
    url.search = ''
    const res = await assets.fetch(new Request(url, { headers: request.headers }))
    if (res.ok) {
      const headers = new Headers(res.headers)
      headers.set('Cache-Control', cacheControl)
      return new Response(res.body, { status: res.status, headers })
    }
  }

  try {
    const body = await fs.readFile(path.join(process.cwd(), 'public', 'media', rel))
    return new Response(body, {
      headers: {
        'Content-Type': mediaContentType(rel),
        'Cache-Control': cacheControl,
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}