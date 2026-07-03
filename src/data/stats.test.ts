import { makeDb, statsForFood, statsForMeal, statsForRef, totalStats, round } from './stats'
import type { Food, Meal } from './types'

const oats: Food = { id: 'oats', name: 'Rolled oats', servingSize: 80, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 300, protein: 10, carbs: 50, fat: 6 } }
const banana: Food = { id: 'banana', name: 'Banana', servingSize: 1, servingUnit: 'unit', category: 'PRODUCE', perServing: { kcal: 105, protein: 1, carbs: 27, fat: 0 } }
const breakfast: Meal = { id: 'bfast', name: 'Oats + banana', items: [{ foodId: 'oats', quantity: 80 }, { foodId: 'banana', quantity: 1 }] }
const db = makeDb([oats, banana], [breakfast])

test('food stats scale by quantity / servingSize', () => {
  expect(statsForFood(oats, 80).kcal).toBe(300)
  expect(statsForFood(oats, 40).kcal).toBe(150)
})

test('meal stats sum items and scale by multiplier', () => {
  expect(statsForMeal(breakfast, db).kcal).toBe(405)
  expect(statsForMeal(breakfast, db, 2).kcal).toBe(810)
})

test('statsForRef dispatches on kind and tolerates dangling ids', () => {
  expect(statsForRef({ kind: 'food', id: 'banana' }, 2, db).kcal).toBe(210)
  expect(statsForRef({ kind: 'meal', id: 'nope' }, 1, db).kcal).toBe(0)
  expect(statsForRef({ kind: 'food', id: 'nope' }, 1, db).kcal).toBe(0)
})

test('totalStats aggregates and round() rounds for display', () => {
  const total = totalStats([
    { ref: { kind: 'food', id: 'oats' }, quantity: 80 },
    { ref: { kind: 'meal', id: 'bfast' }, quantity: 1 },
  ], db)
  expect(round(total)).toEqual({ kcal: 705, protein: 21, carbs: 127, fat: 12 })
})
