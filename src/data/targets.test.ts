import { resolveTarget, DEFAULT_TARGET } from './targets'
import type { TargetRecord } from './types'

const t = (kcal: number) => ({ kcal, protein: 140, carbs: 210, fat: 70 })

test('no records -> default target', () => {
  expect(resolveTarget([], '2026-07-03')).toEqual(DEFAULT_TARGET)
})

test('latest matching record wins; dow matches only its weekday', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-01-01T10:00:00.000Z', scope: 'all', targets: t(2100) },
    { setAt: '2026-02-01T10:00:00.000Z', scope: 'dow', dayOfWeek: 6, targets: t(2500) }, // Sat
  ]
  expect(resolveTarget(records, '2026-07-04').kcal).toBe(2500) // Saturday
  expect(resolveTarget(records, '2026-07-03').kcal).toBe(2100) // Friday
})

test('historical days keep the target in effect then', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-06-01T10:00:00.000Z', scope: 'all', targets: t(2100) },
    { setAt: '2026-07-01T10:00:00.000Z', scope: 'all', targets: t(1900) },
  ]
  expect(resolveTarget(records, '2026-06-15').kcal).toBe(2100)
  expect(resolveTarget(records, '2026-07-02').kcal).toBe(1900)
})

test('a newer all record overrides older dow records (custom toggled off)', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-06-01T10:00:00.000Z', scope: 'dow', dayOfWeek: 6, targets: t(2500) },
    { setAt: '2026-06-20T10:00:00.000Z', scope: 'all', targets: t(2000) },
  ]
  expect(resolveTarget(records, '2026-07-04').kcal).toBe(2000) // Saturday, but all is newer
})
