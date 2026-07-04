import type { AppState, Food, Meal, LogEntry, PlannedEntry, TargetRecord, WeightEntry } from './types'
import { addDays } from './dates'

const FOODS: Food[] = [
  { id: 'rolled-oats', name: 'Rolled oats', servingSize: 80, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 300, protein: 10, carbs: 50, fat: 6 } },
  { id: 'banana', name: 'Banana', servingSize: 1, servingUnit: 'unit', category: 'PRODUCE', perServing: { kcal: 105, protein: 1, carbs: 27, fat: 0 } },
  { id: 'chicken-breast', name: 'Chicken breast', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 165, protein: 31, carbs: 0, fat: 4 } },
  { id: 'mixed-salad', name: 'Mixed salad', servingSize: 100, servingUnit: 'g', category: 'PRODUCE', perServing: { kcal: 80, protein: 2, carbs: 6, fat: 6 } },
  { id: 'basmati-rice', name: 'Basmati rice', servingSize: 100, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 130, protein: 3, carbs: 28, fat: 0 } },
  { id: 'salmon-fillet', name: 'Salmon fillet', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 208, protein: 20, carbs: 0, fat: 13 } },
  { id: 'greek-yogurt', name: 'Greek yogurt', servingSize: 200, servingUnit: 'g', category: 'DAIRY', perServing: { kcal: 220, protein: 20, carbs: 9, fat: 11 } },
]

const MEALS: Meal[] = [
  { id: 'oats-banana', name: 'Oats + banana', items: [{ foodId: 'rolled-oats', quantity: 80 }, { foodId: 'banana', quantity: 1 }] },
  { id: 'chicken-salad', name: 'Chicken salad', items: [{ foodId: 'chicken-breast', quantity: 200 }, { foodId: 'mixed-salad', quantity: 200 }] },
  { id: 'rice-chicken', name: 'Rice + chicken', items: [{ foodId: 'basmati-rice', quantity: 300 }, { foodId: 'chicken-breast', quantity: 200 }] },
]

const WEIGHT_VALUES = [
  75.3, 75.1, 75.2, 75.0, 74.9, 75.0, 74.8, 74.9, 74.7, 74.8,
  74.6, 74.4, 74.5, 74.2,
]

export function seedState(todayIso: string): AppState {
  const logEntries: LogEntry[] = [
    { id: 'seed-log-1', date: todayIso, hourSlot: 8, ref: { kind: 'food', id: 'rolled-oats' }, quantity: 80, loggedAt: `${todayIso}T08:00:00.000Z` },
    { id: 'seed-log-2', date: todayIso, hourSlot: 8, ref: { kind: 'food', id: 'banana' }, quantity: 1, loggedAt: `${todayIso}T08:00:00.000Z` },
    { id: 'seed-log-3', date: todayIso, hourSlot: 12, ref: { kind: 'meal', id: 'chicken-salad' }, quantity: 1, loggedAt: `${todayIso}T12:00:00.000Z` },
  ]

  const day1 = addDays(todayIso, 1)
  const day2 = addDays(todayIso, 2)
  const day3 = addDays(todayIso, 3)

  const plannedEntries: PlannedEntry[] = [
    { id: 'seed-planned-1', date: todayIso, ref: { kind: 'meal', id: 'oats-banana' }, quantity: 1 },
    { id: 'seed-planned-2', date: todayIso, ref: { kind: 'meal', id: 'chicken-salad' }, quantity: 1 },
    { id: 'seed-planned-3', date: day1, ref: { kind: 'food', id: 'greek-yogurt' }, quantity: 200 },
    { id: 'seed-planned-4', date: day1, ref: { kind: 'meal', id: 'rice-chicken' }, quantity: 1 },
    { id: 'seed-planned-5', date: day2, ref: { kind: 'meal', id: 'rice-chicken' }, quantity: 1 },
    { id: 'seed-planned-6', date: day3, ref: { kind: 'meal', id: 'rice-chicken' }, quantity: 1 },
  ]

  // The base "all" target is set first; per-day-of-week overrides are appended a
  // minute later, matching real usage where a user sets a base target then toggles
  // "custom per day" on. `resolveTarget` picks the latest matching record on ties by
  // array order, so the dow records must be strictly newer than the `all` record for
  // them to actually take effect.
  const baseDay = addDays(todayIso, -30)
  const setAt = `${baseDay}T09:00:00.000Z`
  const dowSetAt = `${baseDay}T09:01:00.000Z`
  const targetRecords: TargetRecord[] = [
    { setAt, scope: 'all', targets: { kcal: 2100, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 1, targets: { kcal: 2100, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 2, targets: { kcal: 2100, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 3, targets: { kcal: 2100, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 4, targets: { kcal: 2100, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 5, targets: { kcal: 2300, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 6, targets: { kcal: 2500, protein: 140, carbs: 210, fat: 70 } },
    { setAt: dowSetAt, scope: 'dow', dayOfWeek: 0, targets: { kcal: 2300, protein: 140, carbs: 210, fat: 70 } },
  ]

  const weightEntries: WeightEntry[] = WEIGHT_VALUES.map((valueKg, i) => ({
    date: addDays(todayIso, i - (WEIGHT_VALUES.length - 1)),
    valueKg,
  }))

  return {
    foods: FOODS,
    meals: MEALS,
    logEntries,
    plannedEntries,
    weightEntries,
    targetRecords,
    settings: {
      timelineRange: { startHour: 7, endHour: 22 },
      weightUnit: 'kg',
      customPerDay: true,
    },
  }
}
