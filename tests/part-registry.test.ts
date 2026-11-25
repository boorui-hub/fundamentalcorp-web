import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canPublishRecord,normalizePn,OFFICIAL_BRAND,registryBrand,registryKey,registryVerdict} from '../lib/part-registry'

/* 档案行的判定必须与 lib/foresee-pn.ts 的代码规则逐条一致：判定权在代码，后台只登记。 */
test('订货码命中官方规则时登记为自有产品线并带上系列与证据',()=>{
 for(const [modelNumber,seriesSlug] of [
  ['FEMDNN032G-A3A55','emmc'],
  ['FEMDME004G-A8A39','automotive-industrial-emmc'],
  ['FEMDRW032G-88A19','automotive-industrial-emmc'],
  ['FSEIASLD-32G','automotive-industrial-emmc'],
  ['FEMKNN004G-58A42','subsize-emmc'],
  ['FEUDME128G-C8H09','automotive-ufs'],
  ['F35SQA001G-WWT','spi-nand'],
  ['FLXC4008G-30','lpddr'],
  ['FAPUB3208-58C29','epop']
 ] as const){
  const row=registryVerdict({modelNumber})
  assert.equal(row.verdict,'own-series',`${modelNumber} 应登记为自有产品线`)
  assert.equal(row.seriesSlug,seriesSlug,`${modelNumber} 应登记进 ${seriesSlug}`)
  assert.equal(row.brand,OFFICIAL_BRAND)
  assert.ok(row.evidence.length>0,`${modelNumber} 缺少判定依据`)
 }
})

test('其他原厂的订货码登记为跨品牌，不挂站内系列',()=>{
 for(const [modelNumber,brand] of [
  ['K4E6E304EB-EGCG','Samsung'],
  ['KLMAG1JETD-B041','Samsung'],
  ['H9CCNNNCLTMLAR-NUM','SK hynix'],
  ['MT52L512M32D2PF-107','Micron'],
  ['MT62F512M165C2E1','Micron']
 ] as const){
  const row=registryVerdict({modelNumber})
  assert.equal(row.verdict,'other-brand',`${modelNumber} 应登记为其他原厂`)
  assert.equal(row.brand,brand)
  assert.equal(row.seriesSlug,null,`${modelNumber} 不应挂到江波龙产品线`)
 }
})

test('官方文档里没出现过的订货码段登记为查无依据，不猜系列',()=>{
 for(const modelNumber of ['LXC4008G-30-AA','MLXW4003G-X6','FLXW2004G-P1','KMDH6001DM_B422','FEM6NN064G-A3N11']){
  const row=registryVerdict({modelNumber})
  assert.equal(row.verdict,'unmapped',`${modelNumber} 应登记为查无归类依据`)
  assert.equal(row.seriesSlug,null)
  assert.match(row.evidence,/未出现订货码段/)
 }
})

test('前缀判出的系列与记录自己的分类冲突时留给人工确认',()=>{
 const row=registryVerdict({modelNumber:'FEMDNN032G-A3A55',category:'UFS'})
 assert.equal(row.verdict,'unmapped')
 assert.equal(row.seriesSlug,null)
 assert.match(row.evidence,/冲突/)
})

test('查无此料号是人工结论，代码不会自动给出',()=>{
 const row=registryVerdict({modelNumber:'MEMDNN016G-W1C78'})
 assert.equal(row.verdict,'unmapped','MEMDNN 前缀官方文档查无，代码只能给到查无依据')
 assert.notEqual(row.verdict,'not-found')
})

test('归一化只保留字母数字，大小写与分隔符不影响去重键',()=>{
 assert.equal(normalizePn(' f35sqa001g-wwt '),'F35SQA001GWWT')
 assert.equal(normalizePn('MT52L512M32D2PF-107 WT:B'),'MT52L512M32D2PF107WTB')
 assert.equal(registryKey('FORESEE','F35SQA001G-WWT'),registryKey('foresee','f35 sqa 001g wwt'))
 assert.equal(registryKey('Samsung','K4E6E304EB-EGCG'),'samsung:K4E6E304EBEGCG')
})

test('缺料号或缺品牌时不生成去重键',()=>{
 assert.equal(registryKey('FORESEE',''),null)
 assert.equal(registryKey('','F35SQA001G-WWT'),null)
 assert.equal(normalizePn(null),'')
})

test('未人工核验的档案行不得对前台公开',()=>{
 const own=registryVerdict({modelNumber:'FEMDNN032G-A3A55'})
 assert.equal(canPublishRecord({...own,verified:false,series:12}).ok,false)
 assert.equal(canPublishRecord({...own,verified:true,series:12}).ok,true)
})

test('自有产品线行必须带归属系列才能发布',()=>{
 const own=registryVerdict({modelNumber:'FLXC4008G-30'})
 const result=canPublishRecord({...own,verified:true,series:null})
 assert.equal(result.ok,false)
 assert.match(result.reason,/系列/)
})

test('查无依据与官方查无此料号属于内部判定，不进入公开数据源',()=>{
 const unmapped=registryVerdict({modelNumber:'LXC4008G-30-AA'})
 assert.equal(canPublishRecord({...unmapped,verified:true,series:null}).ok,false)
 const notFound=canPublishRecord({verdict:'not-found',brand:'FORESEE',modelNumber:'MEMDNN016G-W1C78',evidence:'官方目录查无',verified:true})
 assert.equal(notFound.ok,false)
 assert.match(notFound.reason,/内部/)
})

test('跨品牌行核验后可以公开，但缺判定依据时拒绝',()=>{
 const other=registryVerdict({modelNumber:'H9CCNNNCLTMLAR-NUM'})
 assert.equal(canPublishRecord({...other,verified:true}).ok,true)
 assert.equal(canPublishRecord({...other,verified:true,evidence:''}).ok,false)
})

test('缺料号的行一律不能发布',()=>{
 assert.equal(canPublishRecord({verdict:'own-series',brand:'FORESEE',modelNumber:'',evidence:'x',verified:true,series:1}).ok,false)
})

test('未命中官方规则时保留人工填写的品牌',()=>{
 assert.equal(registryBrand('LXC4008G-30-AA','Kioxia'),'Kioxia')
 assert.equal(registryBrand('LXC4008G-30-AA'),'Other')
 assert.equal(registryBrand('FEMDNN032G-A3A55','Samsung'),OFFICIAL_BRAND,'自有订货码不能被人工品牌改成别家')
})
