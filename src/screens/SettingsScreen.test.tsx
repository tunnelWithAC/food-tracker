import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SettingsScreen from './SettingsScreen'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays, dayOfWeek } from '../data/dates'

/** The next date (today or later) that falls on the given day-of-week, mirroring the
 * component's own `nextOccurrence` helper so tests can resolve "next Friday" etc. */
function nextOccurrence(today: string, dow: number): string {
  const diff = (dow - dayOfWeek(today) + 7) % 7
  return addDays(today, diff)
}

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><SettingsScreen /></MemoryRouter>)

test('renders all five feature sections and the template note', () => {
  setup()
  for (const s of ['Target Macros', 'Meal Tracking', 'Meal Planning', 'Shopping List', 'Weight Tracking']) {
    expect(screen.getByText(s)).toBeInTheDocument()
  }
  expect(screen.getByText(/Past days keep their original target\./)).toBeInTheDocument()
})

test('editing kcal appends a record; history is never mutated', async () => {
  setup()
  const before = getState().targetRecords.length
  const kcal = screen.getByLabelText('KCAL')
  await userEvent.clear(kcal)
  await userEvent.type(kcal, '2000')
  await userEvent.tab()
  expect(getState().targetRecords.length).toBeGreaterThan(before)
  // past day (before setAt) still resolves to old target
  expect(resolveTarget(getState().targetRecords, addDays(todayISO(), -1)).kcal).not.toBe(2000)
})

test('timeline hour stepper updates settings', async () => {
  setup()
  await userEvent.click(screen.getByTestId('start-hour-minus'))
  expect(getState().settings.timelineRange.startHour).toBe(6)
})

test('weight unit segmented control', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'lb' }))
  expect(getState().settings.weightUnit).toBe('lb')
})

test('toggling custom-per-day off then on again is append-only and resolves correctly', async () => {
  setup()
  expect(getState().settings.customPerDay).toBe(true)
  const countAfterSeed = getState().targetRecords.length

  const toggle = screen.getByRole('switch', { name: 'Custom per day of week' })

  // OFF: replaces per-day behavior with a single new uniform 'all' record, appended.
  await userEvent.click(toggle)
  expect(getState().settings.customPerDay).toBe(false)
  const countAfterOff = getState().targetRecords.length
  expect(countAfterOff).toBeGreaterThan(countAfterSeed)
  expect(countAfterOff - countAfterSeed).toBe(1)
  const newestRecord = getState().targetRecords[countAfterOff - 1]
  expect(newestRecord.scope).toBe('all')

  // ON: appends a fresh set of 7 dow records, never removing history.
  await userEvent.click(toggle)
  expect(getState().settings.customPerDay).toBe(true)
  const countAfterOn = getState().targetRecords.length
  expect(countAfterOn - countAfterOff).toBe(7)

  // Append-only across both toggles: record count only ever grew.
  expect(countAfterOff).toBeGreaterThanOrEqual(countAfterSeed)
  expect(countAfterOn).toBeGreaterThanOrEqual(countAfterOff)
})

test('editing a base macro while custom-per-day is on preserves each day\'s own kcal (rule 4)', async () => {
  setup()
  const today = todayISO()
  const friday = nextOccurrence(today, 5)
  const saturday = nextOccurrence(today, 6)
  const wednesday = nextOccurrence(today, 3)

  // Sanity-check the seeded per-day kcal values before the edit.
  expect(resolveTarget(getState().targetRecords, friday).kcal).toBe(2300)
  expect(resolveTarget(getState().targetRecords, saturday).kcal).toBe(2500)

  const protein = screen.getByLabelText('P')
  await userEvent.clear(protein)
  await userEvent.type(protein, '150')
  await userEvent.tab()

  const records = getState().targetRecords
  // kcal must stay exactly as each day's own override, not reset to the base value.
  expect(resolveTarget(records, friday).kcal).toBe(2300)
  expect(resolveTarget(records, saturday).kcal).toBe(2500)
  // but the edited macro propagates to every day, including days with a per-day kcal override.
  expect(resolveTarget(records, friday).protein).toBe(150)
  expect(resolveTarget(records, saturday).protein).toBe(150)
  expect(resolveTarget(records, wednesday).protein).toBe(150)
})

test('a past day\'s full resolved target is unchanged after a later base edit', async () => {
  setup()
  const pastDay = addDays(todayISO(), -1)
  const before = resolveTarget(getState().targetRecords, pastDay)

  const kcal = screen.getByLabelText('KCAL')
  await userEvent.clear(kcal)
  await userEvent.type(kcal, '2000')
  await userEvent.tab()

  const after = resolveTarget(getState().targetRecords, pastDay)
  expect(after).toEqual(before)
})
