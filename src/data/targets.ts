import type { MacroStats, TargetRecord } from './types'
import { dayOfWeek, parseISO } from './dates'

export const DEFAULT_TARGET: MacroStats = { kcal: 2100, protein: 140, carbs: 210, fat: 70 }

export function resolveTarget(records: TargetRecord[], dateISO: string): MacroStats {
  const dow = dayOfWeek(dateISO)
  // End-of-day is local time (single-user, browser-local app); setAt ISO strings
  // compare as UTC epochs, so a record set near local midnight lands on the local day.
  const end = parseISO(dateISO)
  end.setHours(23, 59, 59, 999)
  const matching = records.filter(r =>
    new Date(r.setAt).getTime() <= end.getTime() &&
    (r.scope === 'all' || r.dayOfWeek === dow),
  )
  if (matching.length === 0) return DEFAULT_TARGET
  return matching.reduce((a, b) => (a.setAt >= b.setAt ? a : b)).targets
}
