import type { PlannedEntry } from './types'
import { addDays, dayOfWeek } from './dates'

export function nextWorkingDay(fromISO: string): string {
  let d = addDays(fromISO, 1)
  while (dayOfWeek(d) === 0 || dayOfWeek(d) === 6) d = addDays(d, 1)
  return d
}

export function sameDayNextWeek(fromISO: string): string {
  return addDays(fromISO, 7)
}

export function copyDay(planned: PlannedEntry[], fromISO: string, toISO: string): PlannedEntry[] {
  return planned
    .filter(p => p.date === fromISO)
    .map(p => ({ ...p, id: crypto.randomUUID(), date: toISO }))
}

export function copyWeek(planned: PlannedEntry[], fromStartISO: string, toStartISO: string): PlannedEntry[] {
  const out: PlannedEntry[] = []
  for (let i = 0; i < 7; i++) {
    out.push(...copyDay(planned, addDays(fromStartISO, i), addDays(toStartISO, i)))
  }
  return out
}
