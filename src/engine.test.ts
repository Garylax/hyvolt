import { describe, it, expect } from 'vitest'
import { initial, generate, tick, done, type Options, type Run } from './engine'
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
      places: [[], [0], [1], [0, 1], initial.places[1]],
    }
    for (const [place, list] of p.places.entries()) {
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
  it('compte le sport externe comme du cardio et reste déterministe', () => {
    const p = {
      ...initial,
      days: [{ minutes: 30, sport: 'Badminton', place: 0 }],
    }
    expect(generate(p, base).some((s) => s.ex?.zone === 4)).toBe(false)
    expect(generate(initial, base)).toEqual(generate(initial, base))
    expect(generate(initial, base).some((s) => s.ex?.zone === 4)).toBe(true)
  })
})
it('enchaîne le Tabata, fige les pauses et coupe au plafond même après un repos prolongé', () => {
  const options = { ...base, zone: 4, minutes: 1 }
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
    actual: [],
  }
  expect(tick({ ...r, paused: true }, 50).elapsed).toBe(0)
  expect(tick(r, 20).steps[tick(r, 20).index].kind).toBe('rest')
  expect(tick(r, 30).index).toBe(2)
  steps[1].seconds += 20
  const end = tick(r, 80)
  expect(end.elapsed).toBe(60)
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
