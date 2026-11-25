import test from 'node:test'
import assert from 'node:assert/strict'
import {FAQ_COPY, faqSchemaItems} from '../templates/dark-tech/faq-copy'

test('每种语言的 FAQ 都能拍平成问答对，数量与原文一致', () => {
  for (const locale of ['zh', 'en', 'vi'] as const) {
    const items = faqSchemaItems(FAQ_COPY[locale])
    assert.equal(items.length, FAQ_COPY[locale].items.length, `${locale} 数量不一致`)
  }
})

test('答案文本完整可读：没有 undefined、没有标签、不残留模板占位', () => {
  const items = faqSchemaItems(FAQ_COPY.zh)
  for (const item of items) {
    assert.ok(item.question.trim().length > 0)
    assert.ok(item.answer.trim().length >= 20, `答案过短：${item.question}`)
    assert.equal(item.answer.includes('undefined'), false)
    assert.equal(/<[a-z/][^>]*>/i.test(item.answer), false)
    assert.equal(item.answer.includes('{'), false)
  }
})

test('卡片、流程、标准核对这几类块都进入答案，而不是被丢掉', () => {
  const items = faqSchemaItems(FAQ_COPY.zh)
  const moq = items.find(item => item.question.includes('MOQ'))
  assert.ok(moq)
  assert.ok(moq!.answer.length > 40)

  /* 契约变更（2026-11-24）：这一条原来是「你们有 AEC-Q100 认证吗」，
     在站内没有证书原件时，无论答"有"还是答"没有"都是替运营主体作声明。
     现在它改成按型号核对清单的形式，标准名只作为要核对的文件出现。
     所以断言从"答案提到认证"变成"标准名仍在答案里，且不构成认证结论"。 */
  const standards = items.find(item => item.question.includes('核对哪些行业与车规文件'))
  assert.ok(standards, '标准核对条目丢失')
  assert.ok(/AEC-Q100/.test(standards!.answer), '标准名应作为核对项保留')
  for (const item of faqSchemaItems(FAQ_COPY.zh)) {
    assert.doesNotMatch(item.answer, /我们(已|经)?通过|本站通过|已获得.{0,8}(认证|资质)/, `答案写成认证结论：${item.question}`)
  }
})
