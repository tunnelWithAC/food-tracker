import { addDays, dayOfWeek, formatStepper, formatDayCol, formatWeekRange, formatSlot, formatHour, toISODate, parseISO } from './dates'

test('addDays crosses month boundaries', () => {
  expect(addDays('2026-06-30', 1)).toBe('2026-07-01')
  expect(addDays('2026-07-01', -1)).toBe('2026-06-30')
})

test('dayOfWeek: 2026-07-03 is a Friday', () => {
  expect(dayOfWeek('2026-07-03')).toBe(5)
})

test('formatters match wireframe copy', () => {
  expect(formatStepper('2025-06-24')).toBe('Tue · Jun 24')
  expect(formatDayCol('2025-06-23')).toBe('Mon 23')
  expect(formatWeekRange('2025-06-24')).toBe('Jun 24 – 30')
  expect(formatWeekRange('2025-06-28')).toBe('Jun 28 – Jul 4')
  expect(formatSlot(8)).toBe('8:00')
  expect(formatSlot(15)).toBe('15:00')
  expect(formatHour(7)).toBe('7am')
  expect(formatHour(22)).toBe('10pm')
  expect(formatHour(12)).toBe('12pm')
})

test('parse/format roundtrip in local time', () => {
  expect(toISODate(parseISO('2026-02-01'))).toBe('2026-02-01')
})
