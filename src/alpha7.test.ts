import { expect, it } from 'vitest'
import { generate, initial, optionsFor, next, tick, type Run } from './engine'
import { goals, tracksByGoal, tracks, workoutFor } from './programs'
import { asDay, planned, scheduledIndex, sessions } from './schedule'
import { pending, type Entry } from './storage'
import { version } from './releases'
import gradle from '../android/app/build.gradle?raw'
import lock from '../package-lock.json?raw'

const date = '2026-12-25'
const profile = { ...initial, warm: false, stretch: false }
const options = (trackId: string, rotation = 0) => ({
  ...optionsFor(profile, date, { trackId, minutes: 20, place: 0 }, true),
  rotation,
})

it('publie les mêmes numéros de version côté web, npm et Android', () => {
  expect(version).toBe('0.9.5-alpha.9')
  const manifest = JSON.parse(lock)
  expect(manifest.version).toBe(version)
  expect(manifest.packages[''].version).toBe(version)
  expect(gradle).toMatch(/^\s*versionCode 19$/m)
  expect(gradle).toContain('versionName "' + version + '"')
})

it('regroupe les dix programmes et localise chaque séance et consigne', () => {
  expect(goals.map((x) => x.name[0])).toEqual([
    'Polyvalence',
    'Muscle',
    'Endurance',
    'Remise en forme',
  ])
  expect(tracksByGoal.map((list) => list.map((x) => x.name))).toEqual([
    [
      ['HIIT', 'HIIT'],
      ['Cardio-training', 'Cardio training'],
      ['Intensité maximale', 'Max intensity'],
    ],
    [
      ['Endurance musculaire', 'Muscular endurance'],
      ['Hypertrophie', 'Hypertrophy'],
      ['Force', 'Strength'],
    ],
    [
      ['Endurance fondamentale', 'Aerobic base'],
      ['Volume long', 'Long volume'],
    ],
    [
      ['Récupération active', 'Active recovery'],
      ['Mobilité & gainage', 'Mobility & core'],
    ],
  ])
  expect(
    goals.map((_, goal) => workoutFor({ ...profile, goal }).track.id),
  ).toEqual(['midgard', 'valhalla', 'asgard', 'valkyrie'])
  for (const track of tracks) {
    expect(track.sessions).toHaveLength(3)
    for (const pair of [
      track.name,
      track.theme,
      track.description,
      ...track.sessions.flatMap((s) => [s.name, s.cue]),
    ]) {
      expect(pair.join(' ')).not.toMatch(
        /valkyrie|freya|asgard|bifrost|midgard|loki|fenrir|valhalla|\bthor\b|ragnar[oö]k/i,
      )
      expect(pair).toHaveLength(2)
      expect(pair.every((s) => s.trim().length > 0)).toBe(true)
    }
  }
})

it('distingue endurance continue, intervalles courts, force lestée et tests chronométrés', () => {
  for (const [rotation, seconds] of [45, 50, 55].entries()) {
    const steady = generate(profile, options('asgard', rotation))
    expect(
      steady.every(
        (s) => s.kind === 'work' && s.seconds === seconds && !s.reps,
      ),
    ).toBe(true)
    expect(new Set(steady.map((s) => s.ex)).size).toBeGreaterThanOrEqual(3)
    expect(steady.reduce((n, s) => n + s.seconds, 0)).toBeGreaterThanOrEqual(
      18 * 60,
    )
  }
  const bursts = generate(profile, options('loki'))
  expect(bursts.some((s) => s.kind === 'rest')).toBe(true)
  expect(
    bursts
      .filter((s) => s.kind === 'work')
      .every((s) => s.seconds <= 30 && s.ex?.zone === 4),
  ).toBe(true)
  const strength = generate(
    {
      ...profile,
      maxima: [30, 10, 40, 80],
      places: [{ name: 'Gym', items: [0, 2, 8, 9] }],
    },
    { ...options('thor'), intensity: 2 },
  )
  expect(
    strength
      .filter((s) => s.kind === 'work' && s.cycle === 0)
      .map((s) => s.ex!.name[0]),
  ).toEqual(['Goblet squat', 'Tractions lestées', 'Dips lestés'])
  expect(
    strength.every((s) => (s.kind === 'rest' ? s.seconds >= 90 : s.reps <= 6)),
  ).toBe(true)
  for (const rotation of [0, 3, 6, 9]) {
    const test = generate(profile, options('ragnarok', rotation))
    expect(test).toHaveLength(1)
    expect(test[0]).toMatchObject({
      interval: 'test',
      seconds: [30, 45, 60, 20][rotation / 3],
      reps: 0,
    })
  }
})

it('garde un départ chaque minute en endurance musculaire, même en validant un effort en avance', () => {
  const o = options('fenrir')
  const steps = generate(profile, o)
  expect(steps[0].interval).toBe('emom')
  for (let i = 0; i < steps.length - 1; i += 2)
    expect(steps[i].seconds + steps[i + 1].seconds).toBe(60)
  const run: Run = {
    steps,
    options: o,
    date,
    elapsed: 0,
    countdown: 0,
    inStep: 0,
    index: 0,
    skipped: [],
    early: false,
    paused: false,
  }
  expect(tick(run, 60)).toMatchObject({ index: 2, inStep: 0 })
  const early = next(tick(run, 10))
  expect(early.steps[1].seconds).toBe(50)
  expect(tick(early, 50)).toMatchObject({ index: 2, inStep: 0, elapsed: 60 })
})

it('compte les créneaux par programme et conserve les autres après une séance libre ou planifiée', () => {
  const slots = [
    { place: 0, minutes: 10 },
    { place: 0, minutes: 20, trackId: 'valkyrie', id: 'lune' },
    { place: 0, minutes: 30, id: 'soir' },
  ]
  const day = asDay(slots)
  const schedule = {
    ...initial.schedule,
    anchor: date,
    overrides: { [date]: day },
  }
  const p = { ...profile, schedule }
  expect(sessions(planned(schedule, date))).toEqual(slots)
  expect(scheduledIndex(schedule, '2026-12-28')).toBe(3)
  expect(slots.map((x) => workoutFor(p, date, x).index)).toEqual([0, 0, 1])
  expect(workoutFor(p, '2026-12-28').index).toBe(2)
  const entry = { date, free: false, sets: [{ name: ['A', 'A'] }] } as Entry
  expect(pending(day, date, [{ ...entry, free: true }])).toEqual(slots)
  expect(pending(day, date, [entry])).toEqual(slots.slice(1))
  expect(
    pending(asDay(slots.slice(1)), date, [{ ...entry, slot: 'soir' }]),
  ).toEqual([slots[1]])
})
