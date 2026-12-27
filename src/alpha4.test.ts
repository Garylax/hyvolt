import { afterEach, expect, it, vi } from 'vitest'
import { initial, generate } from './engine'
import { circuitPlan, empty } from './circuit'
import { nextMonth, planned } from './schedule'
import { reminderDates } from './native'
import { statistics } from './Statistics'
import { read, type Entry } from './storage'

afterEach(() => vi.unstubAllGlobals())

it('conserve les données et les exclusions de 0.3, même si la séance en pause est invalide', () => {
  const { injuries, ...profile } = initial
  const old = {
    ...read(),
    version: 3,
    ready: true,
    profile: { ...profile, avoid: [1] },
    reminder: { enabled: true, time: '07:45', delays: [15, 5, 30] },
    run: { date: 'invalid' },
  }
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (k === 'hyvolt.v3' ? JSON.stringify(old) : null),
  })
  const data = read()
  expect(data.version).toBe(4)
  expect(data.ready).toBe(true)
  expect(data.profile).toEqual({ ...initial, avoid: [1] })
  expect(data.reminder).toEqual(old.reminder)
  expect(data.run).toBeUndefined()
})

it('respecte la date de reprise dans les séances prévues et les circuits enregistrés', () => {
  const p = { ...initial, injuries: { 2: '2027-01-01' } }
  const options = {
    day: 1,
    minutes: 20,
    place: 0,
    zone: 2,
    avoid: [],
    free: false,
    intensity: 1,
  }
  const circuit = { ...empty, items: [{ key: 'Squats', amount: 8 }] }
  for (const date of ['2026-12-31', '2027-01-01']) {
    const o = { ...options, date }
    const available = date === '2027-01-01'
    expect(generate(p, o).length > 0).toBe(available)
    expect(circuitPlan(p, { ...o, free: true }, circuit).steps.length > 0).toBe(
      available,
    )
  }
})

it('cumule le temps depuis lundi, le premier du mois et le premier janvier, même à cheval sur deux années', () => {
  function entry(
    date: string,
    elapsed: number,
    extra: Partial<Entry> = {},
  ): Entry {
    return {
      date,
      elapsed,
      name: 'A',
      early: false,
      sets: [{ name: ['Squats', 'Squats'] }],
      time: '09:25',
      free: true,
      adjust: 0,
      difficulty: 3,
      fatigue: 0,
      pain: [],
      ...extra,
    }
  }
  const history = [
    entry('2027-01-04', 5),
    entry('2027-01-03', 70),
    entry('2027-01-02', 60),
    entry('2027-01-01', 30, { incomplete: true }),
    entry('2026-12-31', 25, { early: true }),
    entry('2026-12-28', 90, { name: 'B' }),
    entry('2026-12-27', 10, { sets: [] }),
  ]
  const totals = (date: string) =>
    [0, 1, 2, 3].map((i) => statistics(history, date, i).elapsed)
  const { best } = statistics(history, '2027-01-03')
  expect(totals('2027-01-03')).toEqual([275, 160, 160, 285])
  expect([...best]).toEqual([
    ['A', 60],
    ['B', 90],
  ])
  expect(totals('2027-02-01')).toEqual([0, 0, 165, 290])
})

it('limite les changements de séance et de rappel à la date choisie', () => {
  const s = {
    ...initial.schedule,
    overrides: {
      '2026-12-25': { minutes: 0, place: 0 },
      '2026-12-26': { minutes: 25, place: 1 },
    },
  }
  expect(planned(s, '2026-12-25').minutes).toBe(0)
  expect(planned(s, '2026-12-26')).toEqual({ minutes: 25, place: 1 })
  expect(planned(s, '2027-01-01').minutes).toBe(20)
  const alerts = reminderDates(
    { enabled: true, delays: [5], time: '08:00' },
    s,
    new Date(2026, 11, 24),
  )
  expect(alerts[0]).toEqual(new Date(2026, 11, 26, 7, 55))
})

it('échéance mensuelle au dernier jour si le mois suivant est plus court', () => {
  expect(nextMonth('2027-01-31')).toBe('2027-02-28')
  expect(nextMonth('2028-01-31')).toBe('2028-02-29')
  expect(nextMonth('2026-12-25')).toBe('2027-01-25')
})
