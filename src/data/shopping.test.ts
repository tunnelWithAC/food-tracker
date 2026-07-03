import { shoppingListForPlan, groupByCategory, formatQty } from './shopping'
import { makeDb } from './stats'
import type { Food, Meal, PlannedEntry } from './types'

const chicken: Food = { id: 'chicken', name: 'Chicken breast', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 165, protein: 31, carbs: 0, fat: 4 } }
const rice: Food = { id: 'rice', name: 'Basmati rice', servingSize: 100, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 130, protein: 3, carbs: 28, fat: 0 } }
const banana: Food = { id: 'banana', name: 'Banana', servingSize: 1, servingUnit: 'unit', category: 'PRODUCE', perServing: { kcal: 105, protein: 1, carbs: 27, fat: 0 } }
const meal: Meal = { id: 'rc', name: 'Rice + chicken', items: [{ foodId: 'rice', quantity: 150 }, { foodId: 'chicken', quantity: 100 }] }
const db = makeDb([chicken, rice, banana], [meal])

test('aggregates across entries, expanding meals by multiplier', () => {
  const planned: PlannedEntry[] = [
    { id: '1', date: '2026-07-03', ref: { kind: 'meal', id: 'rc' }, quantity: 2 },
    { id: '2', date: '2026-07-04', ref: { kind: 'food', id: 'chicken' }, quantity: 300 },
    { id: '3', date: '2026-07-04', ref: { kind: 'food', id: 'banana' }, quantity: 7 },
  ]
  const items = shoppingListForPlan(planned, db)
  expect(items.find(i => i.foodId === 'chicken')?.quantity).toBe(500)
  expect(items.find(i => i.foodId === 'rice')?.quantity).toBe(300)
  expect(formatQty(items.find(i => i.foodId === 'banana')!)).toBe('×7')
  expect(formatQty(items.find(i => i.foodId === 'chicken')!)).toBe('500 g')
})

test('groups by category in aisle order', () => {
  const items = shoppingListForPlan(
    [{ id: '1', date: '2026-07-03', ref: { kind: 'meal', id: 'rc' }, quantity: 1 },
     { id: '2', date: '2026-07-03', ref: { kind: 'food', id: 'banana' }, quantity: 1 }], db)
  expect(groupByCategory(items).map(([c]) => c)).toEqual(['PRODUCE', 'PROTEIN', 'GRAINS'])
})
