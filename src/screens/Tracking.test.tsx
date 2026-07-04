import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Tracking from './Tracking'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><Tracking /></MemoryRouter>)

test('day card shows derived total vs resolved target', () => {
  setup()
  // seed today: oats(300)+banana(105)+chicken salad(330+160=490... derived) — just assert format
  expect(screen.getByTestId('day-total')).toHaveTextContent(/ \/ 2,\d{3} kcal · target/)
})

test('timeline renders configured range and seeded entries', () => {
  setup()
  expect(screen.getByText('7:00')).toBeInTheDocument()
  expect(screen.getByText('22:00')).toBeInTheDocument()
  expect(screen.queryByText('6:00')).not.toBeInTheDocument()
  expect(screen.getByText(/Rolled oats/)).toBeInTheDocument()
  expect(screen.getAllByText('meal').length).toBeGreaterThan(0) // chicken salad tag
})

test('+ adds an entry to that slot', async () => {
  setup()
  const slot15 = screen.getByTestId('slot-15')
  await userEvent.click(within(slot15).getByRole('button', { name: '+' }))
  await userEvent.type(screen.getByPlaceholderText('Search food or meal…'), 'banana')
  await userEvent.click((await screen.findAllByRole('button', { name: /banana/i }))[0])
  expect(getState().logEntries.some(e => e.hourSlot === 15)).toBe(true)
})

test('out-of-range history entries stay visible in timeline', () => {
  const today = todayISO()
  const stateWithOutOfRange = seedState(today)
  // Add entry at 5am (before 7am start)
  stateWithOutOfRange.logEntries.push({
    id: 'test-early-entry',
    date: today,
    hourSlot: 5,
    ref: { kind: 'food', id: 'banana' },
    quantity: 1,
    loggedAt: `${today}T05:00:00.000Z`,
  })
  resetForTests(stateWithOutOfRange)

  setup()

  // Assert out-of-range hour with entry IS rendered
  expect(screen.getByText('5:00')).toBeInTheDocument()
  expect(screen.getByTestId('slot-5')).toBeInTheDocument()
  expect(within(screen.getByTestId('slot-5')).getByText(/Banana/)).toBeInTheDocument()

  // Assert empty out-of-range hour (23:00, after 22:00 end) is NOT rendered
  expect(screen.queryByText('23:00')).not.toBeInTheDocument()
})
