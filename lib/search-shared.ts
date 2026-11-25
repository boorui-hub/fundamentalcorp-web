import type {SiteLocale} from './locale'
import type {Product} from '@/payload-types'

/* 搜索的共享常量：热门推荐与结果分组上限。
   这里不能引入 Payload——顶栏面板、结果页这些客户端组件也要用，
   服务端检索逻辑在 lib/site-search.ts。 */
export const GROUP_LIMIT = 8

/* 热门推荐按语言分列：检索词要能在该语言的字段内容里真的命中，
   中文词在英文站上永远搜不到东西，所以不能共用一份。
   越南语内容尚未录入（与 pageCopy 同一批），先沿用英文词。 */
export const HOT_SEARCHES: Record<SiteLocale, string[]> = {
  zh: ['eMMC 5.1', 'UFS 3.1', 'LPDDR5', '车规级存储', '工控机', 'AEC-Q100'],
  en: ['eMMC 5.1', 'UFS 3.1', 'LPDDR5', 'automotive', 'industrial', 'AEC-Q100'],
  vi: ['eMMC 5.1', 'UFS 3.1', 'LPDDR5', 'automotive', 'industrial', 'AEC-Q100'],
}

/* 型号结果行的具体信息：主标题用订货料号，副行给可核对的规格。
   检索页曾经把产品 name（"FORESEE Automotive eMMC Grade2 64GB MLC"）当标题，
   工程师无法据此下单，所以料号优先、缺料号才退回名称。 */
export type ProductRowSource = Partial<Pick<Product, 'name' | 'modelNumber' | 'category' | 'capacity' | 'interface' | 'nandFlash' | 'temperature' | 'package'>>

export function productRowTitle(product: ProductRowSource): string {
  return String(product.modelNumber ?? '').trim() || String(product.name ?? '').trim()
}

export function productRowMeta(product: ProductRowSource): string {
  return [product.category, product.capacity, product.interface, product.nandFlash, product.temperature, product.package]
    .map(value => String(value ?? '').trim())
    .filter(Boolean)
    .join(' · ')
}
