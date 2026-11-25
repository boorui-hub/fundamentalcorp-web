import assert from 'node:assert/strict'
import {test} from 'node:test'
import {
  ALLOW_ALL,
  CONSENT_COOKIE,
  CONSENT_VERSION,
  DENY_ALL,
  consentCookie,
  consentFrame,
  googleConsent,
  needsConsentPrompt,
  parseConsent,
  sanitizeTagId,
  serializeConsent,
  tagPlan,
  tagUrls,
  type ConsentPurposes,
} from '../lib/consent'
import {CONSENT_COPY, consentCopy, cookiePolicySections, purposeRows} from '../lib/consent-copy'

const choice = (over: Partial<ConsentPurposes> = {}): ConsentPurposes => ({...DENY_ALL, ...over})

test('同意 cookie 解析：坏数据一律当作没选过，绝不按默认值放行', () => {
  assert.equal(parseConsent(null), null)
  assert.equal(parseConsent(''), null)
  assert.equal(parseConsent('{'), null)
  assert.equal(parseConsent('{"v":99,"a":1,"ad":1,"ap":1,"au":1,"t":"x"}'), null, '版本对不上要重新问')
  assert.equal(parseConsent('{"v":1,"a":1,"t":"x"}'), null, '缺一个用途就当数据不完整')
  assert.equal(parseConsent('{"v":1,"a":1,"ad":0,"ap":0,"au":0,"t":"x"}')?.granted.analytics, true)
  assert.equal(parseConsent('{"v":1,"a":1,"ad":0,"ap":0,"au":0,"t":"x"}')?.granted.ads, false)
})

test('同意 cookie 读写往返，并且带版本与时间', () => {
  const raw = serializeConsent(ALLOW_ALL, '2026-10-24T00:00:00.000Z')
  const parsed = parseConsent(raw)
  assert.ok(parsed)
  assert.deepEqual(parsed.granted, ALLOW_ALL)
  assert.equal(parsed.updatedAt, '2026-10-24T00:00:00.000Z')
  assert.equal(JSON.parse(raw).v, CONSENT_VERSION)
  assert.match(consentCookie(raw), /^ic_consent=.+; path=\/; max-age=\d{6,}; SameSite=Lax$/)
  assert.ok(consentCookie(raw).includes(encodeURIComponent(raw).slice(0, 12)), 'cookie 值要转义后写入')
  assert.equal(CONSENT_COOKIE, 'ic_consent')
})

test('Google Consent Mode v2 四类信号：只有印在开关上的那几项才是 granted', () => {
  assert.deepEqual(googleConsent(choice({analytics: true})), {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_personalization: 'denied',
    ad_user_data: 'denied',
  })
  assert.deepEqual(googleConsent(DENY_ALL).ad_storage, 'denied')
  assert.deepEqual(googleConsent(ALLOW_ALL), {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_personalization: 'granted',
    ad_user_data: 'granted',
  })
  assert.deepEqual(googleConsent(choice({ads: true, adPersonalization: true})).ad_personalization, 'granted')
})

test('投放账号 ID 走白名单：不合法就当没填，绝不拼进脚本地址', () => {
  assert.equal(sanitizeTagId('GTM-WXKB6PX', 'gtm'), 'GTM-WXKB6PX')
  assert.equal(sanitizeTagId(' g-12abc34def ', 'ga4'), 'G-12ABC34DEF', '大小写与空格容忍，输出统一大写')
  assert.equal(sanitizeTagId('GTM-";alert(1)//', 'gtm'), null)
  assert.equal(sanitizeTagId('https://x.test/gtm.js', 'gtm'), null)
  assert.equal(sanitizeTagId('G-1', 'ga4'), null)
  assert.equal(sanitizeTagId(undefined, 'ga4'), null)
  assert.equal(sanitizeTagId('GTM-WXKB6PX', 'ga4'), null, '前缀不匹配类型')
})

test('没填账号 ID 就完全不扰民：不加载第三方、也不弹同意条', () => {
  assert.equal(needsConsentPrompt({}), false)
  assert.equal(needsConsentPrompt({gtmId: '  ', ga4Id: null}), false)
  assert.equal(needsConsentPrompt({gtmId: 'GTM-BAD;ID', ga4Id: null}), false, '填了但不合法等于没填')
  assert.equal(needsConsentPrompt({gtmId: 'GTM-WXKB6PX'}), true)
})

test('加载计划：拒绝即一个第三方字节都不下发', () => {
  const ids = {gtmId: 'GTM-WXKB6PX', ga4Id: 'G-ABC12345'}
  assert.deepEqual(tagPlan({...ids, choice: null}), {gtm: null, ga4: null, load: false}, '还没选，不加载')
  assert.deepEqual(tagPlan({...ids, choice: {granted: DENY_ALL, updatedAt: 'x'}}), {gtm: null, ga4: null, load: false})
  const analyticsOnly = tagPlan({...ids, choice: {granted: choice({analytics: true}), updatedAt: 'x'}})
  assert.equal(analyticsOnly.load, true)
  assert.deepEqual({gtm: analyticsOnly.gtm, ga4: analyticsOnly.ga4}, {gtm: 'GTM-WXKB6PX', ga4: 'G-ABC12345'})
  assert.deepEqual(tagPlan({gtmId: 'GTM-WXKB6PX', choice: {granted: ALLOW_ALL, updatedAt: 'x'}}), {
    gtm: 'GTM-WXKB6PX',
    ga4: null,
    load: true,
  })
})

test('三语文案键必须一一对应，缺一个语言就构建失败', () => {
  const zh = Object.keys(CONSENT_COPY.zh).sort()
  assert.deepEqual(Object.keys(CONSENT_COPY.en).sort(), zh)
  assert.deepEqual(Object.keys(CONSENT_COPY.vi).sort(), zh)
  for (const locale of ['zh', 'en', 'vi'] as const) {
    for (const [key, value] of Object.entries(CONSENT_COPY[locale])) {
      assert.ok(value.trim().length > 0, `${locale}.${key} 不能是空串`)
    }
  }
  assert.equal(consentCopy('vi').accept.length > 0, true)
})

test('Cookie 政策页每一段都写满三语，且只讲站内真实发生的事', () => {
  const sections = cookiePolicySections('vi')
  assert.ok(sections.length >= 4, '至少讲清：存什么、第三方、时长、怎么改')
  for (const section of sections) {
    assert.ok(section.title.trim() && section.body.trim(), '段落不能只有标题')
  }
  assert.equal(cookiePolicySections('zh').length, cookiePolicySections('en').length)
})

test('设置面板的四行与 cookie 里的四个开关是同一批', () => {
  assert.deepEqual(
    purposeRows('zh').map(row => row.key),
    ['analytics', 'ads', 'adPersonalization', 'adUserData'],
  )
  for (const locale of ['zh', 'en', 'vi'] as const) {
    for (const row of purposeRows(locale)) {
      assert.ok(row.title.trim() && row.description.trim(), `${locale}.${row.key} 缺标题或说明`)
    }
  }
})

/* 契约变化（2026-10-24 的真实验证脚本抓到）：ConsentFrame 不再导出 gtm / ga4 两个 script 地址，
   第三方脚本改由首屏内联脚本在写完同意信号之后 createElement 注入。原因：React 会把 <head> 里
   带 async 的外部脚本搬到内联脚本前面，写在 HTML 里的顺序并不可信，gtag.js 可能抢在
   consent default 之前开始采集。下面三条位置断言就是在钉住「信号一定早于注入」这件事。 */
test('首屏脚本装载：没同意时连第三方地址都不该出现，同意后也在内联脚本里按顺序注入', () => {
  const ids = {gtmId: 'GTM-WXKB6PX', ga4Id: 'G-ABC12345'}
  const clean = consentFrame(ids, null)
  assert.equal(clean.prompt, true, '填了 ID 又没记过选择，要弹横幅')
  assert.ok(!/googletagmanager/.test(clean.bootstrap), '内联脚本只放第一方桩函数，不写外部地址')
  assert.match(clean.bootstrap, /'consent','default'/)
  assert.ok(!/'consent','update'/.test(clean.bootstrap), '还没选过，不发 update')
  assert.ok(!/createElement/.test(clean.bootstrap), '没选过就没有任何注入动作')

  const denied = consentFrame(ids, {granted: DENY_ALL, updatedAt: 'x'})
  assert.equal(denied.prompt, false, '已经表过态就不再打扰')
  assert.ok(!/googletagmanager/.test(denied.bootstrap))
  assert.ok(!/createElement/.test(denied.bootstrap), '全部拒绝＝一个第三方字节都不下发')

  const granted = consentFrame(ids, {granted: ALLOW_ALL, updatedAt: 'x'})
  const defaultAt = granted.bootstrap.indexOf("'consent','default'")
  const updateAt = granted.bootstrap.indexOf("'consent','update'")
  const injectAt = granted.bootstrap.indexOf('googletagmanager')
  assert.ok(defaultAt >= 0 && defaultAt < updateAt && updateAt < injectAt, '同意信号排在脚本注入之前')
  assert.ok(granted.bootstrap.includes('https://www.googletagmanager.com/gtm.js?id=GTM-WXKB6PX'))
  assert.ok(granted.bootstrap.includes('https://www.googletagmanager.com/gtag/js?id=G-ABC12345'))
  assert.ok(granted.bootstrap.includes('"analytics_storage":"granted"'))
  assert.match(granted.bootstrap, /gtag\('config',"G-ABC12345"\)/, 'GA4 需要 config 才真正开始统计')

  const uncleanIds = consentFrame({gtmId: 'GTM-";alert(1)//', ga4Id: null}, {granted: ALLOW_ALL, updatedAt: 'x'})
  assert.ok(!/googletagmanager/.test(uncleanIds.bootstrap), '不合法 ID 不拼进地址')
  assert.equal(consentFrame({gtmId: 'GTM-";alert(1)//', ga4Id: null}, null).prompt, false, '填了但不合法等于没填，也不用弹横幅')
  assert.deepEqual(tagUrls({gtmId: 'GTM-WXKB6PX', ga4Id: '  '}), {
    gtm: 'https://www.googletagmanager.com/gtm.js?id=GTM-WXKB6PX',
    ga4: null,
  })
})
