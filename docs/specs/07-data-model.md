# 07 · Data Model & Persistence

**Implements:** cross-cutting support for all screens. Grounded in PRD §1 (single-user, no accounts), §7.4 (target history), §7 (foods/meals/stats).

MVP is **single-user, no backend, always-online, no offline support** (PRD §3, §6). Persist locally (e.g. `localStorage`/IndexedDB) behind a small data layer so it can later be swapped for a real store. **No auth, no sync, no multi-user.**

## Core entities

### Food (PRD glossary)
Sourced from a **one-off load of the OpenNutrition database** (Phase 1). Custom entry is **Phase 2 — out of scope**.
```
Food {
  id
  name
  servingSize        // weight / ml / etc., the unit quantity is expressed in
  per-serving stats: { kcal, protein, carbs, fat }
}
```

### Meal (PRD glossary)
A user-created combination of foods. Created via "Add meal" in Settings, from a logged timeline meal, or via "Save as meal" in the shopping reverse-flow (`04`).
```
Meal { id, name, items: [{ foodId, quantity }] }   // stats derived from items
```

### Log entry (tracking, §7.1)
```
LogEntry { id, date, hourSlot, ref: Food|Meal, quantity }   // stats derived
```
Day total + slot totals are **derived** aggregates, never stored denormalized as truth.

### Planned entry (planning, §7.2)
```
PlannedEntry { id, date, ref: Food|Meal, quantity }
```
Copy day/week **appends** these (never overwrite).

### Weight entry (§7.5)
```
WeightEntry { date, value }   // one per day; re-logging same day edits in place
```

### Target record (§7.4) — time-versioned, do NOT overwrite
Store an append-only, time-ordered history so any past day resolves to the target in effect then, and per-day-of-week acts as a recurring template.
```
TargetRecord {
  setAt,                        // timestamp the change was made
  scope: 'all' | 'dow',
  dayOfWeek?,                   // when scope = 'dow'
  targets: { kcal, protein, carbs, fat }
}
```
Resolving a day's target = the most recent `TargetRecord` (by `setAt`) whose scope/day matches, that was set **on or before** that day. Never mutate or delete history.

## Settings (§7.6)
```
Settings {
  timelineRange: { startHour: 7, endHour: 22 },   // §7.1
  weightUnit: 'kg' | 'lb',                          // §7.5
  // target macro config lives in TargetRecord history above
}
```

## Derived / computed
- Slot stats, day stats, planner-day stats, shopping-list quantities, weight deltas, trend series — all **computed** from the entities above. Keep one set of pure aggregation helpers shared across tracking + planning.

## Seed data
Seed the mock values shown in the wireframes (the Jun 24 week meals, weights, targets) so screens render on first load without a real OpenNutrition import.
