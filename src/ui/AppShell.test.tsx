import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { resetForTests } from '../data/store'
import { seedState } from '../data/seed'

beforeEach(() => resetForTests(seedState('2026-07-03')))

test('bottom nav exposes exactly four destinations', () => {
  render(<MemoryRouter initialEntries={['/track']}><AppRoutes /></MemoryRouter>)
  // Both the mobile bottom nav and the desktop web toolbar are mounted at once (CSS
  // media queries pick which is visible); jsdom doesn't apply layout, so scope the
  // query to the bottom nav landmark to avoid matching the web toolbar's "Weight" link.
  const bottomNav = screen.getByRole('navigation')
  for (const label of ['Track', 'Plan', 'Weight', 'Cart']) {
    expect(within(bottomNav).getByText(label)).toBeInTheDocument()
  }
  expect(screen.queryByText('Settings')).not.toBeInTheDocument() // settings is the separate gear icon
})

test('web toolbar shows cart badge count', () => {
  render(<MemoryRouter initialEntries={['/plan']}><AppRoutes /></MemoryRouter>)
  expect(screen.getByTestId('cart-badge').textContent).toMatch(/^\d+$/)
})
