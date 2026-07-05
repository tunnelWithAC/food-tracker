import { describe, it, expect } from 'vitest'
import { nextWorkingDay, sameDayNextWeek, copyDay, copyWeek } from './planner'
import type { PlannedEntry } from './types'

const entry = (id: string, date: string): PlannedEntry =>
  ({ id, date, ref: { kind: 'meal', id: 'm1' }, quantity: 1 })

describe('planner', () => {
  it('nextWorkingDay skips weekends', () => {
    expect(nextWorkingDay('2026-07-03')).toBe('2026-07-06') // Fri -> Mon
    expect(nextWorkingDay('2026-07-01')).toBe('2026-07-02') // Wed -> Thu
    expect(nextWorkingDay('2026-07-04')).toBe('2026-07-06') // Sat -> Mon
    expect(nextWorkingDay('2026-07-05')).toBe('2026-07-06') // Sun -> Mon
  })

  it('sameDayNextWeek adds 7 days', () => {
    expect(sameDayNextWeek('2026-07-03')).toBe('2026-07-10')
  })

  it('copyDay clones with new ids and target date (append semantics)', () => {
    const src = [entry('a', '2026-07-01'), entry('b', '2026-07-02')]
    const copies = copyDay(src, '2026-07-01', '2026-07-05')
    expect(copies).toHaveLength(1)
    expect(copies[0].date).toBe('2026-07-05')
    expect(copies[0].id).not.toBe('a')
  })

  it('copyWeek maps each of 7 offsets', () => {
    const src = [entry('a', '2026-07-01'), entry('b', '2026-07-07')]
    const copies = copyWeek(src, '2026-07-01', '2026-07-08')
    expect(copies.map(c => c.date).sort()).toEqual(['2026-07-08', '2026-07-14'])
  })
})
