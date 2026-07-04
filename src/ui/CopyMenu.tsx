import { useState } from 'react'
import type { PlannedEntry } from '../data/types'
import { formatDayCol } from '../data/dates'
import { nextWorkingDay, sameDayNextWeek, copyDay, copyWeek } from '../data/planner'
import { appendPlannedEntries } from '../data/store'

export function CopyMenu({
  mode,
  days,
  today,
  planned,
  onClose,
}: {
  mode: 'day' | 'week'
  days: string[]
  today: string
  planned: PlannedEntry[]
  onClose(): void
}) {
  const [from, setFrom] = useState(today)

  const applyDay = (toISO: string) => {
    appendPlannedEntries(copyDay(planned, from, toISO))
    onClose()
  }

  const applyWeek = (toStartISO: string) => {
    appendPlannedEntries(copyWeek(planned, today, toStartISO))
    onClose()
  }

  const rowClass = 'block w-full rounded px-2 py-1.5 text-left hover:bg-paper-2'

  return (
    <div className="absolute right-0 top-full z-20 mt-1 w-56 border-2 border-ink rounded-lg bg-paper shadow-card p-2 text-xs">
      {mode === 'day' && (
        <label className="mb-1.5 flex items-center justify-between gap-2 px-2 py-1">
          <span className="text-faint">From:</span>
          <select
            value={from}
            onChange={e => setFrom(e.target.value)}
            className="rounded border border-border-2 px-1 py-0.5 text-xs"
          >
            {days.map(d => (
              <option key={d} value={d}>{formatDayCol(d)}</option>
            ))}
          </select>
        </label>
      )}

      {mode === 'day' ? (
        <>
          <button type="button" className={rowClass} onClick={() => applyDay(nextWorkingDay(from))}>
            Next working day
          </button>
          <button type="button" className={rowClass} onClick={() => applyDay(sameDayNextWeek(from))}>
            Same day next week
          </button>
        </>
      ) : (
        <button type="button" className={rowClass} onClick={() => applyWeek(sameDayNextWeek(today))}>
          Next week
        </button>
      )}

      <label className="flex items-center justify-between gap-2 rounded px-2 py-1.5 hover:bg-paper-2">
        <span className="text-faint">Pick a date…</span>
        <input
          type="date"
          onChange={e => {
            const value = e.target.value
            if (!value) return
            if (mode === 'day') applyDay(value)
            else applyWeek(value)
          }}
          className="rounded border border-border-2 px-1 py-0.5 text-xs"
        />
      </label>
    </div>
  )
}
