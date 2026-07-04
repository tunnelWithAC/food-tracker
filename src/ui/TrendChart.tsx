import type { WeightEntry } from '../data/types'
import { toDisplay } from '../data/weight'
import { parseISO } from '../data/dates'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const WIDTH = 300
const HEIGHT = 80
const PAD = 8

function formatAxisLabel(iso: string): string {
  const d = parseISO(iso)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export default function TrendChart({ entries, unit }: { entries: WeightEntry[]; unit: 'kg' | 'lb' }) {
  const last14 = entries.slice(-14)
  const values = last14.map(e => toDisplay(e.valueKg, unit))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const points = values.map((v, i) => {
    const x = last14.length === 1 ? PAD : PAD + (i / (last14.length - 1)) * (WIDTH - 2 * PAD)
    const y = PAD + (1 - (v - min) / range) * (HEIGHT - 2 * PAD)
    return [x, y] as const
  })

  const lastPoint = points[points.length - 1]

  return (
    <div className="border-[1.5px] border-line rounded-lg p-2">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full">
        <polyline
          fill="none"
          stroke="#2b2b2b"
          strokeWidth="1.5"
          points={points.map(([x, y]) => `${x},${y}`).join(' ')}
        />
        {lastPoint && <circle cx={lastPoint[0]} cy={lastPoint[1]} r="3" fill="#2b2b2b" />}
      </svg>
      <div className="flex justify-between text-faint text-[9px]">
        <span>{formatAxisLabel(last14[0].date)}</span>
        <span>{formatAxisLabel(last14[last14.length - 1].date)}</span>
      </div>
    </div>
  )
}
