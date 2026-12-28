import type { Program } from './circuit'

export type Slot = {
  minutes: number
  place: number
  id?: string
  trackId?: string
  program?: Program
}
// The first slot retains the v4 representation for existing weekly plans.
export type Day = Slot & { extra?: Slot[] }
export function sessions(day: Day): Slot[] {
  const { extra = [], ...first } = day
  return first.minutes ? [first, ...extra] : []
}
export function asDay(slots: Slot[]): Day {
  const [first, ...extra] = slots
  if (!first) return { minutes: 0, place: 0 }
  return extra.length ? { ...first, extra } : first
}
export const slotId = (slot: Pick<Slot, 'id'>) => slot.id ?? 'base'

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

// Include one-off workouts before a future start date, even for long intervals.
export function upcoming(s: Schedule, from: string, count: number) {
  const dates: string[] = []
  let key = from
  if (s.mode === 'regular' && key < s.anchor) {
    dates.push(
      ...Object.keys(s.overrides ?? {})
        .filter((d) => d >= from && d < s.anchor && planned(s, d).minutes)
        .sort()
        .slice(0, count),
    )
    key = s.anchor
  }
  if (s.mode !== 'regular' && !s.days.some((day) => day.minutes))
    return Object.keys(s.overrides ?? {})
      .filter((d) => d >= from && planned(s, d).minutes)
      .sort()
      .slice(0, count)
  while (dates.length < count && key.length === 10) {
    if (planned(s, key).minutes) dates.push(key)
    key = dateKey(offset(key, 1))
  }
  return dates
}

// Number of scheduled sessions from the start date up to (excluding) key.
// Count full weeks at once so a distant preview costs at most six weekday checks.
export function scheduledIndex(
  s: Schedule,
  key: string,
  matches: (slot: Slot) => boolean = () => true,
) {
  const days = Math.max(0, (Date.parse(key) - Date.parse(s.anchor)) / 86400000)
  const base = { ...s, overrides: undefined }
  const countDay = (day: Day) => sessions(day).filter(matches).length
  let count = 0
  if (s.mode === 'regular') {
    count = Math.ceil(days / s.interval) * countDay(planned(base, s.anchor))
  } else {
    count = Math.floor(days / 7) * s.days.reduce((n, d) => n + countDay(d), 0)
    const first = weekday(offset(s.anchor))
    for (let i = 0; i < days % 7; i++)
      count += countDay(s.days[(first + i) % 7])
  }
  for (const [date, day] of Object.entries(s.overrides ?? {})) {
    if (date >= key || (date < s.anchor && key >= s.anchor)) continue
    count +=
      countDay(day) - (date < s.anchor ? 0 : countDay(planned(base, date)))
  }
  return count
}
