import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Weight from './Weight'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><Weight /></MemoryRouter>)

test('shows log card, trend, and history with deltas', () => {
  setup()
  expect(screen.getByText('One entry per day · editable')).toBeInTheDocument()
  expect(screen.getByText('LAST 14 DAYS')).toBeInTheDocument()
  expect(screen.getByText('HISTORY')).toBeInTheDocument()
  expect(screen.getAllByText(/^[−+]\d\.\d$/).length).toBeGreaterThan(0)
})

test('re-saving today edits in place', async () => {
  setup()
  const input = screen.getByRole('spinbutton')
  await userEvent.clear(input)
  await userEvent.type(input, '73.9')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  const todays = getState().weightEntries.filter(w => w.date === todayISO())
  expect(todays).toHaveLength(1)
  expect(todays[0].valueKg).toBeCloseTo(73.9, 1)
})
