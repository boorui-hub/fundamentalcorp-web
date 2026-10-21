// Metadata only: CMS configuration must not import React views.
export const templateCatalog=[{id:'default',label:'经典品牌 · default',version:'1.0.0'},{id:'minimal',label:'简洁产品 · minimal',version:'1.0.0'},{id:'dark-tech',label:'工业影像 · dark-tech',version:'3.2.0'},{id:'chip-atlas',label:'芯片影像 · chip-atlas',version:'1.0.0'}] as const
export function templateID(requested:unknown):'default'|'minimal'|'dark-tech'|'chip-atlas'{return requested==='minimal'||requested==='dark-tech'||requested==='chip-atlas'?requested:'default'}
