import { useEffect, useState } from 'react'
import type { EntryRef } from '../data/types'
import { useAppState } from '../data/store'
import { searchItems } from '../data/search'
import { statsForRef, makeDb } from '../data/stats'

export function AddSearchSheet({ open, onClose, onPick, title }: {
  open: boolean
  onClose(): void
  onPick(ref: EntryRef, quantity: number): void
  title: string
}) {
  const { foods, meals, logEntries } = useAppState()
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const db = makeDb(foods, meals)
  const results = searchItems(query, foods, meals, logEntries)

  const defaultQtyFor = (ref: EntryRef): number =>
    ref.kind === 'food' ? (foods.find(f => f.id === ref.id)?.servingSize ?? 1) : 1

  const handlePick = (ref: EntryRef) => {
    onPick(ref, defaultQtyFor(ref))
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-[rgba(40,38,34,.18)]" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 md:inset-0 md:flex md:items-center md:justify-center">
        <div
          role="dialog"
          aria-modal="true"
          className="relative w-full border-2 border-ink rounded-t-xl bg-paper shadow-card p-4 md:w-[420px] md:rounded-xl"
        >
          <div className="mb-2 text-sm font-bold">{title}</div>
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search food or meal…"
            className="mb-2 w-full rounded border border-border-2 px-2 py-1.5 text-sm"
          />
          <div className="max-h-[50vh] overflow-y-auto">
            {query.trim() && results.length === 0 && (
              <div className="py-2 text-sm text-ghost">No matches</div>
            )}
            {results.map(r => {
              const isFood = r.ref.kind === 'food'
              const kcal = statsForRef(r.ref, defaultQtyFor(r.ref), db).kcal
              return (
                <button
                  key={`${r.ref.kind}:${r.ref.id}`}
                  type="button"
                  onClick={() => handlePick(r.ref)}
                  className="flex w-full items-center justify-between gap-2 py-2 text-left"
                >
                  <span className={`flex items-center gap-1.5 ${isFood ? 'text-ink-soft' : ''}`}>
                    {r.name}
                    {!isFood && (
                      <span className="rounded border border-border-2 px-1 text-[9px] text-faint">meal</span>
                    )}
                  </span>
                  <span className="text-[12px] text-faint">{Math.round(kcal)} kcal</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
