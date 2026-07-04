import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppState, updateSettings, appendTargetRecords } from '../data/store'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays, dayOfWeek, formatHour } from '../data/dates'
import type { MacroStats, TargetRecord } from '../data/types'

// Mon..Sun display order (seed/wireframe order), independent of JS's Sun=0 dayOfWeek numbering.
const WEEK_DOWS = [1, 2, 3, 4, 5, 6, 0]
const DOW_LABEL: Record<number, string> = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' }

function nowIso(): string {
  return new Date().toISOString()
}

/** The next date (today or later) that falls on the given day-of-week. */
function nextOccurrence(today: string, dow: number): string {
  const diff = (dow - dayOfWeek(today) + 7) % 7
  return addDays(today, diff)
}

function BaseTile({
  label,
  value,
  emphasized,
  onCommit,
}: {
  label: string
  value: number
  emphasized: boolean
  onCommit(raw: string): void
}) {
  return (
    <div
      className={`flex-1 rounded-lg p-2 ${emphasized ? 'border-[1.5px] border-ink' : 'border-[1.5px] border-border-2'}`}
    >
      <input
        aria-label={label}
        type="number"
        key={value}
        defaultValue={value}
        onBlur={e => onCommit(e.target.value)}
        className="font-bold text-[15px] w-full outline-none"
      />
      <div className="text-[9px] text-faint uppercase">{label}</div>
    </div>
  )
}

function DayTile({ dow, kcal, onCommit }: { dow: number; kcal: number; onCommit(raw: string): void }) {
  const [focused, setFocused] = useState(false)
  return (
    <div
      className={`flex-1 rounded-md p-1 text-center ${focused ? 'border-[1.5px] border-ink' : 'border-[1.5px] border-border-2'}`}
    >
      <div className="text-[10px] text-faint">{DOW_LABEL[dow]}</div>
      <input
        aria-label={`${DOW_LABEL[dow]} kcal`}
        type="number"
        key={kcal}
        defaultValue={kcal}
        onFocus={() => setFocused(true)}
        onBlur={e => {
          setFocused(false)
          onCommit(e.target.value)
        }}
        className="text-[10px] font-bold w-full text-center outline-none"
      />
    </div>
  )
}

function CollapsibleSection({
  title,
  isOpen,
  onToggle,
}: {
  title: string
  isOpen: boolean
  onToggle(): void
}) {
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="w-full border-[1.5px] border-border-2 rounded-xl bg-paper p-3 flex justify-between items-center text-left"
      >
        <span className="font-bold">{title}</span>
        <span className="text-faint">›</span>
      </button>
    )
  }
  return (
    <div className="border-2 border-ink rounded-xl bg-paper p-3">
      <button type="button" onClick={onToggle} className="font-bold w-full text-left flex justify-between items-center">
        {title}
        <span className="text-faint">›</span>
      </button>
      <div className="text-faint text-xs mt-2">No settings yet</div>
    </div>
  )
}

export default function SettingsScreen() {
  const navigate = useNavigate()
  const { targetRecords, settings } = useAppState()
  const [openSection, setOpenSection] = useState<string | null>(null)

  const today = todayISO()
  const base = resolveTarget(targetRecords, today)
  const customPerDay = settings.customPerDay

  const perDayKcal = (dow: number): number => resolveTarget(targetRecords, nextOccurrence(today, dow)).kcal

  function commitBaseEdit(field: keyof MacroStats, raw: string) {
    const value = Number(raw)
    if (!Number.isFinite(value)) return
    const newBase: MacroStats = { ...base, [field]: value }
    const setAt = nowIso()
    if (!customPerDay) {
      appendTargetRecords([{ setAt, scope: 'all', targets: newBase }])
    } else {
      const dowRecords: TargetRecord[] = WEEK_DOWS.map(dow => ({
        setAt,
        scope: 'dow',
        dayOfWeek: dow,
        targets: { ...newBase, kcal: perDayKcal(dow) },
      }))
      // dow records must precede the 'all' record in the appended batch: they share
      // the same setAt, and resolveTarget's latest-wins reduce keeps the first match
      // on a tie, so this ordering is what lets each day's kcal survive the base edit.
      appendTargetRecords([...dowRecords, { setAt, scope: 'all', targets: newBase }])
    }
  }

  function commitDayEdit(dow: number, raw: string) {
    const kcal = Number(raw)
    if (!Number.isFinite(kcal)) return
    appendTargetRecords([{ setAt: nowIso(), scope: 'dow', dayOfWeek: dow, targets: { ...base, kcal } }])
  }

  function handleToggle() {
    const setAt = nowIso()
    if (!customPerDay) {
      updateSettings({ customPerDay: true })
      const dowRecords: TargetRecord[] = WEEK_DOWS.map(dow => ({
        setAt,
        scope: 'dow',
        dayOfWeek: dow,
        targets: { ...base, kcal: perDayKcal(dow) },
      }))
      appendTargetRecords(dowRecords)
    } else {
      updateSettings({ customPerDay: false })
      appendTargetRecords([{ setAt, scope: 'all', targets: base }])
    }
  }

  function stepStart(delta: number) {
    const { startHour, endHour } = settings.timelineRange
    const next = Math.min(Math.max(startHour + delta, 0), endHour - 1)
    updateSettings({ timelineRange: { startHour: next, endHour } })
  }

  function stepEnd(delta: number) {
    const { startHour, endHour } = settings.timelineRange
    const next = Math.min(Math.max(endHour + delta, startHour + 1), 23)
    updateSettings({ timelineRange: { startHour, endHour: next } })
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="border-b-2 border-ink flex items-center gap-2 px-3 py-2">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)}>
          ‹
        </button>
        <div className="font-bold">Settings</div>
      </div>

      <div className="m-3 space-y-3">
        {/* Target Macros — always expanded */}
        <div className="border-2 border-ink rounded-xl bg-paper p-3">
          <div className="font-bold">Target Macros</div>
          <div className="flex gap-2 mt-2">
            <BaseTile label="KCAL" value={base.kcal} emphasized onCommit={raw => commitBaseEdit('kcal', raw)} />
            <BaseTile label="P" value={base.protein} emphasized={false} onCommit={raw => commitBaseEdit('protein', raw)} />
            <BaseTile label="C" value={base.carbs} emphasized={false} onCommit={raw => commitBaseEdit('carbs', raw)} />
            <BaseTile label="F" value={base.fat} emphasized={false} onCommit={raw => commitBaseEdit('fat', raw)} />
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-sm">Custom per day of week</span>
            <button
              type="button"
              role="switch"
              aria-checked={customPerDay}
              aria-label="Custom per day of week"
              onClick={handleToggle}
              className={`w-9 h-5 rounded-full relative transition-colors ${customPerDay ? 'bg-ink' : 'bg-fill-track'}`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-paper transition-transform ${customPerDay ? 'translate-x-[18px]' : 'translate-x-0.5'}`}
              />
            </button>
          </div>

          {customPerDay && (
            <div className="flex gap-1 mt-3">
              {WEEK_DOWS.map(dow => (
                <DayTile key={dow} dow={dow} kcal={perDayKcal(dow)} onCommit={raw => commitDayEdit(dow, raw)} />
              ))}
            </div>
          )}

          <div className="text-faint text-[10px] mt-3">
            Recurring weekly template · applies to all future weeks. Past days keep their original target.
          </div>
        </div>

        {/* Meal Tracking — always expanded */}
        <div className="border-2 border-ink rounded-xl bg-paper p-3">
          <div className="font-bold">Meal Tracking</div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm">Timeline hours</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 border-[1.5px] border-ink rounded-md px-1.5 py-0.5">
                <button type="button" data-testid="start-hour-minus" aria-label="Decrease start hour" onClick={() => stepStart(-1)}>
                  −
                </button>
                <span className="text-xs">{formatHour(settings.timelineRange.startHour)}</span>
                <button type="button" data-testid="start-hour-plus" aria-label="Increase start hour" onClick={() => stepStart(1)}>
                  +
                </button>
              </div>
              <span className="text-faint text-xs">to</span>
              <div className="flex items-center gap-1 border-[1.5px] border-ink rounded-md px-1.5 py-0.5">
                <button type="button" data-testid="end-hour-minus" aria-label="Decrease end hour" onClick={() => stepEnd(-1)}>
                  −
                </button>
                <span className="text-xs">{formatHour(settings.timelineRange.endHour)}</span>
                <button type="button" data-testid="end-hour-plus" aria-label="Increase end hour" onClick={() => stepEnd(1)}>
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <CollapsibleSection
          title="Meal Planning"
          isOpen={openSection === 'planning'}
          onToggle={() => setOpenSection(s => (s === 'planning' ? null : 'planning'))}
        />

        <CollapsibleSection
          title="Shopping List"
          isOpen={openSection === 'shopping'}
          onToggle={() => setOpenSection(s => (s === 'shopping' ? null : 'shopping'))}
        />

        {/* Weight Tracking — always inline, no expand/collapse */}
        <div className="border-[1.5px] border-border-2 rounded-xl bg-paper p-3 flex justify-between items-center">
          <span className="font-bold">Weight Tracking</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-faint">Unit</span>
            <div className="border-[1.5px] border-ink rounded-md overflow-hidden flex">
              {(['kg', 'lb'] as const).map(unit => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => updateSettings({ weightUnit: unit })}
                  className={`px-2 py-0.5 text-xs font-semibold ${settings.weightUnit === unit ? 'bg-ink text-paper' : ''}`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
