import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Planning from './Planning'
import { CartProvider } from '../ui/CartContext'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

async function openPanel() {
  render(<MemoryRouter initialEntries={['/plan']}><CartProvider><Planning /></CartProvider></MemoryRouter>)
  await userEvent.click(screen.getByTestId('open-cart'))
}

test('panel lists plan ingredients grouped by category', async () => {
  await openPanel()
  expect(screen.getByText('Shopping List')).toBeInTheDocument()
  expect(screen.getByText('PROTEIN')).toBeInTheDocument()
  expect(screen.getByText('Chicken breast')).toBeInTheDocument()
  expect(screen.getByText('Shopping mode')).toBeInTheDocument() // inert post-MVP row
})

test('checking an item strikes it through', async () => {
  await openPanel()
  await userEvent.click(screen.getByTestId('check-chicken-breast'))
  expect(screen.getByText('Chicken breast')).toHaveClass('line-through')
})

test('build meals: create N and assign appends planned meals', async () => {
  await openPanel()
  await userEvent.click(screen.getByRole('button', { name: /build meals from items/i }))
  const before = getState().plannedEntries.length
  const mealsBefore = getState().meals.length
  await userEvent.click(screen.getByRole('button', { name: /create 4 → assign/i }))
  expect(getState().meals.length).toBe(mealsBefore + 1)
  expect(getState().plannedEntries.length).toBe(before + 4)
})
