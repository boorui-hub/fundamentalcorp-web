import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contactEmailChannels, contactEmailFor } from '../lib/contact-emails'

/* 页脚与合作页的邮箱全部来自后台站点设置：三个渠道按固定顺序输出，
   没填的渠道不出现；三者都空时才退回旧的单个联系邮箱。 */
test('contactEmailChannels 按一般→销售→合作顺序输出已填写的渠道', () => {
  const channels = contactEmailChannels({
    contactEmail: 'legacy@example.com',
    contactEmailPartners: ' partners@example.com ',
    contactEmailInfo: 'info@example.com',
    contactEmailSales: 'sales@example.com',
  })
  assert.deepEqual(channels, [
    { channel: 'info', address: 'info@example.com' },
    { channel: 'sales', address: 'sales@example.com' },
    { channel: 'partners', address: 'partners@example.com' },
  ])
})

test('contactEmailChannels 跳过空白渠道，三者全空时退回默认联系邮箱', () => {
  assert.deepEqual(contactEmailChannels({ contactEmailInfo: '  ', contactEmailSales: '', contactEmail: 'legacy@example.com' }), [
    { channel: 'info', address: 'legacy@example.com' },
  ])
  assert.deepEqual(contactEmailChannels({ contactEmailInfo: 'info@example.com', contactEmail: 'legacy@example.com' }).map(c => c.address), ['info@example.com'])
  assert.deepEqual(contactEmailChannels(null), [])
})

test('contactEmailFor 取指定渠道，未填时退回默认联系邮箱，否则为空串', () => {
  const settings = { contactEmail: 'legacy@example.com', contactEmailSales: 'sales@example.com' }
  assert.equal(contactEmailFor(settings, 'sales'), 'sales@example.com')
  assert.equal(contactEmailFor(settings, 'partners'), 'legacy@example.com')
  assert.equal(contactEmailFor({ contactEmailSales: 'sales@example.com' }, 'partners'), '')
  assert.equal(contactEmailFor(undefined, 'info'), '')
})
