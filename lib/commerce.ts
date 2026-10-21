export const currencies=['CNY','USD','EUR'] as const
export function totalCents(items:{quantity:number;unitPriceCents:number}[]){
 if(!items.length)throw new Error('至少填写一个明细项目。')
 let total=0
 for(const item of items){if(!Number.isSafeInteger(item.quantity)||item.quantity<1||!Number.isSafeInteger(item.unitPriceCents)||item.unitPriceCents<0)throw new Error('数量为正整数，单价以分为单位且必须为非负整数。');total+=item.quantity*item.unitPriceCents}
 if(!Number.isSafeInteger(total)||total>1e13)throw new Error('总金额超出支持范围。')
 return total
}
export function money(cents:number,currency:string){return new Intl.NumberFormat('zh-CN',{style:'currency',currency}).format(cents/100)}
export function roi(cost:number,receipts:number){return cost>0?(receipts-cost)/cost:null}
