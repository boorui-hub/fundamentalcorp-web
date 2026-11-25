import {test} from 'node:test'
import assert from 'node:assert/strict'
import {productRowMeta, productRowTitle} from '../lib/search-shared'

test('a product search row is titled by its order code, not its marketing name', () => {
  assert.equal(productRowTitle({modelNumber: 'FEMDME064G-A8A58', name: 'FORESEE Automotive eMMC Grade2 64GB MLC'}), 'FEMDME064G-A8A58')
})

test('rows without an order code fall back to the name instead of an empty title', () => {
  assert.equal(productRowTitle({modelNumber: '   ', name: 'FORESEE 小尺寸 eMMC'}), 'FORESEE 小尺寸 eMMC')
  assert.equal(productRowTitle({}), '')
})

test('the spec line lists only the parameters that actually exist, in a fixed order', () => {
  assert.equal(
    productRowMeta({category: 'eMMC', capacity: '64GB', interface: 'HS400', nandFlash: 'MLC', temperature: '-40°C~105°C', package: '15x11mm'}),
    'eMMC · 64GB · HS400 · MLC · -40°C~105°C · 15x11mm'
  )
  assert.equal(productRowMeta({category: 'eMMC', capacity: '64GB'}), 'eMMC · 64GB')
  assert.equal(productRowMeta({}), '')
})
