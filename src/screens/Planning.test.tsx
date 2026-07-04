import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Planning from './Planning'
import { CartProvider } from '../ui/CartContext'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'
import { addDays } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><CartProvider><Planning /></CartProvider></MemoryRouter>)

test('renders 7 day columns with stats or empty placeholder', () => {
  setup()
  expect(screen.getAllByTestId(/^day-col-/)).toHaveLength(7)
  expect(screen.getAllByText('+ add meal').length).toBe(7)
  expect(screen.getAllByText(/— \//).length).toBeGreaterThan(0) // empty later days
})

test('copy day appends to target day', async () => {
  setup()
  const before = getState().plannedEntries.length
  const todayCount = getState().plannedEntries.filter(p => p.date === todayISO()).length
  await userEvent.click(screen.getByRole('button', { name: /copy day/i }))
  await userEvent.click(await screen.findByRole('button', { name: /same day next week/i }))
  expect(getState().plannedEntries.length).toBe(before + todayCount)
  expect(getState().plannedEntries.filter(p => p.date === addDays(todayISO(), 7)).length).toBe(todayCount)
})
