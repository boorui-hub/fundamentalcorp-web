import { revalidatePath, revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { cms } from '@/lib/payload'
import { isEditor } from '@/lib/access'

export async function GET(req: Request) {
  try {
    const payload = await cms()
    const { user } = await payload.auth({ headers: req.headers })
    if (!isEditor(user)) {
      return NextResponse.json({ error: '请先以管理员或编辑身份登录' }, { status: 403 })
    }

    const doc = await payload.findGlobal({
      slug: 'site-builder',
      draft: true,
      depth: 1
    })

    // Fetch product categories dynamically
    const productsRes = await payload.find({
      collection: 'products',
      limit: 100,
      pagination: false,
      depth: 0
    })

    const categorySet = new Set<string>()
    for (const p of productsRes.docs || []) {
      if ((p as any).category) {
        categorySet.add((p as any).category)
      }
    }

    return NextResponse.json({
      doc,
      categories: Array.from(categorySet),
      totalProducts: productsRes.totalDocs
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const payload = await cms()
    const { user } = await payload.auth({ headers: req.headers })
    if (!isEditor(user)) {
      return NextResponse.json({ error: '无权操作：需要管理员或编辑权限' }, { status: 403 })
    }

    const body = await req.json().catch(() => ({}))
    const { data, publish = false } = body

    if (!data) {
      return NextResponse.json({ error: '缺失数据体' }, { status: 400 })
    }

    // Update global site-builder
    const updated = await payload.updateGlobal({
      slug: 'site-builder',
      data,
      draft: !publish
    })

    // Trigger on-demand ISR revalidation for immediate frontend sync
    revalidatePath('/')
    revalidateTag('site-builder')

    return NextResponse.json({
      success: true,
      publish,
      doc: updated,
      revalidated: true,
      timestamp: Date.now(),
      message: publish ? '已成功发布并同步至独立站首页！' : '草稿已保存，沙箱预览已同步。'
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
