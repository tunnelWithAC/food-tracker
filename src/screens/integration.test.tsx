import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { CartProvider } from '../ui/CartContext'
import { resetForTests } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

// Closes the gap flagged in the final whole-branch review: the "save a meal from the
// shopping panel, then find it again while logging" seam was previously only verified
// by manual walkthrough. Drives the real UI end-to-end (no direct store calls) across
// the Planning -> ShoppingPanel -> BuildMealsPanel -> Tracking route boundary.
test('meal saved via shopping panel "Save as meal" is searchable on Tracking', async () => {
  render(
    <MemoryRouter initialEntries={['/plan']}>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </MemoryRouter>,
  )

  // Open the shopping panel (Planning screen) and drill into the build-meals flow.
  await userEvent.click(screen.getByTestId('open-cart'))
  await userEvent.click(screen.getByRole('button', { name: /build meals from items/i }))

  // Save the current item selection as a brand-new named meal.
  await userEvent.click(screen.getByRole('button', { name: /save as meal/i }))
  await userEvent.type(screen.getByPlaceholderText(/chicken & rice bowl/i), 'Zebra Bowl')
  await userEvent.click(screen.getByRole('button', { name: /^save meal$/i }))

  // Navigate to Tracking and search for the newly saved meal via the add-search sheet.
  await userEvent.click(screen.getByText('Track'))
  await userEvent.click(screen.getByText(/search food or meal/i))
  await userEvent.type(screen.getByPlaceholderText('Search food or meal…'), 'Zebra')

  expect(await screen.findByRole('button', { name: /zebra bowl/i })).toBeInTheDocument()
})
