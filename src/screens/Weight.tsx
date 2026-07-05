import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppState, logWeight } from '../data/store'
import { todayISO, formatStepper } from '../data/dates'
import { weightDelta, toDisplay, fromDisplay } from '../data/weight'
import { Eyebrow } from '../ui/atoms'
import TrendChart from '../ui/TrendChart'

function formatWeightEyebrow(iso: string): string {
  return `TODAY · ${formatStepper(iso).replace(' ·', '')}`
}

function formatDelta(delta: number): string {
  const abs = Math.abs(delta).toFixed(1)
  return delta < 0 ? `−${abs}` : `+${abs}`
}

export default function Weight() {
  const { weightEntries, settings } = useAppState()
  const unit = settings.weightUnit
  const today = todayISO()
  const sorted = [...weightEntries].sort((a, b) => a.date.localeCompare(b.date))
  const todayEntry = sorted.find(e => e.date === today)

  const [input, setInput] = useState(todayEntry ? String(toDisplay(todayEntry.valueKg, unit)) : '')

  const parsed = parseFloat(input)
  const canSave = input.trim() !== '' && !Number.isNaN(parsed)

  const handleSave = () => {
    if (!canSave) return
    logWeight(today, fromDisplay(parsed, unit))
  }

  const newestFirst = [...sorted].reverse()

  return (
    <div className="max-w-md mx-auto">
      <div className="border-b-2 border-ink flex items-center justify-between px-3 py-2">
        <div className="font-bold">Weight</div>
        <Link
          to="/settings"
          aria-label="Settings"
          className="flex h-[22px] w-[22px] items-center justify-center rounded border-[1.5px] border-faint"
        >
          ⚙
        </Link>
      </div>

      <div className="border-2 border-ink rounded-xl shadow-card bg-paper p-3 m-3">
        <Eyebrow>{formatWeightEyebrow(today)}</Eyebrow>
        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex items-center gap-1 border-[1.5px] border-ink rounded-lg px-2">
            <input
              type="number"
              inputMode="decimal"
              value={input}
              onChange={e => setInput(e.target.value)}
              className="text-2xl font-bold w-32 py-1 outline-none"
            />
            <span className="text-faint text-xs">{unit}</span>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="bg-ink text-paper rounded-lg px-4 font-semibold disabled:opacity-40"
          >
            Save
          </button>
        </div>
        <div className="text-faint text-[11px] mt-1.5">One entry per day · editable</div>
      </div>

      {sorted.length >= 2 && (
        <div className="mx-3 mb-3">
          <Eyebrow>LAST 14 DAYS</Eyebrow>
          <div className="mt-1.5">
            <TrendChart entries={sorted} unit={unit} />
          </div>
        </div>
      )}

      {sorted.length > 0 && (
        <div className="mx-3 mb-3">
          <Eyebrow>HISTORY</Eyebrow>
          <div className="mt-1.5">
            {newestFirst.map(entry => {
              const delta = weightDelta(sorted, entry.date)
              return (
                <div key={entry.date} className="flex items-center justify-between py-1.5 border-b border-line">
                  <span>{formatStepper(entry.date)}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">
                      {toDisplay(entry.valueKg, unit)} {unit}
                    </span>
                    {delta !== null && (
                      <span className={`w-8 text-right ${delta < 0 ? 'text-pos' : 'text-faint'}`}>{formatDelta(delta)}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
