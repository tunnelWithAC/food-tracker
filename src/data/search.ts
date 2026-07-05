import type { Food, Meal, LogEntry, EntryRef } from './types'

export interface SearchResult { ref: EntryRef; name: string }

export function refKey(ref: EntryRef): string {
  return `${ref.kind}:${ref.id}`
}

export function lastTrackedMap(entries: LogEntry[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const e of entries) {
    const k = refKey(e.ref)
    const prev = map.get(k)
    if (!prev || e.loggedAt > prev) map.set(k, e.loggedAt)
  }
  return map
}

export function searchItems(query: string, foods: Food[], meals: Meal[], logEntries: LogEntry[]): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const foodById = Object.fromEntries(foods.map(f => [f.id, f]))

  const results: SearchResult[] = [
    ...foods
      .filter(f => f.name.toLowerCase().includes(q))
      .map(f => ({ ref: { kind: 'food' as const, id: f.id }, name: f.name })),
    ...meals
      .filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.items.some(it => foodById[it.foodId]?.name.toLowerCase().includes(q)))
      .map(m => ({ ref: { kind: 'meal' as const, id: m.id }, name: m.name })),
  ]

  const last = lastTrackedMap(logEntries)
  return results.sort((a, b) => {
    const la = last.get(refKey(a.ref))
    const lb = last.get(refKey(b.ref))
    if (la && lb) return lb.localeCompare(la)
    if (la) return -1
    if (lb) return 1
    return a.name.localeCompare(b.name)
  })
}
