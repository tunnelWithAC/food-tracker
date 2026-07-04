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

test('pressing Escape calls onClose', async () => {
  const onClose = vi.fn()
  render(<AddSearchSheet open onClose={onClose} onPick={() => {}} title="Add to 8:00" />)
  await userEvent.keyboard('{Escape}')
  expect(onClose).toHaveBeenCalled()
})

test('query resets when the sheet is reopened', async () => {
  const { rerender } = render(
    <AddSearchSheet open onClose={() => {}} onPick={() => {}} title="Add to 8:00" />
  )
  const input = screen.getByPlaceholderText('Search food or meal…') as HTMLInputElement
  await userEvent.type(input, 'chicken')
  expect(input.value).toBe('chicken')

  rerender(<AddSearchSheet open={false} onClose={() => {}} onPick={() => {}} title="Add to 8:00" />)
  rerender(<AddSearchSheet open onClose={() => {}} onPick={() => {}} title="Add to 8:00" />)

  expect(screen.getByPlaceholderText('Search food or meal…')).toHaveValue('')
})
