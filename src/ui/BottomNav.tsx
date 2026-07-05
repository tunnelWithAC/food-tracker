import { NavLink } from 'react-router-dom'
import { useCart } from './CartContext'
import { TrackIcon, PlanIcon, WeightIcon, CartIcon } from './icons'

const itemClass = (active: boolean) =>
  `flex flex-1 flex-col items-center gap-[3px] py-[7px] ${active ? 'text-ink font-bold' : 'text-faint'}`

export function BottomNav({ className = '' }: { className?: string }) {
  const { openCart, cartOpen } = useCart()

  return (
    <nav className={`fixed bottom-0 left-0 right-0 flex border-t-2 border-ink bg-paper ${className}`}>
      <NavLink to="/track" className={({ isActive }) => itemClass(isActive)}>
        {({ isActive }) => (
          <>
            <TrackIcon className="h-[18px] w-[18px]" filled={isActive} />
            <span className="text-[9px]">Track</span>
          </>
        )}
      </NavLink>
      <NavLink to="/plan" className={({ isActive }) => itemClass(isActive)}>
        {({ isActive }) => (
          <>
            <PlanIcon className="h-[18px] w-[18px]" filled={isActive} />
            <span className="text-[9px]">Plan</span>
          </>
        )}
      </NavLink>
      <NavLink to="/weight" className={({ isActive }) => itemClass(isActive)}>
        {({ isActive }) => (
          <>
            <WeightIcon className="h-[18px] w-[18px]" filled={isActive} />
            <span className="text-[9px]">Weight</span>
          </>
        )}
      </NavLink>
      <button type="button" onClick={openCart} className={itemClass(cartOpen)}>
        <CartIcon className="text-[18px] leading-none" />
        <span className="text-[9px]">Cart</span>
      </button>
    </nav>
  )
}
