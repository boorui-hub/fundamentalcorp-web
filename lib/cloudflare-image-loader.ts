import mediaVariants from './media-variants.json'

type ImageLoaderInput = { src: string; width: number; quality?: number }

export type MediaVariantEntry = { width: number; variants: number[] }
export type MediaVariantManifest = Record<string, MediaVariantEntry>

const CMS_MEDIA_PREFIX = '/api/media/file/'
const VARIANT_PREFIX = '/media/variants/'

/* 预生成的 WebP 变体按「不小于请求宽度的最小档位」挑选，超出最大档位时退回最大档位。 */
export function resolveMediaVariant(
  src: string,
  width: number,
  manifest: MediaVariantManifest = mediaVariants as MediaVariantManifest,
): string | null {
  if (!src.startsWith(CMS_MEDIA_PREFIX)) return null
  const name = decodeURIComponent(src.slice(CMS_MEDIA_PREFIX.length).split('?')[0] ?? '')
  const entry = manifest[name]
  if (!entry?.variants?.length) return null
  const target = entry.variants.find(item => item >= width) ?? entry.variants[entry.variants.length - 1]
  return `${VARIANT_PREFIX}${name.replace(/\.[^./\\]+$/, '')}-${target}.webp`
}

export default function cloudflareImageLoader({ src, width, quality = 75 }: ImageLoaderInput): string {
  const variant = resolveMediaVariant(src, width)
  // Worker 上没有 sharp，Next 优化器读不到 /api/media/file 这类动态路由，直接指向静态变体。
  if (variant) return variant
  if (src.startsWith(CMS_MEDIA_PREFIX)) return src
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`
}
