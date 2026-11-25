import {productBadges} from '../../../lib/admin-badges'
import type {DefaultServerCellComponentProps} from 'payload'

/* 发布状态列：药丸取值来自 lib/admin-badges.ts，示例数据是独立标记，会和发布状态叠着出现。 */
export function ProductStatusPill({cellData, rowData}: DefaultServerCellComponentProps) {
  const badges = productBadges({
    publicationStatus: typeof cellData === 'string' ? cellData : null,
    isSample: Boolean(rowData?.isSample),
  })
  return (
    <span className="ic-pills">
      {badges.map(badge => (
        <span className={`ic-pill ic-pill--${badge.tone}`} key={badge.label}>{badge.label}</span>
      ))}
    </span>
  )
}
