import { describe, it, expect } from 'vitest'
import {
  initial,
  intensity,
  generate,
  tick,
  countdownFor,
  next,
  done,
  type Options,
  type Run,
} from './engine'
import { catalog } from './catalog'
const base: Options = {
  minutes: 10,
  day: 0,
  place: 0,
  zone: -1,
  intensity: 1,
  avoid: [],
  free: false,
}
describe('Planification', () => {
  it('ne dépasse jamais le plafond, repos et phases optionnelles compris', () => {
    for (const minutes of [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60, 90, 180]) {
      for (const goal of [0, 1, 2, 3])
        for (const intensity of [0, 1, 2])
          for (const flags of [0, 1, 2, 3]) {
            const steps = generate(
              {
                ...initial,
                goal,
                progress: (flags - 1) * 2,
                warm: !!(flags & 1),
                stretch: !!(flags & 2),
              },
              { ...base, minutes, intensity, day: minutes % 7 },
            )
            expect(steps.some((s) => s.kind === 'work')).toBe(true)
            expect(steps.every((s) => s.seconds > 0)).toBe(true)
            expect(
              steps.reduce((sum, s) => sum + s.seconds, 0),
            ).toBeLessThanOrEqual(minutes * 60)
          }
    }
  })
  it('vérifie tout le matériel, y compris pour les exercices personnalisés', () => {
    const custom = { ...catalog[0], gear: [0, 1] }
    const p = {
      ...initial,
      custom: [custom],
      places: [[], [0], [1], [0, 1]].map((items) => ({ items, name: 'Test' })),
    }
    for (const [place, { items: list }] of p.places.entries()) {
      const steps = generate(p, {
        ...base,
        minutes: 60,
        zone: 0,
        place,
        intensity: 2,
      })
      expect(steps.some((s) => s.ex === custom)).toBe(
        list.includes(0) && list.includes(1),
      )
      expect(
        steps.every((s) => !s.ex || s.ex.gear.every((g) => list.includes(g))),
      ).toBe(true)
    }
  })
  it('exclut les limitations permanentes et les douleurs du jour', () => {
    const p = { ...initial, avoid: [0, 5] }
    const steps = generate(p, { ...base, avoid: [2, 3] })
    expect(steps.length).toBeGreaterThan(0)
    expect(steps.every((s) => !s.ex || [1, 4].includes(s.ex.zone))).toBe(true)
    expect(generate(p, { ...base, zone: 0 })).toEqual([])
    expect(generate(p, { ...base, minutes: 0 })).toEqual([])
  })
  it('répète le même cycle et adapte les objectifs selon la calibration', () => {
    const p = { ...initial, maxima: [18, null, 30, 40] }
    const steps = generate(p, { ...base, minutes: 20 })
    expect(steps).toEqual(generate(p, { ...base, minutes: 20 }))
    const first = steps.filter((s) => s.kind === 'work' && s.cycle === 0)
    expect(first[0].reps).toBe(9)
    expect(first[1].reps).toBe(15)
    expect(first.map((s) => s.ex)).toEqual(
      steps.filter((s) => s.kind === 'work' && s.cycle === 1).map((s) => s.ex),
    )
    expect(intensity(initial)).toBe(0)
    expect(intensity(p)).toBe(1)
  })
  it('module le départ prudent selon le rythme et le ressenti', () => {
    const reps = (frequency: number, progress = 0) =>
      generate(
        { ...initial, frequency, progress },
        { ...base, intensity: 0 },
      ).find((s) => s.kind === 'work')!.reps
    expect(reps(0)).toBeLessThan(reps(4))
    expect(reps(0, -1)).toBeLessThan(reps(0))
  })
})
it('décompte avant le départ, fige les pauses et coupe au plafond', () => {
  const options = { ...base, zone: 4, minutes: 2 }
  const steps = generate({ ...initial, warm: false, stretch: false }, options)
  const r: Run = {
    steps,
    options,
    elapsed: 0,
    inStep: 0,
    index: 0,
    early: false,
    date: '',
    paused: false,
    skipped: [],
    countdown: 3,
  }
  expect(tick({ ...r, paused: true }, 50).elapsed).toBe(0)
  expect(tick(r, 2).countdown).toBe(1)
  expect(tick(r, 3).elapsed).toBe(0)
  expect(tick(r, 3 + steps[0].seconds).index).toBe(1)
  steps[1].seconds += 120
  const end = tick(r, 150)
  expect(end.elapsed).toBe(120)
  expect(done(end)).toBe(true)
  expect(end.early).toBe(true)
})

it('garde la mobilité personnalisée en répétitions hors des phases au chrono', () => {
  const custom = { ...catalog[0], zone: 5 }
  const steps = generate({ ...initial, custom: [custom] }, { ...base, zone: 5 })
  expect(steps.some((s) => s.ex === custom && s.reps > 0)).toBe(true)
  expect(
    steps
      .filter((s) => s.kind === 'warm' || s.kind === 'stretch')
      .every((s) => s.ex?.timed),
  ).toBe(true)
})

it('remplace toutes les occurrences, recalcule le chrono et écarte le matériel absent', () => {
  const options = { ...base, zone: 3, minutes: 15 }
  const deadBug = catalog.find((e) => e.name[0] === 'Dead bug')!
  const work = generate(initial, options, { 0: deadBug }).filter(
    (s) => s.kind === 'work' && s.slot === 0,
  )
  expect(work.length).toBeGreaterThan(1)
  expect(work.every((s) => s.ex === deadBug && s.reps > 0)).toBe(true)
  const push = { ...base, zone: 0 }
  const incline = catalog.find((e) => e.name[0] === 'Pompes inclinées')!
  expect(generate(initial, push, { 0: incline })).toEqual(
    generate(initial, push),
  )
})

it('décompte sur le repos ou avant chaque effort enchaîné sans écourter le travail', () => {
  const work = { kind: 'work' as const, seconds: 10, reps: 0 }
  const r: Run = {
    options: base,
    date: '',
    elapsed: 0,
    inStep: 0,
    index: 0,
    paused: false,
    skipped: [],
    countdown: 0,
    early: false,
    steps: [work, { kind: 'rest', seconds: 5, reps: 0 }, work, work],
  }
  expect([11, 12, 13, 14, 15].map((t) => countdownFor(tick(r, t)))).toEqual([
    0, 3, 2, 1, 0,
  ])
  expect(tick(r, 15)).toMatchObject({ index: 2, inStep: 0, elapsed: 15 })
  const skipped = next(tick(r, 11))
  expect(skipped.countdown).toBe(3)
  expect(tick(skipped, 3)).toMatchObject({ index: 2, inStep: 0, elapsed: 11 })
  expect(tick(r, 26)).toMatchObject({
    index: 3,
    countdown: 2,
    inStep: 0,
    elapsed: 25,
  })
  expect(tick(r, 29)).toMatchObject({
    index: 3,
    countdown: 0,
    inStep: 1,
    elapsed: 26,
  })
})
