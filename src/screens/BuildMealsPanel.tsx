import { useState } from 'react'
import type { MealItem } from '../data/types'
import { saveMeal, appendPlannedEntries } from '../data/store'
import { todayISO, addDays, dayOfWeek, formatDayCol } from '../data/dates'
import { formatQty, type ShoppingItem } from '../data/shopping'
import { Eyebrow } from '../ui/atoms'
import { SaveMealModal } from './SaveMealModal'

function startOfNextWeek(today: string): string {
  const dow = dayOfWeek(today)
  const daysUntilMonday = (1 - dow + 7) % 7 || 7
  return addDays(today, daysUntilMonday)
}

function stepFor(unit: ShoppingItem['unit']): number {
  return unit === 'unit' ? 1 : 10
}

interface ItemState extends ShoppingItem {
  qty: number
}

export function BuildMealsPanel({
  items,
  onBack,
  onClose,
}: {
  items: ShoppingItem[]
  onBack(): void
  onClose(): void
}) {
  const [itemStates, setItemStates] = useState<ItemState[]>(() => items.map(i => ({ ...i, qty: i.quantity })))
  const [checked, setChecked] = useState<Set<string>>(() => new Set(items.map(i => i.foodId)))
  const [n, setN] = useState(4)
  const today = todayISO()
  const nextWeekStart = startOfNextWeek(today)
  const nextWeekDays = Array.from({ length: 7 }, (_, i) => addDays(nextWeekStart, i))
  const [selectedDays, setSelectedDays] = useState<string[]>(() => nextWeekDays.slice(0, n))
  const [showSaveModal, setShowSaveModal] = useState(false)

  const toggleChecked = (foodId: string) => {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(foodId)) next.delete(foodId)
      else next.add(foodId)
      return next
    })
  }

  const adjustQty = (foodId: string, delta: number) => {
    setItemStates(prev =>
      prev.map(it => (it.foodId === foodId ? { ...it, qty: Math.max(0, it.qty + delta) } : it)),
    )
  }

  const changeN = (newN: number) => {
    const clamped = Math.max(1, newN)
    setN(clamped)
    setSelectedDays(prev => {
      const kept = prev.filter(d => nextWeekDays.includes(d)).slice(0, clamped)
      if (kept.length >= clamped) return kept
      const remaining = nextWeekDays.filter(d => !kept.includes(d))
      return [...kept, ...remaining.slice(0, clamped - kept.length)]
    })
  }

  const toggleDay = (date: string) => {
    setSelectedDays(prev => {
      if (prev.includes(date)) return prev.filter(d => d !== date)
      if (prev.length >= n) return prev
      return [...prev, date]
    })
  }

  const selectedItems = itemStates.filter(it => checked.has(it.foodId))
  const portionHint = selectedItems
    .map(it => `${Math.round(it.qty / n)}${it.unit === 'unit' ? '' : it.unit}`)
    .join(' + ')
  const portionItems: MealItem[] = selectedItems.map(it => ({ foodId: it.foodId, quantity: it.qty / n }))
  const autoName = selectedItems.map(it => it.name).join(' + ')

  const handleCreate = () => {
    if (selectedDays.length !== n || selectedItems.length === 0) return
    const meal = saveMeal(autoName, portionItems)
    appendPlannedEntries(
      selectedDays.map(d => ({
        id: crypto.randomUUID(),
        date: d,
        ref: { kind: 'meal' as const, id: meal.id },
        quantity: 1,
      })),
    )
    onClose()
  }

  const handleSaveMeal = (name: string) => {
    saveMeal(name || autoName, portionItems)
    setShowSaveModal(false)
  }

  return (
    <>
      <div className="flex items-center gap-2 border-b-2 border-ink px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Back" className="text-lg leading-none">
          ‹
        </button>
        <span className="flex-1 font-semibold text-sm">Build meals from items</span>
        <button type="button" onClick={onClose} aria-label="Close" className="text-lg leading-none">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        <Eyebrow>Selected items</Eyebrow>
        {itemStates.map(it => {
          const isChecked = checked.has(it.foodId)
          return (
            <div key={it.foodId} className="border-b border-dashed border-line py-2 flex items-center gap-2">
              <button
                type="button"
                data-testid={`check-${it.foodId}`}
                onClick={() => toggleChecked(it.foodId)}
                aria-pressed={isChecked}
                className={`w-4 h-4 shrink-0 border-[1.5px] border-ink rounded flex items-center justify-center text-[10px] leading-none ${
                  isChecked ? 'bg-ink text-paper' : ''
                }`}
              >
                {isChecked ? '✓' : ''}
              </button>
              <span className="flex-1 text-sm">{it.name}</span>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  aria-label={`Decrease ${it.name}`}
                  onClick={() => adjustQty(it.foodId, -stepFor(it.unit))}
                  className="w-5 h-5 border-[1.5px] border-ink rounded flex items-center justify-center"
                >
                  −
                </button>
                <span className="w-14 text-center font-semibold">
                  {formatQty({ ...it, quantity: it.qty })}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${it.name}`}
                  onClick={() => adjustQty(it.foodId, stepFor(it.unit))}
                  className="w-5 h-5 border-[1.5px] border-ink rounded flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          )
        })}

        <div className="my-3 flex items-center gap-2">
          <span className="text-sm">Split into</span>
          <button
            type="button"
            aria-label="Decrease meals"
            onClick={() => changeN(n - 1)}
            className="w-5 h-5 border-[1.5px] border-ink rounded flex items-center justify-center text-xs"
          >
            −
          </button>
          <span className="border-[1.5px] border-ink rounded px-2 py-0.5 text-sm font-semibold">{n} meals</span>
          <button
            type="button"
            aria-label="Increase meals"
            onClick={() => changeN(n + 1)}
            className="w-5 h-5 border-[1.5px] border-ink rounded flex items-center justify-center text-xs"
          >
            +
          </button>
          <span className="text-faint text-xs">≈ {portionHint} each</span>
        </div>

        <Eyebrow>Assign to (next week)</Eyebrow>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {nextWeekDays.map(d => {
            const isSelected = selectedDays.includes(d)
            return (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={`rounded-md px-2 py-1 text-xs font-bold ${
                  isSelected
                    ? 'bg-stat border-[1.5px] border-ink'
                    : 'border-[1.5px] border-dashed border-ghost text-faint'
                }`}
              >
                {formatDayCol(d).split(' ')[0]}
                {isSelected && <div className="text-[9px] font-normal">+1</div>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-line-2 p-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowSaveModal(true)}
          className="flex-1 border-[1.5px] border-ink rounded-[7px] py-1.5 text-sm font-semibold"
        >
          💾 Save as meal
        </button>
        <button
          type="button"
          disabled={selectedDays.length !== n || selectedItems.length === 0}
          onClick={handleCreate}
          className="flex-1 bg-ink text-paper rounded-[7px] py-1.5 text-sm font-semibold disabled:opacity-40"
        >
          Create {n} → assign
        </button>
      </div>

      {showSaveModal && (
        <SaveMealModal
          items={selectedItems.map(it => it.name)}
          onCancel={() => setShowSaveModal(false)}
          onSave={handleSaveMeal}
        />
      )}
    </>
  )
}
