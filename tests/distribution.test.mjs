import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareDistributionData } from '../src/statistics.ts'

test('empty and constant samples need no range division', () => {
  assert.deepEqual(prepareDistributionData([]), [])
  assert.deepEqual(prepareDistributionData([4, 4]), [{ value: 4, count: 2 }])
})

test('integer and fractional bin centers stay in numeric order', () => {
  const bins = prepareDistributionData([5, 1, 3])
  assert.deepEqual(bins.map(bin => bin.count), [1, 0, 1, 0, 1])
  assert.equal(bins[2].value, 3)
})

test('rounding at the upper edge never drops the maximum', () => {
  const bins = prepareDistributionData([1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(bins.map(bin => bin.count), [1, 1, 1, 1, 1, 1, 1])
})

test('decimal and negative ranges count every sample once, in bounds', () => {
  for (const values of [[0, 0.1, 0.2, 0.3], [-3.5, -1, 0, 0, 2.75], [0, 1, 10, 10]]) {
    const bins = prepareDistributionData(values)
    assert.equal(bins.reduce((total, bin) => total + bin.count, 0), values.length)
    assert.ok(bins.length <= 10)
    assert.ok(bins[0].value >= values[0])
    assert.ok(bins.at(-1).value <= values.at(-1))
  }
})

test('finite opposite extremes do not overflow the range', () => {
  const bins = prepareDistributionData([-Number.MAX_VALUE, 0, Number.MAX_VALUE])
  assert.ok(bins.every(bin => Number.isFinite(bin.value)))
  assert.equal(bins[0].count, 1)
  assert.equal(bins.at(-1).count, 1)
  assert.equal(bins.reduce((total, bin) => total + bin.count, 0), 3)
})
