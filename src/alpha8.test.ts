import { afterEach, expect, it, vi } from 'vitest'
import { generate, optionsFor } from './engine'
import { dateKey, offset, sessions } from './schedule'
import { workoutFor } from './programs'
import { key, read } from './storage'
import { empty } from './circuit'

afterEach(() => vi.unstubAllGlobals())

it('migre une sauvegarde v4 avec les dix programmes, les créneaux, les records et la séance en pause', () => {
  const data = read()
  const today = dateKey()
  const yesterday = dateKey(offset(today, -1))
  const slot = { minutes: 20, place: 0 }
  const custom = {
    ...empty,
    ...slot,
    zone: -1,
    intensity: 1,
    warm: true,
    stretch: false,
    location: 'Maison',
    name: 'Soleil · Éruption',
    items: [{ key: 'Squats', amount: 8 }],
  }
  const entry = {
    date: yesterday,
    time: '09:35',
    elapsed: 30,
    early: false,
    free: true,
    difficulty: 3,
    fatigue: 0,
    adjust: 0,
    pain: [],
    sets: [{ name: ['Squats', 'Squats'] }],
  }
  const record = { key: 'Squats', seconds: 30, reps: 15 }
  const history = [
    ['moon', 'Lune · Pas de brume', 'valkyrie', 'Valkyrie · Pas de brume'],
    ['uranus', 'Uranus · Diagonals', 'freya', 'Freya · Diagonals'],
    ['neptune', 'Neptune · Courant calme', 'asgard', 'Asgard · Courant calme'],
    ['mars', 'Mars · Traversée', 'bifrost', 'Bifrost · Traversée'],
    ['earth', 'Earth · Northern arc', 'midgard', 'Midgard · Northern arc'],
    ['mercury', 'Mercure · Appuis rapides', 'loki', 'Loki · Appuis rapides'],
    ['venus', 'Venus · Furnace', 'fenrir', 'Fenrir · Furnace'],
    ['saturn', 'Saturne · Socle ardent', 'valhalla', 'Valhalla · Socle ardent'],
    ['jupiter', 'Jupiter · Attraction', 'thor', 'Thor · Attraction'],
    ['sun', 'Sun · Zenith', 'ragnarok', 'Ragnarök · Zenith'],
  ]
  const schedule = data.profile.schedule
  const options = optionsFor(data.profile, today, slot, true)
  const steps = generate(data.profile, { ...options, trackId: 'fenrir' })
  const old = {
    ...data,
    ready: true,
    profile: {
      ...data.profile,
      planet: 'jupiter',
      progress: 2,
      schedule: {
        ...schedule,
        anchor: today,
        days: [
          {
            ...slot,
            planet: 'neptune',
            extra: [{ ...slot, id: 'soir', planet: 'moon' }],
          },
          ...schedule.days.slice(1),
        ],
        overrides: {
          [today]: {
            ...slot,
            planet: 'jupiter',
            extra: [
              { ...slot, id: 'bis', planet: 'jupiter' },
              { ...slot, id: 'libre', program: custom },
            ],
          },
        },
      },
    },
    programs: [custom],
    past: {
      [yesterday]: {
        ...slot,
        planet: 'sun',
        extra: [{ ...slot, id: 'mars', planet: 'mars' }],
      },
    },
    history: [
      ...history.map(([planet, name]) => ({
        ...entry,
        planet,
        name,
        ...(planet === 'sun' && { record }),
      })),
      { ...entry, name: custom.name },
    ],
    run: {
      options: { ...options, planet: 'venus', name: 'Vénus · Pression haute' },
      steps,
      date: today,
      paused: true,
      countdown: 0,
      elapsed: 9,
      index: 0,
      inStep: 9,
      skipped: [],
      early: false,
    },
  }
  let stored = JSON.stringify(old)
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (k === key ? stored : null),
  })
  const migrated = read()
  expect(migrated.ready).toBe(true)
  expect(migrated.profile).toMatchObject({
    trackId: 'thor',
    progress: 2,
    goal: 0,
  })
  expect(migrated.profile.schedule.days[0]).toEqual({
    ...slot,
    trackId: 'asgard',
    extra: [{ ...slot, id: 'soir', trackId: 'valkyrie' }],
  })
  const slots = sessions(migrated.profile.schedule.overrides![today])
  expect(slots).toEqual([
    { ...slot, trackId: 'thor' },
    { ...slot, id: 'bis', trackId: 'thor' },
    { ...slot, id: 'libre', program: custom },
  ])
  expect(workoutFor(migrated.profile, today, slots[1]).index).toBe(1)
  expect(migrated.past[yesterday]).toEqual({
    ...slot,
    trackId: 'ragnarok',
    extra: [{ ...slot, id: 'mars', trackId: 'bifrost' }],
  })
  expect(migrated.programs).toEqual([custom])
  expect(migrated.history).toEqual([
    ...history.map(([, , trackId, name]) => ({
      ...entry,
      trackId,
      name,
      ...(trackId === 'ragnarok' && { record }),
    })),
    { ...entry, name: custom.name },
  ])
  expect(migrated.run).toEqual({
    ...old.run,
    options: { ...options, trackId: 'fenrir', name: 'Fenrir · Pression haute' },
  })
  stored = JSON.stringify(migrated)
  expect(stored).not.toContain('"planet":')
  expect(read()).toEqual(migrated)
})
