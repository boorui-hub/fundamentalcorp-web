import type {StaticPageKey} from './page-copy'
import type {SiteLocale} from './locale'
import {breadcrumbSchema, jsonLD, publicOrigin} from './seo'

export type StandardStoragePageKey = 'overview' | 'ssd' | 'dram' | 'tf-sd'

export const STANDARD_STORAGE_PATHS: Record<StandardStoragePageKey, string> = {
  overview: '/standard-storage',
  ssd: '/standard-storage/ssd',
  dram: '/standard-storage/dram',
  'tf-sd': '/standard-storage/tf-sd',
}

export const STANDARD_STORAGE_COPY_KEYS: Record<StandardStoragePageKey, StaticPageKey> = {
  overview: 'standard-storage',
  ssd: 'standard-storage-ssd',
  dram: 'standard-storage-dram',
  'tf-sd': 'standard-storage-tf-sd',
}

const LABELS: Record<'zh' | 'en', Record<'home' | 'products' | 'standard' | 'ssd' | 'dram' | 'tf-sd', string>> = {
  zh: {
    home: '首页',
    products: '产品中心',
    standard: '标准存储',
    ssd: '固态硬盘 SSD',
    dram: 'DDR 内存条',
    'tf-sd': 'TF / SD 存储卡',
  },
  en: {
    home: 'Home',
    products: 'Products',
    standard: 'Standard Storage',
    ssd: 'SSD · Solid State Drives',
    dram: 'DDR Memory Modules',
    'tf-sd': 'TF / SD Memory Cards',
  },
}

export function standardStorageBreadcrumb(page: StandardStoragePageKey, locale: SiteLocale): string | null {
  const base = publicOrigin()
  if (!base) return null
  const labels = locale === 'zh' ? LABELS.zh : LABELS.en
  const items = [
    { name: labels.home, path: '/' },
    { name: labels.products, path: '/products' },
    { name: labels.standard, path: '/standard-storage' },
  ]
  if (page !== 'overview') items.push({ name: labels[page], path: STANDARD_STORAGE_PATHS[page] })
  return jsonLD(breadcrumbSchema(base, items))
}
