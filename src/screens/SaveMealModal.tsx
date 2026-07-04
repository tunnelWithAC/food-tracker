import { useState } from 'react'
import { Eyebrow } from '../ui/atoms'

export function SaveMealModal({
  items,
  onCancel,
  onSave,
}: {
  items: string[]
  onCancel(): void
  onSave(name: string): void
}) {
  const [name, setName] = useState('')

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center">
      <div className="fixed inset-0 bg-[rgba(40,38,34,.4)]" onClick={onCancel} />
      <div role="dialog" aria-modal="true" className="relative border-[2.5px] border-ink rounded-xl bg-paper p-4 w-80">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-sm">Save as meal</span>
          <button type="button" onClick={onCancel} aria-label="Close" className="text-lg leading-none">
            ✕
          </button>
        </div>
        <Eyebrow>Meal name</Eyebrow>
        <input
          autoFocus
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Chicken & rice bowl"
          className="mt-1 w-full rounded border border-border-2 px-2 py-1.5 text-sm"
        />
        <div className="mt-2 text-faint text-xs">
          {items.length} items · {items.join(', ')}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border-[1.5px] border-ink rounded-[7px] py-1.5 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(name)}
            className="flex-1 bg-ink text-paper rounded-[7px] py-1.5 text-sm font-semibold"
          >
            Save meal
          </button>
        </div>
      </div>
    </div>
  )
}
