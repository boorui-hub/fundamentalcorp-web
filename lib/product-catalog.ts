import type {Product,Series} from '@/payload-types'
import type {ProductQuery} from '@/templates/contracts'
export function normalizeProductQuery(raw:Record<string,unknown>):ProductQuery {
 const value=(key:string)=>typeof raw[key]==='string'?raw[key].trim().slice(0,160):undefined
 return {category:value('category'),series:value('series'),q:value('q'),application:value('application'),capacity:value('capacity'),temperature:value('temperature'),...(value('page')?{page:String(normalizePage(value('page')))}: {})}
}
export function normalizePage(value:unknown){const page=Number(value);return Number.isFinite(page)?Math.max(1,Math.min(100000,Math.floor(page))):1}
export function filterProducts(products:Product[],query:ProductQuery){
 return products.filter(d=>(!query.category||d.category===query.category)&&(!query.application||d.applications?.some(a=>a===query.application))&&(!query.capacity||d.capacity===query.capacity)&&(!query.temperature||d.temperature===query.temperature)&&(!query.q||[d.name,d.category,d.description,d.interface,d.capacity].join(' ').toLowerCase().includes(query.q.toLowerCase())))
}
export function productFacets(products:Product[]){
 const values=(key:'capacity'|'temperature')=>[...new Set(products.map(p=>p[key]).filter((v):v is string=>!!v))].sort()
 return {capacities:values('capacity'),temperatures:values('temperature')}
}

// 官方页面的表格里混有零宽空格与不间断空格，直接入库会让后台字段看起来有内容但复制后带隐形字符。
export function inlineSpecText(value:unknown){
 return String(value??'').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\u00A0/g,' ').replace(/\s+/g,' ').trim()
}

export type StorageCategory='eMMC'|'UFS'|'SPI NAND'|'Parallel NAND'|'LPDDR'|'ePOP'
export const storageCategories:StorageCategory[]=['eMMC','UFS','SPI NAND','Parallel NAND','LPDDR','ePOP']
export const isStorageCategory=(value?:string|null):value is StorageCategory=>!!value&&(storageCategories as string[]).includes(value)

export type SpecColumnSource='series'|'name'|'modelNumber'|'nandFlash'|'capacity'|'protocol'|'interface'|'package'|'temperature'|'voltage'|'dimensions'|'bitWidth'|'dataRate'|'lifecycle'
export type SpecColumn={label:string;source:SpecColumnSource}

export const DEFAULT_SPEC_COLUMNS:SpecColumn[]=[
 {label:'Product Series',source:'series'},
 {label:'PN',source:'modelNumber'},
 {label:'NAND Flash',source:'nandFlash'},
 {label:'Capacity',source:'capacity'},
 {label:'Protocol',source:'protocol'},
 {label:'Interface',source:'interface'},
 {label:'Package',source:'package'},
 {label:'Operating Temperature',source:'temperature'},
 {label:'Operating Voltage',source:'voltage'},
 {label:'Size',source:'dimensions'}
]

const lifecycleLabels:Record<string,string>={development:'开发中',sampling:'送样',production:'量产',nrnd:'停止新设计',eol:'停产'}

export function resolveSpecCell(product:Product,source:SpecColumnSource):string{
 if(source==='series'){const series=product.series;return typeof series==='object'&&series?series.name:''}
 if(source==='lifecycle')return lifecycleLabels[String(product.lifecycle??'')]||''
 const value=product[source as keyof Product]
 return inlineSpecText(typeof value==='string'||typeof value==='number'?String(value):'')
}

export function comparisonSpecColumns(compared:Product[],series:Series[]):SpecColumn[]{
 const columns:SpecColumn[]=[]
 const seen=new Set<SpecColumnSource>()
 for(const product of compared){
  const relation=product.series
  const seriesId=typeof relation==='object'&&relation?relation.id:relation
  const selected=series.find(item=>item.id===seriesId)
  for(const column of selected?.tableColumns||DEFAULT_SPEC_COLUMNS){
   if(!seen.has(column.source)){seen.add(column.source);columns.push(column)}
  }
 }
 return columns
}

export function paginateRows<T>(rows:T[],value:unknown,pageSize=20){
 const safeSize=Number.isFinite(pageSize)?Math.max(1,Math.floor(pageSize)):20
 const totalPages=Math.max(1,Math.ceil(rows.length/safeSize))
 const page=Math.min(normalizePage(value),totalPages)
 return {rows:rows.slice((page-1)*safeSize,page*safeSize),page,totalPages}
}
