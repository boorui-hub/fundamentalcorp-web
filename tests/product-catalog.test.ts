import {test} from 'node:test'
import assert from 'node:assert/strict'
import {filterProducts,normalizeProductQuery,normalizePage,productFacets,comparisonSpecColumns,paginateRows} from '../lib/product-catalog'
import {validHeroVideo,versionedHeroAsset} from '../lib/hero-media'
import type {Product,Series} from '../payload-types'
const products=[{id:1,name:'A',category:'eMMC',capacity:'32GB',temperature:'-40–85',applications:['industrial']},{id:2,name:'B',category:'UFS',capacity:'128GB',interface:'UFS 3.1',applications:['consumer']},{id:3,name:'C',category:'eMMC',capacity:'32GB'}] as Product[]
test('catalog page is a bounded integer for malformed URL values',()=>{
 for(const value of [undefined,'NaN','Infinity','-2','0'])assert.equal(normalizePage(value),1)
 assert.equal(normalizePage('2.5'),2)
 assert.equal(normalizePage('999999999'),100000)
})
test('catalog combines scene and parameter filters without inventing application matches',()=>{
 assert.deepEqual(filterProducts(products,{category:'eMMC',application:'industrial',capacity:'32GB'}).map(p=>p.id),[1])
 assert.equal(filterProducts(products,{application:'medical'}).length,0)
 assert.deepEqual(filterProducts(products,{q:'ufs 3.1'}).map(p=>p.id),[2])
 assert.deepEqual(productFacets(products).capacities,['128GB','32GB'])
 assert.deepEqual(normalizeProductQuery({q:['a','b'],capacity:' 32GB ',application:1}),{category:undefined,series:undefined,q:undefined,application:undefined,capacity:'32GB',temperature:undefined})
 // series 是模板用于定位系列Tab 的正式筛选参数，需与 category 一样做去空白与数组丢弃。
 assert.equal(normalizeProductQuery({series:' emmc '}).series,'emmc')
 assert.equal(normalizeProductQuery({series:['a','b']}).series,undefined)
})
test('hero video accepts local or HTTPS MP4 only, with no credentials or executable URLs',()=>{
 for(const v of ['',undefined,'/videos/hero.mp4','https://cdn.example.com/hero.mp4?version=1'])assert.equal(validHeroVideo(v),true)
 for(const v of ['javascript:alert(1)','//example.com/hero.mp4','/../hero.mp4','http://example.com/video.mp4','https://a:b@example.com/hero.mp4','https://example.com/hero.html'])assert.equal(validHeroVideo(v),false)
})
test('hero assets use one cache-busting version and preserve existing query parameters',()=>{
 assert.equal(versionedHeroAsset('/api/media/file/hero.jpg','20261209-1'),'/api/media/file/hero.jpg?v=20261209-1')
 assert.equal(versionedHeroAsset('/api/media/file/hero.jpg?download=1','20261209-1'),'/api/media/file/hero.jpg?download=1&v=20261209-1')
 assert.equal(versionedHeroAsset('/api/media/file/hero.jpg?v=old','20261209-1'),'/api/media/file/hero.jpg?v=old')
 assert.equal(versionedHeroAsset('/api/media/file/hero.jpg?x=1&v=old','20261209-1'),'/api/media/file/hero.jpg?x=1&v=old')
})
test('comparison columns are the ordered union of every selected series',()=>{
 const compared=[
  {id:1,series:{id:10,name:'eMMC'}},
  {id:2,series:{id:20,name:'UFS'}}
 ] as Product[]
 const series=[
  {id:10,tableColumns:[{label:'型号',source:'modelNumber'},{label:'电压',source:'voltage'}]},
  {id:20,tableColumns:[{label:'型号',source:'modelNumber'},{label:'速率',source:'dataRate'}]}
 ] as Series[]
 assert.deepEqual(comparisonSpecColumns(compared,series).map(column=>column.source),['modelNumber','voltage','dataRate'])
 assert.deepEqual(comparisonSpecColumns(compared,series).map(column=>column.label),['型号','电压','速率'])
})
test('catalog pagination is bounded and keeps an empty page valid',()=>{
 const rows=Array.from({length:45},(_,id)=>({id}))
 assert.deepEqual(paginateRows(rows,'2',20).rows.map(row=>row.id),Array.from({length:20},(_,index)=>index+20))
 assert.equal(paginateRows(rows,'999',20).page,3)
 assert.equal(paginateRows(rows,'bad',20).page,1)
 assert.deepEqual(paginateRows([], '1',20),{rows:[],page:1,totalPages:1})
})
