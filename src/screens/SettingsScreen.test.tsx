import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SettingsScreen from './SettingsScreen'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays } from '../data/dates'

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
