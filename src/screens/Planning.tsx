import { useState } from 'react'
import type { EntryRef, MacroStats, PlannedEntry } from '../data/types'
import { useAppState, addPlannedEntry } from '../data/store'
import { makeDb, statsForRef, round } from '../data/stats'
import type { Db } from '../data/stats'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays, formatDayCol, formatWeekRange } from '../data/dates'
import { StatChip, MacroBar } from '../ui/atoms'
import { AddSearchSheet } from '../ui/AddSearchSheet'
import { CopyMenu } from '../ui/CopyMenu'
import { useCart } from '../ui/CartContext'
import { ShoppingPanel } from './ShoppingPanel'

function entryName(ref: EntryRef, db: Db): string {
  return ref.kind === 'food' ? (db.foods[ref.id]?.name ?? '') : (db.meals[ref.id]?.name ?? '')
}

function DayColumn({
  date,
  db,
  entries,
  target,
  onAdd,
}: {
  date: string
  db: Db
  entries: PlannedEntry[]
  target: MacroStats
  onAdd(date: string): void
}) {
  const dayStats = round(
    entries.reduce(
      (acc, e) => {
        const s = statsForRef(e.ref, e.quantity, db)
        return { kcal: acc.kcal + s.kcal, protein: acc.protein + s.protein, carbs: acc.carbs + s.carbs, fat: acc.fat + s.fat }
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    ),
  )
  const hasEntries = entries.length > 0

  return (
    <div data-testid={`day-col-${date}`} className="flex-1 min-w-0">
      <div className="border-b-2 border-ink pb-1 mb-2">
        <div className="font-bold text-sm">{formatDayCol(date)}</div>
        {hasEntries ? (
          <div>
            <StatChip>{dayStats.kcal.toLocaleString('en-US')}</StatChip>{' '}
            <span className="text-faint text-[11px]">/ {target.kcal.toLocaleString('en-US')}</span>
          </div>
        ) : (
          <span className="text-ghost text-[11px]">— / {target.kcal.toLocaleString('en-US')}</span>
        )}
      </div>

      {entries.map(e => {
        const stats = round(statsForRef(e.ref, e.quantity, db))
        return (
          <div key={e.id} className="border-[1.5px] border-border-3 rounded-[7px] p-2 mb-2">
            <div className="font-semibold text-xs">{entryName(e.ref, db)}</div>
            <div className="flex items-center gap-1.5">
              <span className="text-faint text-[10px]">{stats.kcal}</span>
              <MacroBar stats={stats} className="w-12" />
            </div>
          </div>
        )
      })}

      <button
        type="button"
        onClick={() => onAdd(date)}
        className="w-full border-[1.5px] border-dashed border-ghost rounded-[7px] p-2 text-faint text-xs text-left"
      >
        + add meal
      </button>
    </div>
  )
}

export default function Planning() {
  const { foods, meals, plannedEntries, targetRecords } = useAppState()
  const { cartOpen, openCart } = useCart()
  const [openMenu, setOpenMenu] = useState<'day' | 'week' | null>(null)
  const [activeDate, setActiveDate] = useState<string | null>(null)

  const db = makeDb(foods, meals)
  const today = todayISO()
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i))

  const handlePick = (ref: EntryRef, quantity: number) => {
    if (activeDate) addPlannedEntry(activeDate, ref, quantity)
  }

  return (
    <div className="border-[2.5px] border-ink rounded-xl shadow-card bg-paper m-4">
      <div className="border-b-[1.5px] border-line-2 px-4 py-2 flex justify-between">
        <div className="font-bold">{formatWeekRange(today)}</div>
        <div className="flex gap-2">
          <button
            type="button"
            data-testid="open-cart"
            onClick={openCart}
            aria-label="Open shopping list"
            className="border-[1.5px] border-ink rounded-[7px] px-2.5 py-1 text-xs font-semibold"
          >
            🛒
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(m => (m === 'day' ? null : 'day'))}
              className="border-[1.5px] border-ink rounded-[7px] px-2.5 py-1 text-xs font-semibold"
            >
              Copy day ▾
            </button>
            {openMenu === 'day' && (
              <CopyMenu
                mode="day"
                days={days}
                today={today}
                planned={plannedEntries}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(m => (m === 'week' ? null : 'week'))}
              className="border-[1.5px] border-ink rounded-[7px] px-2.5 py-1 text-xs font-semibold"
            >
              Copy week ▾
            </button>
            {openMenu === 'week' && (
              <CopyMenu
                mode="week"
                days={days}
                today={today}
                planned={plannedEntries}
                onClose={() => setOpenMenu(null)}
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2 p-3.5">
        {days.map(d => (
          <DayColumn
            key={d}
            date={d}
            db={db}
            entries={plannedEntries.filter(p => p.date === d)}
            target={resolveTarget(targetRecords, d)}
            onAdd={setActiveDate}
          />
        ))}
      </div>

      <AddSearchSheet
        open={activeDate !== null}
        onClose={() => setActiveDate(null)}
        onPick={handlePick}
        title={`Add to ${activeDate ? formatDayCol(activeDate) : ''}`}
      />

      {cartOpen && <ShoppingPanel />}
    </div>
  )
}
