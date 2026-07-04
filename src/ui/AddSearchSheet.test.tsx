import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddSearchSheet } from './AddSearchSheet'
import { resetForTests } from '../data/store'
import { seedState } from '../data/seed'

beforeEach(() => resetForTests(seedState('2026-07-03')))

test('search, rank, and pick', async () => {
  const onPick = vi.fn()
  render(<AddSearchSheet open onClose={() => {}} onPick={onPick} title="Add to 8:00" />)
  await userEvent.type(screen.getByPlaceholderText('Search food or meal…'), 'chicken')
  const rows = await screen.findAllByRole('button', { name: /chicken/i })
  // 'Chicken salad' was tracked at 12:00 today -> ranks first
  expect(rows[0]).toHaveTextContent('Chicken salad')
  await userEvent.click(rows[0])
  expect(onPick).toHaveBeenCalledWith({ kind: 'meal', id: 'chicken-salad' }, 1)
})
