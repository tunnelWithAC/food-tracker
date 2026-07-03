import { searchItems } from './search'
import type { Food, Meal, LogEntry } from './types'

const foods: Food[] = [
  { id: 'chicken', name: 'Chicken breast', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 165, protein: 31, carbs: 0, fat: 4 } },
  { id: 'rice', name: 'Basmati rice', servingSize: 100, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 130, protein: 3, carbs: 28, fat: 0 } },
]
const meals: Meal[] = [
  { id: 'ricechicken', name: 'Rice + chicken', items: [{ foodId: 'rice', quantity: 300 }, { foodId: 'chicken', quantity: 200 }] },
  { id: 'salad', name: 'Chicken salad', items: [{ foodId: 'chicken', quantity: 200 }] },
]
const log = (id: string, ref: LogEntry['ref'], loggedAt: string): LogEntry =>
  ({ id, date: '2026-07-01', hourSlot: 12, ref, quantity: 1, loggedAt })

test('empty query returns nothing', () => {
  expect(searchItems('  ', foods, meals, [])).toEqual([])
})

test('meals match by ingredient name too', () => {
  const names = searchItems('basmati', foods, meals, []).map(r => r.name)
  expect(names).toContain('Rice + chicken')
  expect(names).toContain('Basmati rice')
})

test('tracked items rank above untracked, most recent first', () => {
  const entries = [
    log('1', { kind: 'meal', id: 'salad' }, '2026-06-30T12:00:00.000Z'),
    log('2', { kind: 'food', id: 'chicken' }, '2026-07-01T08:00:00.000Z'),
  ]
  const names = searchItems('chicken', foods, meals, entries).map(r => r.name)
  expect(names).toEqual(['Chicken breast', 'Chicken salad', 'Rice + chicken'])
})
