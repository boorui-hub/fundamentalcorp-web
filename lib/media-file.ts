const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
}

export function resolveMediaPath(segments: string[]): string | null {
  if (!segments.length) return null
  const rel = segments.join('/')
  if (rel.includes('..') || rel.includes('\\') || rel.includes('\0') || rel.startsWith('/')) return null
  return rel
}

export function mediaContentType(filename: string): string {
  const dot = filename.lastIndexOf('.')
  if (dot === -1) return 'application/octet-stream'
  return MIME[filename.slice(dot).toLowerCase()] ?? 'application/octet-stream'
}

/* 带 ?v= 的地址内容不会再变，可以永久缓存；其余地址允许一天强缓存并后台刷新。 */
export function mediaCacheControl(url: URL): string {
  return url.searchParams.has('v')
    ? 'public, max-age=31536000, immutable'
    : 'public, max-age=86400, stale-while-revalidate=604800'
}