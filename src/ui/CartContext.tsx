import { createContext, useContext, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

const Ctx = createContext<{ cartOpen: boolean; openCart(): void; closeCart(): void }>({
  cartOpen: false,
  openCart() {},
  closeCart() {},
})

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false)
  const navigate = useNavigate()
  const openCart = () => {
    navigate('/plan')
    setCartOpen(true)
  }
  const closeCart = () => setCartOpen(false)
  return <Ctx.Provider value={{ cartOpen, openCart, closeCart }}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
