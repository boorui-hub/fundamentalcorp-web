import {test} from 'node:test'
import assert from 'node:assert/strict'
import {documentGroup, libraryByGroup, modelNumbersOf, searchLibraryDocs, sortLibraryDocs, type LibraryDoc} from '../lib/document-library'

type ModelRow = Parameters<typeof modelNumbersOf>[1][number]
const row = (id: number, modelNumber: string | null, seriesId?: number): ModelRow => ({
  id,
  modelNumber,
  series: seriesId === undefined ? null : ({id: seriesId} as ModelRow['series'])
})

const doc = (over: Partial<LibraryDoc>): LibraryDoc => ({
  id: over.id ?? 1,
  title: over.title ?? 'FORESEE eMMC 产品单页',
  distribution: 'public',
  group: documentGroup(over.title, []),
  linkedModels: over.linkedModels ?? [],
  ...over
})

test('a guide titled as a selection guide groups as a cross-line document regardless of links', () => {
  assert.equal(documentGroup('FORESEE 嵌入式存储选型指南（中文）', ['eMMC', 'UFS']), 'guide')
  assert.equal(documentGroup('FORESEE Industrial Storage Product Selector Guide', ['eMMC']), 'guide')
})

test('documents spanning two product lines group as guides, a single line keeps its category', () => {
  assert.equal(documentGroup('FORESEE 产品手册', ['eMMC', 'UFS']), 'guide')
  assert.equal(documentGroup('FORESEE 车规级 eMMC 产品详情', ['eMMC', 'eMMC']), 'eMMC')
})

test('unlinked documents fall back to the product line named in their own title', () => {
  assert.equal(documentGroup('FORESEE SPI NAND Flash 产品单页（中文 V3）', []), 'SPI NAND')
  assert.equal(documentGroup('FORESEE UFS Product Flyer (EN)', []), 'UFS')
  assert.equal(documentGroup('FORESEE DDR3L Product Flyer (EN V1)', []), 'other')
})

test('unknown categories and empty titles never crash the grouping', () => {
  assert.equal(documentGroup(undefined, [undefined, null, 'DDR3L']), 'other')
  assert.equal(documentGroup('', ['ePOP']), 'ePOP')
})

test('library buckets follow the declared group order with newest document first inside a group', () => {
  const docs = sortLibraryDocs([
    doc({id: 1, title: 'FORESEE UFS 单页', releasedAt: '2023-01-01T00:00:00.000Z', group: 'UFS'}),
    doc({id: 2, title: 'FORESEE eMMC 单页', releasedAt: '2024-07-24T00:00:00.000Z', group: 'eMMC'}),
    doc({id: 3, title: 'FORESEE eMMC 旧单页', releasedAt: '2022-04-01T00:00:00.000Z', group: 'eMMC'})
  ])
  assert.deepEqual(docs.map((d) => d.id), [2, 3, 1])
  assert.deepEqual(libraryByGroup(docs).map((b) => [b.group, b.docs.map((d) => d.id)]), [['eMMC', [2, 3]], ['UFS', [1]]])
})

test('a document lists the part numbers it is explicitly linked to, sorted', () => {
  assert.deepEqual(modelNumbersOf({products: [2, 1]}, [row(1, 'FEMDME008G-A8A43'), row(2, 'FEMDME004G-A8A39'), row(3, 'FEUDME064G-B8A19')]), ['FEMDME004G-A8A39', 'FEMDME008G-A8A43'])
})

test('a series link expands to every model in that series and merges with explicit links without duplicates', () => {
  const rows = [row(1, 'F35SQA001G-WWT', 7), row(2, 'F35SQA002G-WWT', 7), row(3, 'FEUDNN128G-C2A56', 8)]
  assert.deepEqual(modelNumbersOf({series: [7]}, rows), ['F35SQA001G-WWT', 'F35SQA002G-WWT'])
  assert.deepEqual(modelNumbersOf({products: [3], series: [7]}, rows), ['F35SQA001G-WWT', 'F35SQA002G-WWT', 'FEUDNN128G-C2A56'])
})

test('models without a confirmed part number and unlinked documents never yield an empty label', () => {
  assert.deepEqual(modelNumbersOf({series: [7]}, [row(1, null, 7), row(2, '  ', 7)]), [])
  assert.deepEqual(modelNumbersOf({}, [row(1, 'F35SQA001G-WWT', 7)]), [])
})

const searchable = [
  doc({id: 1, title: 'FORESEE 工业宽温级 eMMC 5.1 产品详情', summary: '面向工控与车载的宽温 eMMC', linkedModels: ['FEMDME008G-A8A43']}),
  doc({id: 2, title: 'FORESEE SPI NAND Flash 产品单页（英文）', summary: 'Serial NAND flyer', linkedModels: ['F35ND04G-S2Y2QWFI000']}),
  doc({id: 3, title: 'FORESEE 嵌入式存储选型指南（中文）', linkedModels: []})
]

test('an empty or blank query keeps the full document list in order', () => {
  assert.deepEqual(searchLibraryDocs(searchable, '').map((d) => d.id), [1, 2, 3])
  assert.deepEqual(searchLibraryDocs(searchable, '   ').map((d) => d.id), [1, 2, 3])
})

test('search matches titles and summaries case-insensitively', () => {
  assert.deepEqual(searchLibraryDocs(searchable, 'emmc').map((d) => d.id), [1])
  assert.deepEqual(searchLibraryDocs(searchable, 'SERIAL nand').map((d) => d.id), [2])
  assert.deepEqual(searchLibraryDocs(searchable, '宽温').map((d) => d.id), [1])
})

test('a part number finds the documents that cover it, with or without the hyphen', () => {
  assert.deepEqual(searchLibraryDocs(searchable, 'F35ND04G-S2Y2QWFI000').map((d) => d.id), [2])
  assert.deepEqual(searchLibraryDocs(searchable, 'f35nd04gs2y2qwfi000').map((d) => d.id), [2])
  assert.deepEqual(searchLibraryDocs(searchable, 'femdmE008g').map((d) => d.id), [1])
})

test('multiple keywords must all appear in the same document', () => {
  assert.deepEqual(searchLibraryDocs(searchable, 'foresee emmc 宽温').map((d) => d.id), [1])
  assert.deepEqual(searchLibraryDocs(searchable, 'emmc nand').map((d) => d.id), [])
  assert.deepEqual(searchLibraryDocs(searchable, '不存在的资料').map((d) => d.id), [])
})
