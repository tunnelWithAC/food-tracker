import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppState, addLogEntry } from '../data/store'
import { makeDb, totalStats, round } from '../data/stats'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays, formatStepper, formatSlot } from '../data/dates'
import { StatChip, MacroBar, ProgressBar } from '../ui/atoms'
import { AddSearchSheet } from '../ui/AddSearchSheet'
import type { EntryRef, Food, LogEntry } from '../data/types'
import type { Db } from '../data/stats'

function qtyLabel(food: Food, quantity: number): string {
  return food.servingUnit === 'unit' ? `×${quantity}` : `${quantity}${food.servingUnit}`
}

function entryName(ref: EntryRef, db: Db): string {
  return ref.kind === 'food' ? (db.foods[ref.id]?.name ?? '') : (db.meals[ref.id]?.name ?? '')
}

function TimelineSlot({
  hour,
  entries,
  db,
  onAdd,
}: {
  hour: number
  entries: LogEntry[]
  db: Db
  onAdd(hour: number): void
}) {
  const slotStats = round(totalStats(entries, db))
  const filled = entries.length > 0

  return (
    <div data-testid={`slot-${hour}`} className="border-b border-dashed border-line py-2 px-3">
      <div className="flex items-center gap-2">
        {filled ? (
          <>
            <span className="font-bold w-[38px]">{formatSlot(hour)}</span>
            <StatChip>{slotStats.kcal}</StatChip>
            <MacroBar stats={slotStats} className="w-16" />
          </>
        ) : (
          <>
            <span className="text-faint w-[38px]">{formatSlot(hour)}</span>
            <span className="text-ghost">—</span>
          </>
        )}
        <div className="flex-1" />
        <button
          type="button"
          aria-label="+"
          onClick={() => onAdd(hour)}
          className={
            filled
              ? 'bg-ink text-paper rounded-full w-6 h-6'
              : 'border-[1.5px] border-ghost text-ghost rounded-full w-6 h-6'
          }
        >
          +
        </button>
      </div>
      {entries.map(e => {
        const stats = round(totalStats([e], db))
        const isMeal = e.ref.kind === 'meal'
        const food = e.ref.kind === 'food' ? db.foods[e.ref.id] : undefined
        const label = food ? qtyLabel(food, e.quantity) : null
        return (
          <div key={e.id} className="pl-[45px] flex items-center justify-between">
            <span className="text-ink-soft text-[13px] flex items-center gap-1.5">
              {entryName(e.ref, db)}
              {label && ` · ${label}`}
              {isMeal && (
                <span className="rounded border border-border-2 px-1 text-[9px] text-faint">meal</span>
              )}
            </span>
            <span className="text-faint text-[10px]">
              {stats.kcal} · P{stats.protein} C{stats.carbs} F{stats.fat}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function Tracking() {
  const { foods, meals, logEntries, targetRecords, settings } = useAppState()
  const [viewDate, setViewDate] = useState(todayISO())
  const [activeHour, setActiveHour] = useState<number | null>(null)

  const db = makeDb(foods, meals)
  const entriesForDate = logEntries.filter(e => e.date === viewDate)
  const target = resolveTarget(targetRecords, viewDate)
  const dayStats = round(totalStats(entriesForDate, db))

  const { startHour, endHour } = settings.timelineRange
  const hourSet = new Set<number>()
  for (let h = startHour; h <= endHour; h++) hourSet.add(h)
  entriesForDate.forEach(e => hourSet.add(e.hourSlot))
  const hours = [...hourSet].sort((a, b) => a - b)

  const nowHour = new Date().getHours()
  const clampedNowHour = Math.min(Math.max(nowHour, startHour), endHour)

  const openSheetFor = (hour: number) => setActiveHour(hour)
  const closeSheet = () => setActiveHour(null)
  const handlePick = (ref: EntryRef, quantity: number) => {
    if (activeHour !== null) addLogEntry(viewDate, activeHour, ref, quantity)
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="border-b-2 border-ink flex items-center justify-between px-3 py-2">
        <button type="button" aria-label="Previous day" onClick={() => setViewDate(d => addDays(d, -1))}>
          ‹
        </button>
        <div className="font-bold">{formatStepper(viewDate)}</div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Next day" onClick={() => setViewDate(d => addDays(d, 1))}>
            ›
          </button>
          <Link
            to="/settings"
            aria-label="Settings"
            className="flex h-[22px] w-[22px] items-center justify-center rounded border-[1.5px] border-faint"
          >
            ⚙
          </Link>
        </div>
      </div>

      <div data-testid="day-total" className="border-2 border-ink rounded-xl shadow-card bg-paper p-3 m-3">
        <div>
          <span className="text-[26px] font-bold">{dayStats.kcal.toLocaleString('en-US')}</span>
          <span className="text-faint text-xs"> / {target.kcal.toLocaleString('en-US')} kcal · target</span>
        </div>
        <div className="my-1.5">
          <ProgressBar pct={target.kcal ? (dayStats.kcal / target.kcal) * 100 : 0} />
        </div>
        <div className="text-[11px]">
          <span className="font-bold">P</span> <span className="text-muted">{dayStats.protein}/{target.protein}</span>
          {' · '}
          <span className="font-bold">C</span> <span className="text-muted">{dayStats.carbs}/{target.carbs}</span>
          {' · '}
          <span className="font-bold">F</span> <span className="text-muted">{dayStats.fat}/{target.fat}</span>
        </div>
      </div>

      <div className="pb-14">
        {hours.map(h => (
          <TimelineSlot
            key={h}
            hour={h}
            entries={entriesForDate.filter(e => e.hourSlot === h)}
            db={db}
            onAdd={openSheetFor}
          />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-14 md:bottom-0 border-t-2 border-ink bg-paper-2 px-3 py-2 text-faint max-w-md mx-auto">
        <button type="button" className="w-full text-left" onClick={() => openSheetFor(clampedNowHour)}>
          🔍 Search food or meal…
        </button>
      </div>

      <AddSearchSheet
        open={activeHour !== null}
        onClose={closeSheet}
        onPick={handlePick}
        title={`Add to ${formatSlot(activeHour ?? clampedNowHour)}`}
      />
    </div>
  )
}
