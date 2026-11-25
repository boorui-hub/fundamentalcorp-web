import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildSeriesIndex,parseDatasheetMeta,partNumberTokens,resolveSeries,SERIES_ROWS} from '../lib/foresee-pn'

test('江波龙订货码按官方文档里的订货码段归入对应系列',()=>{
 for(const [category,modelNumber,seriesSlug] of [
  ['eMMC','FEMDNN032G-A3A55','emmc'],
  ['eMMC','FEMDNN064G-C9A61','emmc'],
  ['eMMC','FEMDME004G-A8A39','automotive-industrial-emmc'],
  ['eMMC','FEMDMW128G-88A19','automotive-industrial-emmc'],
  ['eMMC','FEMDRW032G-88A19','automotive-industrial-emmc'],
  ['eMMC','FSEIASLD-32G','automotive-industrial-emmc'],
  ['eMMC','FEMJNM032G-58C29','subsize-emmc'],
  ['eMMC','FEMKNN004G-58A42','subsize-emmc'],
  ['UFS','FEUDNN064G-C2G07','ufs'],
  ['UFS','FEUDME128G-C8H09','automotive-ufs'],
  ['SPI NAND','F35SQB001G-VWR','spi-nand'],
  ['SPI NAND','F35SQA512M-WWR','spi-nand'],
  ['SPI NAND','FS35ND04G-S2Y2QWFI000','spi-nand'],
  ['LPDDR','FLXC2002G-26','lpddr'],
  ['LPDDR','FLXC4008G-30','lpddr'],
  ['ePOP','FAPUB3208-58C29','epop']
 ] as const){
  const result=resolveSeries({category,modelNumber})
  assert.equal(result.seriesSlug,seriesSlug,`${modelNumber} 应归入 ${seriesSlug}`)
  assert.ok(result.reason.length>0,`${modelNumber} 必须给出判定依据`)
 }
})

test('缺料号时只在分类能唯一定位系列时兜底，分类新增系列后兜底自动失效',()=>{
 assert.equal(resolveSeries({category:'LPDDR'}).seriesSlug,'lpddr')
 assert.equal(resolveSeries({category:'ePOP'}).seriesSlug,'epop')
 assert.equal(resolveSeries({category:'eMMC'}).seriesSlug,null)
 assert.equal(resolveSeries({category:'UFS'}).seriesSlug,null)
 const twoLpddr=buildSeriesIndex([...SERIES_ROWS,{slug:'lpddr5',category:'LPDDR'}])
 assert.equal(resolveSeries({category:'LPDDR'},twoLpddr).seriesSlug,null)
 assert.equal(resolveSeries({category:'SPI NAND',modelNumber:'F35SQA001G-WWT'},twoLpddr).seriesSlug,'spi-nand')
})

test('官方文档里查不到的订货码段保持未归类，交给人工确认',()=>{
 for(const [category,modelNumber] of [
  ['eMMC','FEM6NN064G-A3N11'],
  ['eMMC','MEMDNN008G-W1N74'],
  ['eMMC','KMDH6001DM_B422'],
  ['LPDDR','FL5K4006G-62'],
  ['LPDDR','FLXW2004G-P1'],
  ['LPDDR','LXC2002G-26-AB'],
  ['LPDDR','LXW4003G-X6-AA'],
  ['LPDDR','MLXC4004G-W6']
 ] as const){
  const result=resolveSeries({category,modelNumber})
  assert.equal(result.seriesSlug,null,`${modelNumber} 无文档依据不应归类`)
  assert.match(result.reason,/无归类依据/)
 }
})

test('其他原厂的料号不挂到江波龙产品系列上',()=>{
 for(const [modelNumber,vendor] of [
  ['K4E6E304EB-EGCG','Samsung'],
  ['H9CCNNNCLTMLAR-NUM','SK hynix'],
  ['MT52L1G32D4PG-107 WT:B','Micron']
 ] as const){
  const result=resolveSeries({category:'LPDDR',modelNumber})
  assert.equal(result.seriesSlug,null,modelNumber)
  assert.ok(result.reason.includes(vendor),`${modelNumber} 应说明所属原厂`)
  assert.match(result.reason,/跨品牌资料库/)
 }
})

test('前缀判出的系列与记录自身分类冲突时不归类',()=>{
 const mismatch=resolveSeries({category:'UFS',modelNumber:'FEMDNN032G-A3A55'})
 assert.equal(mismatch.seriesSlug,null)
 assert.match(mismatch.reason,/冲突/)
 assert.equal(resolveSeries({modelNumber:'FEMDNN032G-A3A55'}).seriesSlug,'emmc')
})

test('版本与日期取 Revision History 表里最后一个版本',()=>{
 const horizontal=['LPDDR4X/LPDDR4 Datasheet FLXC2002G-26','Revision History','Version 1.0 1.1 1.2','Date 2020-10-14 2020-11-18 2023-12-14','Description Initial Release'].join('\n')
 assert.deepEqual(parseDatasheetMeta(horizontal),{version:'Rev 1.2',releasedAt:'2023-12-14',releasedAtSource:'revision-history',titleLine:'LPDDR4X/LPDDR4 Datasheet FLXC2002G-26'})
 const vertical=['FORESEE eMMC Datasheet FEMDNN032G-C9A55','564f4b87-71c2-44f0-8148-42c4f22626a5','Revision History','Version','Date','1.0','2023-09-27','江波龙电子 Confidential'].join('\n')
 assert.deepEqual(parseDatasheetMeta(vertical),{version:'Rev 1.0',releasedAt:'2023-09-27',releasedAtSource:'revision-history',titleLine:'FORESEE eMMC Datasheet FEMDNN032G-C9A55'})
 const dotted=['1Gbit SPI NAND Flash F35SQB001G Datasheet','Revision History','Rev. 1.0','Date 2025.10.14','1. Initial release'].join('\n')
 assert.deepEqual(parseDatasheetMeta(dotted),{version:'Rev 1.0',releasedAt:'2025-10-14',releasedAtSource:'revision-history',titleLine:'1Gbit SPI NAND Flash F35SQB001G Datasheet'})
})

test('标题被水印打散时按 Rev./Version 列头读表',()=>{
 const mangled=['Copyright D-00244','fideRnetviisaioln History','Rev.','Date','1.0','2021-03-16','1.1','2021-11-10','Changes Document Create.'].join('\n')
 assert.deepEqual(parseDatasheetMeta(mangled),{version:'Rev 1.1',releasedAt:'2021-11-10',releasedAtSource:'revision-history',titleLine:null})
})

test('下载水印的打印时间不算修订日期',()=>{
 const stampOnly=['FORESEE eMMC Datasheet E-01098081806078','Version 1.0','2024-03-26 09:46','901806078'].join('\n')
 const meta=parseDatasheetMeta(stampOnly)
 assert.equal(meta.version,'Rev 1.0')
 assert.equal(meta.releasedAt,null)
 assert.equal(meta.releasedAtSource,null)
 const broken=['FORESEE eMMC Datasheet E-01098081806078',':46 Table 32 HS400 Device Output Timing','2024-03-2:46'].join('\n')
 assert.equal(parseDatasheetMeta(broken).releasedAt,null)
})

test('没有修订表时只认首页页眉的版本与版权页日期',()=>{
 const header=['Rev. 1.2   FEMDNN032G-A3A55','Confidential           2021.05.17       LONGSYS ELECTRONICS RESERVES THE RIGHT TO CHANGE'].join('\n')
 assert.deepEqual(parseDatasheetMeta(header),{version:'Rev 1.2',releasedAt:'2021-05-17',releasedAtSource:'front-matter',titleLine:null})
})

test('目录里的 Revision History 行不会当成版本表',()=>{
 const withToc=['Revision History ....... 38','4 / 38','Longsys Copyright','Key Features','JEDEC Standard No. JESD84-B51','Revision History','Version','Date','1.0','2023-09-27'].join('\n')
 assert.equal(parseDatasheetMeta(withToc).version,'Rev 1.0')
 assert.equal(parseDatasheetMeta(withToc).releasedAt,'2023-09-27')
})

test('列头与数据同行排布的真实修订表按最后一行取日期',()=>{
 const rows=['Longsys','LPDDR Datasheet','FLXC4008G-30','Version 1.1','Revision History','Rev.        Date        Changes','1.0     2021-03-16','1.1     2021-11-10'].join('\n')
 assert.deepEqual(parseDatasheetMeta(rows),{version:'Rev 1.1',releasedAt:'2021-11-10',releasedAtSource:'revision-history',titleLine:null})
})

test('整篇重复的水印日期即使不带时钟也不当修订日期',()=>{
 const stamped=['FORESEE eMMC Datasheet E-01098 FEMDNN128G-A3V01 2024-03-26','Key Features 2024-03-26 HS400','Notes: 2024-03-26','Revision History','1.0  2024-03-26'].join('\n')
 const meta=parseDatasheetMeta(stamped)
 assert.equal(meta.releasedAt,null)
 assert.equal(meta.releasedAtSource,null)
})

test('列被水印打散只剩最早一行时，取页眉与表里最高的版本',()=>{
 const mangledCols=['LPDDR4X/LPDDR4 Datasheet FLXC2002G-26','Version 1.2','Revision History            Date       FLXC2002G-26','2020-10-14','2020-11-18','1.0      2023-12-14            Description'].join('\n')
 assert.deepEqual(parseDatasheetMeta(mangledCols),{version:'Rev 1.2',releasedAt:'2023-12-14',releasedAtSource:'revision-history',titleLine:'LPDDR4X/LPDDR4 Datasheet FLXC2002G-26'})
 const rowsOnly=['1Gbit SPI NAND Flash F35SQB001G','Revision History','Rev.         Date                        Changes','1.0     2025.10.14'].join('\n')
 assert.deepEqual(parseDatasheetMeta(rowsOnly),{version:'Rev 1.0',releasedAt:'2025-10-14',releasedAtSource:'revision-history',titleLine:null})
})

test('文档没印版本日期就不填，非法日期不接受',()=>{
 const none=['FORESEE Product Flyer','Ordering information FEMDNN064G-C9A61'].join('\n')
 assert.deepEqual(parseDatasheetMeta(none),{version:null,releasedAt:null,releasedAtSource:null,titleLine:null})
 const invalid=['Revision History','Version 1.2','Date 2022-13-45'].join('\n')
 assert.equal(parseDatasheetMeta(invalid).version,'Rev 1.2')
 assert.equal(parseDatasheetMeta(invalid).releasedAt,null)
})

test('PDF 文本里的订货码可以抽出来做型号关联',()=>{
 const tokens=partNumberTokens('Ordering FEMDNN032G-A3A55 and F35SQB001G-VWR, SPI interface only')
 assert.equal(tokens.has('FEMDNN032G-A3A55'),true)
 assert.equal(tokens.has('F35SQB001G-VWR'),true)
 assert.equal(tokens.has('SPI'),false)
})
