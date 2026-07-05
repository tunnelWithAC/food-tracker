import { NavLink } from 'react-router-dom'
import { useAppState } from '../data/store'
import { makeDb } from '../data/stats'
import { shoppingListForPlan } from '../data/shopping'
import { todayISO, addDays } from '../data/dates'
import { useCart } from './CartContext'
import { GearIcon } from './icons'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 pb-1 ${isActive ? 'border-ink font-semibold text-ink' : 'border-transparent text-faint'}`

export function WebToolbar({ className = '' }: { className?: string }) {
  const state = useAppState()
  const { openCart } = useCart()

  const db = makeDb(state.foods, state.meals)
  const today = todayISO()
  const weekDates = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, i)))
  const count = shoppingListForPlan(
    state.plannedEntries.filter(p => weekDates.has(p.date)),
    db,
  ).length

  return (
    <div className={`items-center justify-between border-b-2 border-ink bg-paper-2 px-6 py-3 ${className}`}>
      <span
        className="italic font-semibold text-lg"
        style={{ fontFamily: "'Segoe Script','Bradley Hand',cursive" }}
      >
        Food Tracker
      </span>
      <div className="flex items-center gap-6">
        <NavLink to="/track" className={linkClass}>Tracking</NavLink>
        <NavLink to="/plan" className={linkClass}>Planning</NavLink>
        <NavLink to="/weight" className={linkClass}>Weight</NavLink>
        <button
          type="button"
          data-testid="open-cart"
          onClick={openCart}
          className="relative rounded-md border-2 border-ink px-2 py-1"
        >
          <span role="img" aria-label="Cart">🛒</span>
          <span
            data-testid="cart-badge"
            className="absolute -top-1.5 -right-1.5 grid h-4 w-4 place-items-center rounded-full bg-alert text-[9px] font-bold text-white"
          >
            {count}
          </span>
        </button>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `grid h-[22px] w-[22px] place-items-center rounded-md border-[1.5px] ${isActive ? 'border-ink' : 'border-faint'}`
          }
        >
          <GearIcon />
        </NavLink>
      </div>
    </div>
  )
}
