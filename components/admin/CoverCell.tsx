import type {DefaultServerCellComponentProps} from 'payload'

type MediaLite = {alt?: string | null; mediaType?: string | null; url?: string | null} | null

export async function CoverCell({cellData, payload}: DefaultServerCellComponentProps) {
  /* 列表查询是 depth:0，上传字段到这里只剩一个 ID，所以按行再取一次媒体文档。
     这里不能用 select：uploads 的 url 是读取时派生的虚拟字段，
     一旦被 select 收窄就变成 null，缩略图全部落到「无封面」。 */
  let media: MediaLite = null
  if (cellData !== null && cellData !== undefined && cellData !== '') {
    try {
      media = await payload.findByID({
        collection: 'media',
        id: cellData as number | string,
        depth: 0,
      }) as MediaLite
    } catch {
      media = null
    }
  }
  if (!media?.url) return <span className="ic-cover ic-cover--none">无封面</span>
  if (media.mediaType === 'video') {
    return (
      <span className="ic-cover ic-cover--video" title={media.alt ?? undefined}>
        视频素材
      </span>
    )
  }
  return (
    <span className="ic-cover" title={media.alt ?? undefined}>
      {/* 媒体库没有派生缩略图尺寸，这里用原图 + CSS 裁切，行内懒加载。 */}
      <img alt={media.alt ?? ''} loading="lazy" src={media.url} />
    </span>
  )
}
