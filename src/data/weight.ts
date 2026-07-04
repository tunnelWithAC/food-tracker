import type { WeightEntry } from './types'

const KG_PER_LB = 0.45359237

export function upsertWeight(entries: WeightEntry[], date: string, valueKg: number): WeightEntry[] {
  return [...entries.filter(e => e.date !== date), { date, valueKg }]
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function weightDelta(sortedEntries: WeightEntry[], date: string): number | null {
  const idx = sortedEntries.findIndex(e => e.date === date)
  if (idx <= 0) return null
  const delta = +(sortedEntries[idx].valueKg - sortedEntries[idx - 1].valueKg).toFixed(1)
  return delta === 0 ? 0 : delta
}

export function toDisplay(valueKg: number, unit: 'kg' | 'lb'): number {
  return unit === 'kg' ? +valueKg.toFixed(1) : +(valueKg / KG_PER_LB).toFixed(1)
}

export function fromDisplay(value: number, unit: 'kg' | 'lb'): number {
  return unit === 'kg' ? value : value * KG_PER_LB
}
