import { imageSpecs, type ImagePurpose } from './media-specs'

export type OptimizationPlan = {
  resize: { width: number; height: number } | null
  quality: number
  alphaQuality: number
  format: 'webp'
}

export type ImageMeta = {
  width: number
  height: number
  hasAlpha?: boolean
  mimeType?: string | null
}

const LEGACY_MAX_EDGE = 2560

const specFor = (purpose?: string | null) =>
  purpose && purpose !== 'legacy' ? imageSpecs[purpose as ImagePurpose] : undefined

// 目标尺寸只缩不放：等比缩放到仍满足用途规格的最小尺寸，避免页面为大图付出无用带宽。
export function planImageOptimization(meta: ImageMeta, purpose?: string | null): OptimizationPlan {
  const width = Math.max(1, Math.round(meta.width || 1))
  const height = Math.max(1, Math.round(meta.height || 1))
  const spec = specFor(purpose)

  let scale = 1
  if (spec) {
    scale = Math.min(1, Math.max(spec.width / width, spec.height / height))
  } else {
    scale = Math.min(1, LEGACY_MAX_EDGE / Math.max(width, height))
  }
  const resize =
    scale < 0.999
      ? { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
      : null

  // PNG 多为图形、截图与带透明度的标识，保留更高精度；照片类用更激进的压缩。
  const graphic = meta.mimeType === 'image/png' || meta.mimeType === 'image/webp'
  const quality = graphic ? (meta.hasAlpha ? 90 : 88) : 82

  return { resize, quality, alphaQuality: 92, format: 'webp' }
}

export function formatBytes(bytes?: number | null) {
  if (!bytes || bytes < 0) return '—'
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

const formatMime = (mime?: string | null) => {
  if (!mime) return '未知格式'
  const ext = mime.split('/')[1]
  return ext === 'jpeg' ? 'JPG' : ext.toUpperCase()
}

const formatDims = (width?: number | null, height?: number | null) =>
  width && height ? `${width} × ${height}` : '尺寸未知'

export type MediaSnapshot = {
  width?: number | null
  height?: number | null
  filesize?: number | null
  mimeType?: string | null
}

export function describeOptimization(before: MediaSnapshot, after: MediaSnapshot) {
  const parts = [
    `${formatDims(before.width, before.height)} → ${formatDims(after.width, after.height)}`,
    `${formatMime(before.mimeType)} → ${formatMime(after.mimeType)}`,
    `${formatBytes(before.filesize)} → ${formatBytes(after.filesize)}`,
  ]
  if (before.filesize && after.filesize && after.filesize < before.filesize) {
    parts.push(`省 ${Math.round((1 - after.filesize / before.filesize) * 100)}%`)
  }
  return parts.join(' · ')
}
