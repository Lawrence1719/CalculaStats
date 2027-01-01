import type { StatisticsResults, ChartDataPoint, DistributionDataPoint } from './types';

// Format a number with appropriate decimal places
export const formatNumber = (num: number | null) => {
  if (num === null) return "N/A"
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num)
}


function medianOfSorted(values: number[]): number {
  const middle = Math.floor(values.length / 2)
  return values.length % 2 === 0
    ? (values[middle - 1] + values[middle]) / 2
    : values[middle]
}

// For odd samples exclude the median, except when it is the only value.
export function quartileHalves(sorted: number[]) {
  const size = Math.max(1, Math.floor(sorted.length / 2))
  return { lower: sorted.slice(0, size), upper: sorted.slice(-size) }
}

// Calculate all statistics
export const calculateStatistics = (numbers: number[]): StatisticsResults => {
  // Calculate count and sum
  const count = numbers.length
  const sum = numbers.reduce((acc, num) => acc + num, 0)
  
  // Calculate mean
  const mean = sum / count

  // Calculate median
  const sortedNumbers = [...numbers].sort((a, b) => a - b)
  const median = medianOfSorted(sortedNumbers)

  // Calculate mode
  const frequency: Record<number, number> = {}
  numbers.forEach((num) => {
    frequency[num] = (frequency[num] || 0) + 1
  })

  let maxFrequency = 0
  for (const num in frequency) {
    if (frequency[num] > maxFrequency) {
      maxFrequency = frequency[num]
    }
  }

  const distinct = Object.keys(frequency)
  const mode = distinct
    .filter((num) => frequency[Number(num)] === maxFrequency)
    .map(Number)

  // Calculate min, max, and range
  const min = sortedNumbers[0]
  const max = sortedNumbers[count - 1]
  const range = max - min

  // Calculate variance
  const variance = numbers.reduce((acc, num) => acc + Math.pow(num - mean, 2), 0) / numbers.length

  // Calculate standard deviation
  const standardDeviation = Math.sqrt(variance)

  const { lower, upper } = quartileHalves(sortedNumbers)
  const q1 = medianOfSorted(lower)
  const q3 = medianOfSorted(upper)

  // Calculate IQR (Interquartile Range)
  const iqr = q3 - q1

  // Calculate outliers (values below Q1 - 1.5*IQR or above Q3 + 1.5*IQR)
  const lowerBound = q1 - 1.5 * iqr
  const upperBound = q3 + 1.5 * iqr
  const outliers = sortedNumbers.filter(num => num < lowerBound || num > upperBound)

  return {
    mean,
    median,
    mode: maxFrequency === 1 || (distinct.length > 1 && mode.length === distinct.length) ? [] : mode,
    range,
    min,
    max,
    variance,
    standardDeviation,
    count,
    sum,
    q1,
    q3,
    iqr,
    outliers
  }
}

// Prepare data for the charts
export const prepareChartData = (numbers: number[]): ChartDataPoint[] => {
  if (numbers.length === 0) return []

  // Count frequency of each number
  const frequency: Record<number, number> = {}
  numbers.forEach((num) => {
    frequency[num] = (frequency[num] || 0) + 1
  })

  // Convert to chart data format
  return Object.keys(frequency)
    .map((num) => ({
      value: Number(num),
      frequency: frequency[Number(num)],
    }))
    .sort((a, b) => a.value - b.value)
}

// Prepare distribution data for line chart
export const prepareDistributionData = (numbers: number[]): DistributionDataPoint[] => {
  if (numbers.length === 0) return []

  let min = numbers[0]
  let max = numbers[0]
  for (const value of numbers) {
    min = Math.min(min, value)
    max = Math.max(max, value)
  }
  if (min === max) return [{ value: min, count: numbers.length }]

  // Scale opposite extremes before subtracting so the range stays finite.
  const scale = Number.isFinite(max - min) ? 1 : 2
  const range = max / scale - min / scale
  const binCount = Math.min(10, Math.ceil(range) + 1)
  const bins = Array.from({ length: binCount }, (_, i) => ({
    value: (min / scale + range * ((i + 0.5) / binCount)) * scale,
    count: 0,
  }))

  // Assign each sample once. The maximum belongs in the final bin.
  for (const value of numbers) {
    const position = (value / scale - min / scale) / range
    const index = Math.min(Math.floor(position * binCount), binCount - 1)
    bins[index].count++
  }

  return bins
}
