interface IconProps {
  className?: string
  filled?: boolean
}

export function TrackIcon({ className, filled }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="4" y="4" width="16" height="16" rx="5"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.5}
      />
    </svg>
  )
}

export function PlanIcon({ className, filled }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="4" y="4" width="16" height="16" rx="1"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.5}
      />
    </svg>
  )
}

export function WeightIcon({ className, filled }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle
        cx="12" cy="12" r="8"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.5}
      />
    </svg>
  )
}

export function CartIcon({ className }: IconProps) {
  return (
    <span className={className} role="img" aria-label="Cart">🛒</span>
  )
}

export function GearIcon({ className }: IconProps) {
  return (
    <span className={className} role="img" aria-label="Settings">⚙</span>
  )
}
