import { planImageOptimization } from './media-optimization'

const getSharp = async () => {
  const s = await import('sharp')
  return (s.default || s) as typeof import('sharp')
}

export type OptimizeImageInput = {
  buffer: Buffer
  name: string
  mimetype: string
  purpose?: string | null
}

export type OptimizeImageResult = {
  changed: boolean
  buffer: Buffer
  name: string
  mimetype: string
  bytes: number
  width: number
  height: number
  originalBytes: number
  originalMimeType: string
  resized: boolean
  converted: boolean
}

export async function optimizeImage(input: OptimizeImageInput): Promise<OptimizeImageResult> {
  const sharp = await getSharp()
  const meta = await sharp(input.buffer).metadata()
  // EXIF 5-8 表示旋转 90°，缩放要按旋转后的显示尺寸计算，否则横向规格会被当成竖图。
  const swapAxes = (meta.orientation ?? 1) >= 5
  const width = (swapAxes ? meta.height : meta.width) || 0
  const height = (swapAxes ? meta.width : meta.height) || 0
  const originalMimeType = input.mimetype
  const original: OptimizeImageResult = {
    changed: false,
    buffer: input.buffer,
    name: input.name,
    mimetype: input.mimetype,
    bytes: input.buffer.length,
    width,
    height,
    originalBytes: input.buffer.length,
    originalMimeType,
    resized: false,
    converted: false,
  }
  // 动图（如站点在用的多帧 WebP）重编码会只剩首帧，必须原样放行。
  if (!width || !height || (meta.pages ?? 1) > 1) return original

  const plan = planImageOptimization(
    {
      width,
      height,
      hasAlpha: Boolean(meta.hasAlpha),
      mimeType: meta.format ? `image/${meta.format}` : input.mimetype,
    },
    input.purpose,
  )

  let pipeline = sharp(input.buffer).rotate()
  if (plan.resize) {
    pipeline = pipeline.resize(plan.resize.width, plan.resize.height, { fit: 'fill' })
  }
  const output = await pipeline
    .webp({ quality: plan.quality, alphaQuality: plan.alphaQuality, effort: 4, smartSubsample: true })
    .toBuffer({ resolveWithObject: true })

  const resized = Boolean(plan.resize)
  // 已经足够小且 WebP 反而更大时保留原文件，不做"为了压缩而变大"的转换。
  if (!resized && output.data.length >= input.buffer.length) return original

  const baseName = input.name.replace(/\.[^./\\]+$/, '') || 'image'
  return {
    changed: true,
    buffer: output.data,
    name: `${baseName}.webp`,
    mimetype: 'image/webp',
    bytes: output.data.length,
    width: output.info.width,
    height: output.info.height,
    originalBytes: input.buffer.length,
    originalMimeType,
    resized,
    converted: input.mimetype !== 'image/webp',
  }
}
