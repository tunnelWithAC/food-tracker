import { useState } from 'react'
import type { FoodCategory } from '../data/types'
import { useAppState } from '../data/store'
import { makeDb } from '../data/stats'
import { shoppingListForPlan, groupByCategory, formatQty, type ShoppingItem } from '../data/shopping'
import { todayISO, addDays } from '../data/dates'
import { Eyebrow } from '../ui/atoms'
import { useCart } from '../ui/CartContext'
import { BuildMealsPanel } from './BuildMealsPanel'

function InertToggle() {
  return (
    <span
      aria-disabled="true"
      className="inline-flex h-4 w-7 shrink-0 items-center rounded-full bg-fill-track px-0.5 opacity-60 pointer-events-none"
    >
      <span className="h-3 w-3 rounded-full border border-ink bg-paper" />
    </span>
  )
}

function ChecklistPanel({
  grouped,
  checked,
  onToggle,
  onClose,
  onBuildMeals,
}: {
  grouped: [FoodCategory, ShoppingItem[]][]
  checked: Set<string>
  onToggle(foodId: string): void
  onClose(): void
  onBuildMeals(): void
}) {
  return (
    <>
      <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
        <span
          className="italic font-semibold flex items-center gap-1.5"
          style={{ fontFamily: "'Segoe Script','Bradley Hand',cursive" }}
        >
          <span role="img" aria-label="Cart">🛒</span>
          <span>Shopping List</span>
        </span>
        <button type="button" onClick={onClose} aria-label="Close" className="text-lg leading-none">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {grouped.map(([category, items]) => (
          <div key={category} className="mb-3">
            <Eyebrow>{category}</Eyebrow>
            {items.map(item => {
              const isChecked = checked.has(item.foodId)
              return (
                <div
                  key={item.foodId}
                  className="border-b border-dashed border-line py-2 flex items-center gap-2"
                >
                  <button
                    type="button"
                    data-testid={`check-${item.foodId}`}
                    onClick={() => onToggle(item.foodId)}
                    aria-pressed={isChecked}
                    className={`w-4 h-4 shrink-0 border-[1.5px] border-ink rounded flex items-center justify-center text-[10px] leading-none ${
                      isChecked ? 'bg-ink text-paper' : ''
                    }`}
                  >
                    {isChecked ? '✓' : ''}
                  </button>
                  <span className={`flex-1 text-sm ${isChecked ? 'text-ghost line-through' : ''}`}>
                    {item.name}
                  </span>
                  <span className="text-faint text-xs">{formatQty(item)}</span>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="border-t border-line-2 p-3">
        <div className="mb-2 flex items-center gap-2 text-faint">
          <InertToggle />
          <span className="text-sm">Shopping mode</span>
          <span className="text-[8px] bg-fill-track text-ghost rounded px-1">POST-MVP</span>
        </div>
        <button
          type="button"
          onClick={onBuildMeals}
          className="w-full border-[1.5px] border-ink rounded-[7px] py-1.5 text-sm font-semibold"
        >
          Build meals from items
        </button>
      </div>
    </>
  )
}

export function ShoppingPanel() {
  const { foods, meals, plannedEntries } = useAppState()
  const { closeCart } = useCart()
  const [view, setView] = useState<'checklist' | 'build'>('checklist')
  const [checked, setChecked] = useState<Set<string>>(new Set())

  const db = makeDb(foods, meals)
  const today = todayISO()
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i))
  const weekPlanned = plannedEntries.filter(p => days.includes(p.date))
  const items = shoppingListForPlan(weekPlanned, db)
  const grouped = groupByCategory(items)

  const toggleChecked = (foodId: string) => {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(foodId)) next.delete(foodId)
      else next.add(foodId)
      return next
    })
  }

  const handleClose = () => {
    setView('checklist')
    closeCart()
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="fixed inset-0 bg-[rgba(40,38,34,.18)]" onClick={handleClose} />
      <div className="fixed right-0 top-0 h-full w-[360px] bg-paper border-l-[2.5px] border-ink shadow-panel flex flex-col">
        {view === 'checklist' ? (
          <ChecklistPanel
            grouped={grouped}
            checked={checked}
            onToggle={toggleChecked}
            onClose={handleClose}
            onBuildMeals={() => setView('build')}
          />
        ) : (
          <BuildMealsPanel items={items} onBack={() => setView('checklist')} onClose={handleClose} />
        )}
      </div>
    </div>
  )
}
