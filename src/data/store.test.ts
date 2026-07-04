import { seedState } from './seed'
import { resetForTests, getState, addLogEntry, saveMeal, logWeight, appendPlannedEntries } from './store'
import { copyDay } from './planner'

beforeEach(() => {
  localStorage.clear()
  resetForTests(seedState('2026-07-03'))
})

test('seed renders a populated day and week', () => {
  const s = getState()
  expect(s.foods.length).toBe(7)
  expect(s.meals.length).toBe(3)
  expect(s.logEntries.filter(e => e.date === '2026-07-03').length).toBe(3)
  expect(s.plannedEntries.some(p => p.date === '2026-07-04')).toBe(true)
  expect(s.weightEntries.length).toBe(14)
  expect(s.settings.customPerDay).toBe(true)
})

test('actions persist to localStorage', () => {
  addLogEntry('2026-07-03', 15, { kind: 'food', id: 'banana' }, 1)
  const raw = JSON.parse(localStorage.getItem('food-tracker:v1')!)
  expect(raw.logEntries.some((e: any) => e.hourSlot === 15)).toBe(true)
})

test('saveMeal returns the created meal; copyDay appends', () => {
  const meal = saveMeal('Chicken & rice bowl', [{ foodId: 'chicken-breast', quantity: 125 }])
  expect(getState().meals.map(m => m.id)).toContain(meal.id)
  const before = getState().plannedEntries.length
  appendPlannedEntries(copyDay(getState().plannedEntries, '2026-07-03', '2026-07-10'))
  expect(getState().plannedEntries.length).toBe(before + 2)
})

test('logWeight upserts same-day', () => {
  logWeight('2026-07-03', 74.0)
  logWeight('2026-07-03', 74.1)
  expect(getState().weightEntries.filter(w => w.date === '2026-07-03')).toHaveLength(1)
})
