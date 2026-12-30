import { expect, it } from 'vitest'
import { initial } from './engine'
import type { Entry } from './storage'
import { weekSummary } from './Week'

const date = '2026-12-30'
const slot = { minutes: 20, place: 0 }
const agenda = {
  p: {
    ...initial,
    schedule: {
      ...initial.schedule,
      anchor: '2026-12-23',
      overrides: { [date]: { ...slot, extra: [{ ...slot, id: 'soir' }] } },
    },
  },
  past: { '2026-12-28': slot },
  l: 0,
  t: (fr: string) => fr,
}
const entry: Entry = {
  date,
  name: 'Matin',
  time: '08:10',
  elapsed: 30,
  early: false,
  free: false,
  difficulty: 3,
  fatigue: 0,
  adjust: 0,
  pain: [],
  sets: [{ name: ['Squats', 'Squats'] }],
}
it('compte une fois chaque créneau validé, même avec séances libres, doublons et bilans vides', () => {
  const history = [
    { ...entry, date: '2026-12-28' },
    { ...entry, free: true },
    { ...entry, sets: [] },
    { ...entry, slot: 'soir' },
    { ...entry, slot: 'soir' },
  ]
  const { days, description, progress } = weekSummary(
    { ...agenda, history },
    date,
    0,
  )
  expect(description).toBe('Semaine 2 sur 4, 2 séances faites sur 4')
  expect(progress).toEqual([1, 0.5, 0, 0])
  expect(days[2].todo).toEqual([slot])
  expect(days[6].key).toBe('2027-01-03')
})
it('gère les semaines sans créneau et reboucle après quatre semaines civiles', () => {
  const ctx = { ...agenda, history: [] }
  const empty = weekSummary(ctx, date, -1)
  expect(empty.description).toContain('aucune séance prévue')
  expect(empty.progress).toEqual([0, 0, 0, 0])
  expect(weekSummary(ctx, date, 2).progress).toEqual([1, 1, 1, 0])
  expect(weekSummary(ctx, date, 3).progress).toEqual([0, 0, 0, 0])
})
