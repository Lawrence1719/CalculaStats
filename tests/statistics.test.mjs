import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateStatistics } from '../src/statistics.ts'

test('quartiles match the formula reference, excluding the middle value', () => {
  const values = [6, 2, 10, 8, 4]
  const { q1, median, q3, iqr } = calculateStatistics(values)
  assert.deepEqual([q1, median, q3, iqr], [3, 6, 9, 6])
  assert.deepEqual(values, [6, 2, 10, 8, 4])
})

test('quartiles handle singleton, even and odd half sizes', () => {
  for (const [values, expected] of [
    [[7], [7, 7, 7]],
    [[2, 6], [2, 4, 6]],
    [[1, 2, 3], [1, 2, 3]],
    [[1, 2, 3, 4], [1.5, 2.5, 3.5]],
    [[1, 2, 3, 4, 5, 6], [2, 3.5, 5]],
  ]) {
    const { q1, median, q3 } = calculateStatistics(values)
    assert.deepEqual([q1, median, q3], expected)
  }
})

test('outlier fences use the same quartiles as the breakdown', () => {
  assert.deepEqual(calculateStatistics([1, 2, 3, 4, 20]).outliers, [])
  assert.deepEqual(calculateStatistics([1, 2, 3, 4, 5, 6, 20]).outliers, [20])
})

test('equal frequencies have no mode, but a partial tie has multiple modes', () => {
  assert.deepEqual(calculateStatistics([2, 2]).mode, [2])
  assert.deepEqual(calculateStatistics([2, 2, 4, 4]).mode, [])
  assert.deepEqual(calculateStatistics([2, 2, 4, 4, 6]).mode, [2, 4])
})
