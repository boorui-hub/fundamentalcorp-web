import type {Media,Product} from '@/payload-types'

export type ProductSpecification={label:string;value:string}

export function atlasProductImage(product:Pick<Product,'image'|'series'>):Media|null{
 if(typeof product.image==='object'&&product.image?.url)return product.image
 const series=product.series
 if(typeof series==='object'&&series&&typeof series.image==='object'&&series.image?.url)return series.image
 return null
}

export function atlasProductSpecifications(product:Product):ProductSpecification[]{
 return [
  {label:'存储容量',value:product.capacity},
  {label:'接口规范',value:product.interface},
  {label:'协议',value:product.protocol},
  {label:'NAND 介质',value:product.nandFlash},
  {label:'工作温度',value:product.temperature},
  {label:'封装形态',value:product.package},
  {label:'封装尺寸',value:product.dimensions},
  {label:'工作电压',value:product.voltage}
 ].filter((row):row is ProductSpecification=>typeof row.value==='string'&&row.value.trim().length>0)
 .map(row=>({label:row.label,value:row.value.trim()}))
}
