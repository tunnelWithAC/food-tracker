import type { MacroStats, TargetRecord } from './types'
import { dayOfWeek, parseISO } from './dates'

export const DEFAULT_TARGET: MacroStats = { kcal: 2100, protein: 140, carbs: 210, fat: 70 }

export function resolveTarget(records: TargetRecord[], dateISO: string): MacroStats {
  const dow = dayOfWeek(dateISO)
  const end = parseISO(dateISO)
  end.setHours(23, 59, 59, 999)
  const matching = records.filter(r =>
    new Date(r.setAt).getTime() <= end.getTime() &&
    (r.scope === 'all' || r.dayOfWeek === dow),
  )
  if (matching.length === 0) return DEFAULT_TARGET
  return matching.reduce((a, b) => (a.setAt >= b.setAt ? a : b)).targets
}
