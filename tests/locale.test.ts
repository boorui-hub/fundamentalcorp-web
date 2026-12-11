import assert from 'node:assert/strict'
import test from 'node:test'
import { htmlLang, normalizeLocale, resolveSiteLocale, skipLinkLabel } from '../lib/locale'

test('站点默认语言为英文', () => {
  assert.equal(resolveSiteLocale(null), 'en')
  assert.equal(resolveSiteLocale(undefined), 'en')
  assert.equal(resolveSiteLocale('invalid'), 'en')
})

test('只有用户明确选择的语言 Cookie 优先于英文默认值', () => {
  assert.equal(resolveSiteLocale('zh-CN'), 'zh')
  assert.equal(resolveSiteLocale('vi-VN'), 'vi')
  assert.equal(resolveSiteLocale('en'), 'en')
  assert.equal(resolveSiteLocale('fr-FR'), 'en')
})

test('浏览器语言标签折叠到三种站点语言，未知语言返回 null', () => {
  assert.equal(normalizeLocale('zh-Hans-CN'), 'zh')
  assert.equal(normalizeLocale('VI'), 'vi')
  assert.equal(normalizeLocale('en-GB'), 'en')
  assert.equal(normalizeLocale('fr-FR'), null)
})

test('html lang 与跳转链接文案跟随站点语言', () => {
  assert.equal(htmlLang('zh'), 'zh-CN')
  assert.equal(htmlLang('en'), 'en-US')
  assert.equal(htmlLang('vi'), 'vi-VN')
  assert.equal(skipLinkLabel('en'), 'Skip to content')
})
