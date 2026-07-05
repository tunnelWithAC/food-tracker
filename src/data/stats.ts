import type { MacroStats, Food, Meal, EntryRef } from './types'

export const zeroStats: MacroStats = Object.freeze({ kcal: 0, protein: 0, carbs: 0, fat: 0 })

export interface Db { foods: Record<string, Food>; meals: Record<string, Meal> }

export function makeDb(foods: Food[], meals: Meal[]): Db {
  return {
    foods: Object.fromEntries(foods.map(f => [f.id, f])),
    meals: Object.fromEntries(meals.map(m => [m.id, m])),
  }
}

export function addStats(a: MacroStats, b: MacroStats): MacroStats {
  return { kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat }
}

export function scaleStats(s: MacroStats, f: number): MacroStats {
  return { kcal: s.kcal * f, protein: s.protein * f, carbs: s.carbs * f, fat: s.fat * f }
}

export function statsForFood(food: Food, quantity: number): MacroStats {
  return scaleStats(food.perServing, quantity / food.servingSize)
}

export function statsForMeal(meal: Meal, db: Db, multiplier = 1): MacroStats {
  const total = meal.items.reduce((acc, it) => {
    const food = db.foods[it.foodId]
    return food ? addStats(acc, statsForFood(food, it.quantity)) : acc
  }, zeroStats)
  return scaleStats(total, multiplier)
}

export function statsForRef(ref: EntryRef, quantity: number, db: Db): MacroStats {
  if (ref.kind === 'food') {
    const f = db.foods[ref.id]
    return f ? statsForFood(f, quantity) : zeroStats
  }
  const m = db.meals[ref.id]
  return m ? statsForMeal(m, db, quantity) : zeroStats
}

export function totalStats(entries: { ref: EntryRef; quantity: number }[], db: Db): MacroStats {
  return entries.reduce((acc, e) => addStats(acc, statsForRef(e.ref, e.quantity, db)), zeroStats)
}

export function round(s: MacroStats): MacroStats {
  return { kcal: Math.round(s.kcal), protein: Math.round(s.protein), carbs: Math.round(s.carbs), fat: Math.round(s.fat) }
}

export function refName(ref: EntryRef, db: Db): string {
  return ref.kind === 'food' ? (db.foods[ref.id]?.name ?? '') : (db.meals[ref.id]?.name ?? '')
}
