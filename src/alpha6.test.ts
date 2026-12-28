import { expect, it } from 'vitest'
import { adaptation, generate, initial, type Options } from './engine'
import { catalog } from './catalog'
import { workoutFor, tracks } from './programs'
import { upcoming, scheduledIndex, type Schedule } from './schedule'
import { statistics } from './Statistics'
import type { Entry } from './storage'

const schedule: Schedule = { ...initial.schedule, anchor: '2026-12-25' }
const options: Options = {
  minutes: 20,
  place: 0,
  zone: -1,
  day: 4,
  intensity: 1,
  avoid: [],
  free: false,
  date: schedule.anchor,
}

it('suit les séances planifiées, y compris ajouts et suppressions, au changement d’année', () => {
  for (const mode of ['regular', 'fixed', 'custom'] as const) {
    const s = {
      ...schedule,
      mode,
      interval: 7,
      overrides: {
        '2026-12-25': { minutes: 10, place: 0 },
        '2026-12-26': { minutes: 20, place: 0 },
        '2027-01-01': { minutes: 0, place: 0 },
      },
    }
    const dates = upcoming(s, s.anchor, 25)
    dates.forEach((date, i) => {
      expect(scheduledIndex(s, date)).toBe(i)
      expect(workoutFor({ ...initial, schedule: s }, date).index).toBe(i % 12)
    })
  }
})

it('propose trente séances distinctes, jouables sans matériel et progressives sur quatre phases', () => {
  const names = new Set<string>()
  const sequences = new Set<string>()
  const dates = upcoming(schedule, schedule.anchor, 12)
  for (const track of tracks) {
    const p = { ...initial, trackId: track.id, schedule }
    names.add(track.name[0])
    for (const session of track.sessions) {
      names.add(session.name[0])
      for (const variants of session.moves) {
        const exercises = variants.map((name) =>
          catalog.find((e) => e.name[0] === name),
        )
        expect(exercises.every(Boolean)).toBe(true)
        expect(new Set(exercises.map((ex) => ex!.zone)).size).toBe(1)
      }
    }
    const weeks = dates.map((date) =>
      generate(p, { ...options, date, minutes: track.minutes }),
    )
    const effort = weeks.map((steps) =>
      steps.filter((s) => s.kind === 'work' && s.cycle === 0),
    )
    for (let i = 0; i < 3; i++) {
      expect(effort[i].length).toBe(track.sessions[i].moves.length)
      sequences.add(effort[i].map((s) => s.ex!.name[0]).join(','))
      const seconds = effort.map((steps) =>
        steps.reduce((n, s) => n + s.seconds, 0),
      )
      expect(seconds[i + 3], track.id).toBeGreaterThan(seconds[i])
      expect(seconds[i + 9], track.id).toBeLessThan(seconds[i])
      const rests = weeks[i]
        .filter((s) => s.kind === 'rest')
        .map((s) => s.seconds)
      if (['ragnarok', 'asgard'].includes(track.id)) {
        expect(rests).toHaveLength(0)
        continue
      }
      expect(new Set(rests).size).toBe(track.id === 'fenrir' ? 1 : 2)
      expect(weeks[i + 6].find((s) => s.kind === 'rest')!.seconds).toBeLessThan(
        rests[0],
      )
    }
  }
  expect(names.size).toBe(40)
  expect(sequences.size).toBe(30)
})

it('respecte le budget, les exclusions et le matériel sur les quatre phases de chaque programme', () => {
  for (const track of tracks) {
    for (const date of upcoming(schedule, schedule.anchor, 12)) {
      for (const minutes of [1, 3, 7, 10, 20, 45]) {
        const p = {
          ...initial,
          schedule,
          trackId: track.id,
          injuries: { 2: '2027-12-01' },
          places: [{ name: 'Maison', items: [0] }],
        }
        const o = { ...options, date, minutes, avoid: [1] }
        const steps = generate(p, o)
        const test = workoutFor(p, date).index % 3
        const excludedTest =
          (track.id === 'ragnarok' && test !== 0) ||
          (track.id === 'fenrir' && test === 1)
        expect(steps.some((s) => s.kind === 'work')).toBe(!excludedTest)
        expect(
          steps.every(
            (s) =>
              !s.ex ||
              (![1, 2].includes(s.ex.zone) && s.ex.gear.every((g) => g === 0)),
          ),
        ).toBe(true)
        expect(steps.reduce((n, s) => n + s.seconds, 0)).toBeLessThanOrEqual(
          minutes * 60,
        )
      }
    }
  }
})

it('traduit les cinq ressentis en objectifs et repos gradués et borne les adaptations', () => {
  const levels = [1, 2, 3, 4, 5].map((d) => adaptation(0, d, false))
  expect(levels).toEqual([3, 1, 0, -1, -3])
  const plans = levels.map((progress) =>
    generate({ ...initial, schedule, progress }, options),
  )
  expect(
    plans.map((plan) => plan.find((s) => s.kind === 'work')!.reps),
  ).toEqual([10, 8, 7, 6, 4])
  expect(
    plans.map(
      (plan) => plan.find((s) => s.kind === 'work' && s.ex?.timed)!.seconds,
    ),
  ).toEqual([30, 24, 21, 18, 12])
  expect(
    plans.map((plan) => plan.find((s) => s.kind === 'rest')!.seconds),
  ).toEqual([14, 18, 20, 22, 26])
  expect(adaptation(0, 1, true)).toBe(-1)
  expect(adaptation(0, 5, true)).toBe(-3)
  expect(adaptation(2, 1, false)).toBe(1)
  expect(adaptation(-2, 5, false)).toBe(-1)
  expect(adaptation(-3, 4, false)).toBe(0)
})

it('aligne chiffres et graphes et compte séparément les séances du même jour', () => {
  function entry(date: string): Entry {
    return {
      date,
      elapsed: 300,
      name: 'Arc boréal',
      time: '09:00',
      free: false,
      early: false,
      difficulty: 3,
      fatigue: 0,
      adjust: 0,
      pain: [],
      sets: [{ name: ['Squats', 'Squats'] }],
    }
  }
  const history = [
    '2027-12-31',
    '2028-01-30',
    '2028-02-01',
    '2028-02-29',
    '2028-02-29',
    '2028-03-01',
  ].map(entry)
  for (const [period, total] of [2, 3, 4, 5].entries()) {
    const { count, elapsed, buckets } = statistics(
      history,
      '2028-02-29',
      period,
    )
    expect(count).toBe(total)
    expect(elapsed).toBe(total * 300)
    expect(buckets.reduce((n, b) => n + b.elapsed, 0)).toBe(elapsed)
    expect(buckets.reduce((n, b) => n + b.count, 0)).toBe(count)
    expect(buckets.filter((b) => b.count).at(-1)?.count).toBe(
      [2, 2, 3, 4][period],
    )
    expect(statistics([], '2028-02-29', period)).toMatchObject({
      count: 0,
      elapsed: 0,
    })
  }
})
