import { describe, test, expect } from 'vitest'
import { upsertWeight, weightDelta, toDisplay, fromDisplay } from './weight'

describe('weight helpers', () => {
  test('upsert replaces same-day entry (one entry per day)', () => {
    let entries = upsertWeight([], '2026-07-01', 74.5)
    entries = upsertWeight(entries, '2026-07-02', 74.2)
    entries = upsertWeight(entries, '2026-07-02', 74.3)
    expect(entries).toHaveLength(2)
    expect(entries[1]).toEqual({ date: '2026-07-02', valueKg: 74.3 })
  })

  test('delta vs previous recorded day; first entry has none', () => {
    const entries = [
      { date: '2026-06-30', valueKg: 74.6 },
      { date: '2026-07-02', valueKg: 74.3 },
    ]
    expect(weightDelta(entries, '2026-06-30')).toBeNull()
    expect(weightDelta(entries, '2026-07-02')).toBe(-0.3)
  })

  test('delta normalizes negative zero to positive zero', () => {
    const entries = [
      { date: '2026-07-01', valueKg: 74.3 },
      { date: '2026-07-02', valueKg: 74.25 },
    ]
    expect(Object.is(weightDelta(entries, '2026-07-02'), -0)).toBe(false)
  })

  test('kg/lb conversion round-trips to 1dp', () => {
    expect(toDisplay(74.2, 'kg')).toBe(74.2)
    expect(toDisplay(74.2, 'lb')).toBe(163.6)
    expect(fromDisplay(163.6, 'lb')).toBeCloseTo(74.2, 1)
  })
})
