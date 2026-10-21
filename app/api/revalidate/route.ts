import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { cms } from '@/lib/payload'
import { isEditor } from '@/lib/access'

export async function POST(req: Request) {
  try {
    const payload = await cms()
    const { user } = await payload.auth({ headers: req.headers })
    
    // Check if secret token or editor session
    const url = new URL(req.url)
    const secret = url.searchParams.get('secret')
    const expectedSecret = process.env.PAYLOAD_SECRET || 'ic-storage-secret'
    
    if (!isEditor(user) && secret !== expectedSecret) {
      return NextResponse.json({ error: 'Unauthorized: Admin or valid secret required' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const path = body.path || '/'
    const tag = body.tag || 'site-builder'

    // On-demand ISR revalidation
    revalidatePath(path)
    if (tag) {
      revalidateTag(tag)
    }

    return NextResponse.json({
      revalidated: true,
      path,
      tag,
      now: Date.now(),
      message: '首页与组件数据已实时刷新 (ISR On-demand Revalidated)'
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function GET(req: Request) {
  // Support quick GET trigger for webhooks / browser actions
  try {
    const url = new URL(req.url)
    const secret = url.searchParams.get('secret')
    const expectedSecret = process.env.PAYLOAD_SECRET || 'ic-storage-secret'
    
    const payload = await cms()
    const { user } = await payload.auth({ headers: req.headers })

    if (!isEditor(user) && secret !== expectedSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const path = url.searchParams.get('path') || '/'
    revalidatePath(path)
    revalidateTag('site-builder')

    return NextResponse.json({
      revalidated: true,
      path,
      now: Date.now(),
      message: '首页与组件数据已实时刷新'
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
