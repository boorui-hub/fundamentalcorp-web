import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {extractSpecs, hasDataRow, marketingSize, mentionCount, missingRequiredFields} from '../lib/datasheet-specs'

const fixture = (name: string): string => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')

test('商规 eMMC 规格书：容量按 CapacityBytes 列折算，封装/尺寸/温度/电压取文档印出来的值', () => {
  const hit = extractSpecs(fixture('datasheet-emmc.txt'), 'FEMDNN032G-A3A55')
  assert.equal(hit.capacity?.value, '32GB')
  assert.equal(hit.package?.value, 'FBGA153')
  assert.equal(hit.dimensions?.value, '11.5*13*0.8 mm')
  assert.equal(hit.protocol?.value, 'eMMC 5.1')
  assert.equal(hit.interface?.value, 'HS400')
  assert.equal(hit.temperature?.value, '-25°C ~ +85°C')
  assert.equal(hit.voltage?.value, 'VCC 2.7-3.6V / VCCQ 1.7-1.95V / 2.7-3.6V')
  assert.equal(hit.dataRate?.value, '400MB/s')
  assert.equal(hit.bitWidth?.value, '1 bit (default), 4 bits, 8 bits')
  for (const field of Object.values(hit)) assert.ok(field.line.length > 0, '每个字段都要带命中的原文行')
})

test('SPI NAND 规格书：单料号文档取全 Density/温度/封装/电压，接口按文档写的 SPI 能力', () => {
  const hit = extractSpecs(fixture('datasheet-spi-nand.txt'), 'F35SQB002G-WWT')
  assert.equal(hit.capacity?.value, '2Gb')
  assert.equal(hit.temperature?.value, '-40°C ~ 85°C')
  assert.equal(hit.voltage?.value, '2.7V~3.6V')
  assert.match(hit.package?.value ?? '', /8-WSON/)
  assert.equal(hit.interface?.value, 'SPI (x1/x2/x4)')
  assert.equal(hit.bitWidth?.value, 'x1, x2, x4')
})

test('LPDDR 规格书：密度/速率/封装/尺寸/多路电压都来自 Ordering Information 那一行', () => {
  const hit = extractSpecs(fixture('datasheet-lpddr.txt'), 'FLXC4008G-30')
  assert.equal(hit.capacity?.value, '64Gb')
  assert.equal(hit.interface?.value, 'LPDDR4/LPDDR4X')
  assert.equal(hit.dataRate?.value, '4266Mbps')
  assert.equal(hit.package?.value, 'FBGA200')
  assert.equal(hit.dimensions?.value, '10*14.5*1.04 mm')
  assert.match(hit.voltage?.value ?? '', /1\.8V\/1\.1V/)
})

test('family 文档里两个料号各取自己那行；行窗口内温度有两种就判歧义、留空，不猜', () => {
  const text = fixture('datasheet-family-spi.txt')
  const wwt = extractSpecs(text, 'F35SQA512M-WWT')
  assert.equal(wwt.capacity?.value, '512Mb')
  assert.equal(wwt.temperature?.value, '-40°C ~ 85°C')
  assert.equal(wwt.voltage?.value, '2.7V~3.6V')

  const wwr = extractSpecs(text, 'F35SQA512M-WWR')
  assert.equal(wwr.capacity?.value, '512Mb')
  assert.equal(wwr.temperature, undefined, '换行把 -40~105 挤进了 WWR 的窗口，宁可不填')
})

test('水印页眉里出现料号不算数据行：只有页眉的文本取不到任何参数', () => {
  const headerNoise = 'FEMDNN032G-A3A55                                                    Rev. 1.2\nLongsys Electronics www.longsys.com\n'
  const hit = extractSpecs(headerNoise, 'FEMDNN032G-A3A55')
  assert.ok(hit.capacity === undefined && hit.package === undefined && hit.temperature === undefined)
  assert.deepEqual(missingRequiredFields(hit), ['capacity', 'interface', 'temperature', 'package'])
})

test('单颗料规格书：页眉反复印同一个码即可认定文档归属，即便订货行没有列特征', () => {
  const text = fixture('datasheet-flxc-single.txt')
  assert.ok(mentionCount(text, 'FLXC2002G-26') >= 2, '页眉+订货表+章节头都印了同一个码')
  assert.equal(hasDataRow(text, 'FLXC2002G-26'), false, '订货行只剩 10*15*1.0(max.) 和 LPDDR4/，挑不出列特征')
  const hit = extractSpecs(text, 'FLXC2002G-26')
  assert.equal(hit.capacity?.value, '16Gb')
  assert.equal(hit.interface?.value, 'LPDDR4/LPDDR4X')
  assert.equal(hit.dataRate?.value, '3733Mbps')
  assert.equal(hit.package?.value, 'FBGA200')
  assert.equal(hit.voltage?.value, '1.80V/1.10V/1.10V')
  assert.equal(hit.temperature, undefined, '温度表里 -25~+85 与 -55~+125 分行印，标签与值配不上对，宁可不填')
})

test('选型手册只提一次某个码：mentionCount=1，不能当成该料的规格书', () => {
  const selector = '24Gb     FLXC4003G-50  1.8V/1.1V/1.1V or 0.6V  1xnm -25°C to 85°C x32 LPDDR4x FBGA200 Tray 10*14.5*1.0mm Production\n'
  assert.equal(mentionCount(selector, 'FLXC4003G-50'), 1)
  assert.equal(mentionCount(selector, 'FLXC2002G-26'), 0)
  assert.equal(mentionCount(selector, 'AB'), 0, '太短的码不做判断')
})

test('字节数列折算标称容量', () => {
  assert.equal(marketingSize(31_037_849_600), '32GB')
  assert.equal(marketingSize(128_849_018_880), '128GB')
  assert.equal(marketingSize(3_758_096_384), '4GB')
  assert.equal(marketingSize(0), null)
  assert.equal(marketingSize(Number.NaN), null)
})

test('家族订货表：容量取紧挨料号的那一列，不会被同行的 User Area 或相邻行带跑', () => {
  const text = fixture('datasheet-emmc-family-order.txt')
  assert.equal(extractSpecs(text, 'FEMDNN064G-C9A61').capacity?.value, '64GB')
  assert.equal(extractSpecs(text, 'FEMDNN128G-C9A61').capacity?.value, '128GB')
  assert.equal(extractSpecs(text, 'FEMDNN256G-C9A61').capacity?.value, '256GB')
  assert.ok(
    !/IDA/.test(extractSpecs(text, 'FEMDNN064G-C9A61').capacity?.line ?? ''),
    '同一份文档的 Table 20 IDA Maximum Size 也在料号后面印 19GB，那不是容量',
  )
})

test('同一行印着 Operation 标签的温度才敢取；Storage 那一档不算工作温度', () => {
  const hit = extractSpecs(fixture('datasheet-emmc-family-order.txt'), 'FEMDNN064G-C9A61')
  assert.equal(hit.temperature?.value, '-25°C ~ +85°C')
  assert.ok(!/Storage/.test(hit.temperature?.line ?? ''), '出处行必须是 Operation 那一行')
})

test('官方文档自相矛盾（正文 -20~+70、表格 -25~+70）：温度留空交人工，不挑一个写进去', () => {
  const hit = extractSpecs(fixture('datasheet-emmc-temp-conflict.txt'), 'FEMDNN512G-C9C76')
  assert.equal(hit.capacity?.value, '512GB', '容量各行的值不冲突，照填')
  assert.equal(hit.temperature, undefined)
  assert.ok(missingRequiredFields(hit).includes('temperature'), '四项必填里就是温度缺着，交人工')
})
