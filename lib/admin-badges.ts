/* 后台列表的状态药丸：一行产品该挂哪几枚标记，唯一来源在这里（组件只负责画出来）。
   三态是用户 2026-10-24 确认的口径：已发布＝绿、草稿＝灰、示例数据＝蓝。
   示例数据是独立标记，会和发布状态同时出现——未确认参数的型号被误发布，是内容真实性红线。 */
export type BadgeTone = 'green' | 'grey' | 'blue'

export type Badge = {label: string; tone: BadgeTone}

export type ProductRowFlags = {publicationStatus?: string | null; isSample?: boolean | null}

export function productBadges(row: ProductRowFlags): Badge[] {
  const badges: Badge[] = [
    row.publicationStatus === 'published' ? {label: '已发布', tone: 'green'} : {label: '草稿', tone: 'grey'},
  ]
  if (row.isSample) badges.push({label: '示例数据', tone: 'blue'})
  return badges
}
