import type { ReactNode } from 'react'
import type { MacroStats } from '../data/types'

export function StatChip({ children }: { children: ReactNode }) {
  return <span className="bg-stat rounded px-1.5 text-[11px] font-bold">{children}</span>
}

export function MacroBar({ stats, className = '' }: { stats: MacroStats; className?: string }) {
  return (
    <div className={`h-[5px] rounded flex overflow-hidden ${className}`}>
      <div className="bg-macro-p" style={{ flexGrow: Math.max(stats.protein, 0.01) }} />
      <div className="bg-macro-c" style={{ flexGrow: Math.max(stats.carbs, 0.01) }} />
      <div className="bg-macro-f" style={{ flexGrow: Math.max(stats.fat, 0.01) }} />
    </div>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-[10px] font-bold uppercase tracking-[.5px] text-faint">{children}</div>
}

export function ProgressBar({ pct }: { pct: number }) {
  const width = Math.min(Math.max(pct, 0), 100)
  return (
    <div className="h-2 rounded-[5px] bg-fill-track">
      <div className="h-2 rounded-[5px] bg-ink" style={{ width: `${width}%` }} />
    </div>
  )
}
