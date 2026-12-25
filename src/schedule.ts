export type Day = { minutes: number; place: number }
export type Schedule = {
  mode: 'fixed' | 'regular' | 'custom'
  anchor: string
  interval: number
  duration: number
  days: Day[]
  overrides?: Record<string, Day>
  place: number
}
export function dateKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')
}
export function offset(key: string, n = 0) {
  const d = new Date(key + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d
}
export const weekday = (d: Date) => (d.getDay() + 6) % 7
export function planned(s: Schedule, key: string): Day {
  if (s.overrides?.[key]) return s.overrides[key]
  const day = s.days[weekday(offset(key))]
  if (s.mode !== 'regular')
    return s.mode === 'fixed' && day.minutes
      ? { ...day, minutes: s.duration }
      : day
  // ISO date-only strings use UTC midnight, even across DST transitions.
  const distance = (Date.parse(key) - Date.parse(s.anchor)) / 86400000
  if (distance < 0 || distance % s.interval) return { minutes: 0, place: 0 }
  return { minutes: s.duration, place: s.place }
}
export function streak(dates: Set<string>, today: string) {
  let n = 0,
    key = dates.has(today) ? today : dateKey(offset(today, -1))
  while (dates.has(key)) {
    n++
    key = dateKey(offset(key, -1))
  }
  return n
}

export function nextMonth(key: string) {
  const d = offset(key)
  const last = new Date(d.getFullYear(), d.getMonth() + 2, 0)
  last.setDate(Math.min(d.getDate(), last.getDate()))
  return dateKey(last)
}
