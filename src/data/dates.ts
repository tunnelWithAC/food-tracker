export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
export const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function dayOfWeek(iso: string): number {
  return parseISO(iso).getDay()
}

export function formatStepper(iso: string): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} · ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function formatDayCol(iso: string): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()}`
}

export function formatWeekRange(startIso: string): string {
  const a = parseISO(startIso)
  const b = parseISO(addDays(startIso, 6))
  const end = a.getMonth() === b.getMonth() ? `${b.getDate()}` : `${MONTHS[b.getMonth()]} ${b.getDate()}`
  return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${end}`
}

export function formatSlot(h: number): string {
  return `${h}:00`
}

export function formatHour(h: number): string {
  if (h === 0) return '12am'
  if (h < 12) return `${h}am`
  if (h === 12) return '12pm'
  return `${h - 12}pm`
}
