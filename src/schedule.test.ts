import { it, expect } from 'vitest'
import { planned, streak, type Schedule } from './schedule'
import { initial } from './engine'
import { reminderDates } from './native'
const s: Schedule = {
  ...initial.schedule,
  mode: 'regular',
  anchor: '2026-12-25',
  interval: 3,
  overrides: { '2026-12-28': { minutes: 45, place: 1 } },
}
it('ancre les intervalles et isole les changements par date', () => {
  expect(planned(s, '2026-12-22').minutes).toBe(0)
  expect(planned(s, '2026-12-28')).toEqual({ minutes: 45, place: 1 })
  expect(planned(s, '2027-01-01').minutes).toBe(0)
  expect(planned(s, '2027-01-03').minutes).toBe(20)
})
it('conserve la série jusqu’à la fin du jour en cours', () => {
  const dates = new Set(['2026-12-31', '2027-01-01'])
  expect(streak(dates, '2027-01-02')).toBe(2)
  expect(streak(dates, '2027-01-03')).toBe(0)
})
it('répartit les rappels avant minuit si nécessaire', () => {
  const r = { enabled: true, time: '00:05', days: [], count: 3, delay: 30 }
  const now = new Date(2026, 11, 24, 18)
  const dates = reminderDates(r, s, now)
  expect(dates.slice(0, 3)).toEqual(
    [35, 45, 55].map((m) => new Date(2026, 11, 24, 23, m)),
  )
  expect(dates[3].getDate()).toBe(27)
  expect(reminderDates({ ...r, enabled: false }, s, now)).toEqual([])
})
it('distingue la durée commune des durées personnalisées', () => {
  const fixed = { ...initial.schedule, duration: 35 }
  expect(planned(fixed, '2026-12-25').minutes).toBe(35)
  expect(planned(fixed, '2026-12-26').minutes).toBe(0)
  expect(planned({ ...fixed, mode: 'custom' }, '2026-12-25').minutes).toBe(20)
})
