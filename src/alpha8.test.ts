import { afterEach, expect, it, vi } from 'vitest'
import { generate, optionsFor } from './engine'
import { dateKey, offset, sessions } from './schedule'
import { workoutFor, tracks, savedName, slotName } from './programs'
import { key, read } from './storage'
import { catalog, gearIds } from './catalog'
import { circuitPlan, empty } from './circuit'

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
    [
      'moon',
      'Lune · Pas de brume',
      'valkyrie',
      'Valkyrie · Mobilité debout',
      0,
    ],
    ['uranus', 'Uranus · Diagonals', 'freya', 'Freya · Hanches et gainage', 1],
    [
      'neptune',
      'Neptune · Courant calme',
      'asgard',
      'Asgard · Cardio sans saut',
      0,
    ],
    [
      'mars',
      'Mars · Traversée',
      'bifrost',
      'Bifrost · Circuit corps entier',
      2,
    ],
    [
      'earth',
      'Earth · Northern arc',
      'midgard',
      'Midgard · Corps entier et cardio',
      0,
    ],
    [
      'mercury',
      'Mercure · Appuis rapides',
      'loki',
      'Loki · Genoux et sauts',
      1,
    ],
    [
      'venus',
      'Venus · Furnace',
      'fenrir',
      'Fenrir · Gainage et renforcement',
      2,
    ],
    [
      'saturn',
      'Saturne · Socle ardent',
      'valhalla',
      'Valhalla · Bas du corps',
      1,
    ],
    [
      'jupiter',
      'Jupiter · Attraction',
      'thor',
      'Thor · Dos, bras et hanches',
      1,
    ],
    ['sun', 'Sun · Zenith', 'ragnarok', 'Ragnarök · Test de squats', 1],
  ] as const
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
    ...history.map(([, , trackId, name, sessionIndex]) => ({
      ...entry,
      trackId,
      sessionIndex,
      name,
      ...(trackId === 'ragnarok' && { record }),
    })),
    { ...entry, name: custom.name },
  ])
  expect(migrated.run).toEqual({
    ...old.run,
    options: {
      ...options,
      trackId: 'fenrir',
      name: 'Fenrir · Haut du corps',
      sessionIndex: 0,
    },
  })
  stored = JSON.stringify(migrated)
  expect(stored).not.toContain('"planet":')
  expect(read()).toEqual(migrated)
})

it('conserve les douze positions, de Découverte à Récupération, et affiche les contenus en FR et EN', () => {
  const { profile } = read()
  const phases = [
    ['Découverte', 'Discovery'],
    ['Volume', 'Volume'],
    ['Densité', 'Density'],
    ['Récupération', 'Recovery'],
  ]
  const poetic =
    /Pas de brume|Misty steps|Ancre légère|Light anchor|Lisière bleue|Blue horizon|Arc boréal|Northern arc|Courant calme|Calm current|Traversée|Crossing|Éruption|Eruption/i
  for (const track of tracks) {
    for (const description of track.description) {
      expect(description).toMatch(/^[^.!?]{1,80}\.$/)
    }
    for (let rotation = 0; rotation < 12; rotation++) {
      const slot = {
        trackId: track.id,
        rotation,
        minutes: track.minutes,
        place: 0,
      }
      const { session, phase } = workoutFor(profile, undefined, slot)
      expect(phase.name).toEqual(phases[Math.floor(rotation / 3)])
      expect(session).toBe(track.sessions[rotation % 3])
      for (const l of [0, 1]) {
        const label = slotName(profile, dateKey(), slot, l)
        expect(label).toBe(track.name[l] + ' · ' + session.name[l])
        expect(label).not.toMatch(poetic)
        expect(savedName({ ...slot, sessionIndex: rotation % 3 }, l)).toBe(
          label,
        )
      }
    }
  }
})

it('supprime marche, vélo et course du catalogue et de toutes les variantes des dix programmes', () => {
  const removed =
    /marche (active|rapide)|fast march|brisk walk|vélo stationnaire|stationary bike|course à pied|running/i
  expect(gearIds).toEqual([0, 1, 2, 3, 4, 5, 7, 8, 9])
  for (const ex of catalog) {
    expect(ex.name.join(' ')).not.toMatch(removed)
    expect(ex.gear.every((id) => gearIds.includes(id))).toBe(true)
  }
  for (const track of tracks) {
    expect(JSON.stringify(track)).not.toMatch(removed)
    expect(JSON.stringify(track)).not.toMatch(
      /marche|vélo|course|walk|bike|cycling/i,
    )
  }
  expect(
    tracks
      .filter((x) =>
        ['valkyrie', 'asgard', 'bifrost', 'midgard'].includes(x.id),
      )
      .map((x) => [x.id, x.minutes]),
  ).toEqual([
    ['midgard', 20],
    ['asgard', 35],
    ['bifrost', 50],
    ['valkyrie', 10],
  ])
})

it('relit les anciens circuits, créneaux et chronos sans perdre les séries effectuées ni décaler le matériel', () => {
  const data = read()
  const today = dateKey()
  const yesterday = dateKey(offset(today, -1))
  const oldNames = [
    ['Marche active', 'Fast march'],
    ['Vélo stationnaire', 'Stationary bike'],
    ['Course à pied', 'Running'],
  ]
  const program = {
    ...empty,
    name: 'Mon cardio',
    zone: 4,
    minutes: 20,
    intensity: 0,
    warm: false,
    stretch: false,
    location: 'Maison',
    items: [
      ...oldNames.map(([key]) => ({ key, amount: 30 })),
      { key: 'Jumping jacks', amount: 20 },
    ],
  }
  const slot = { program, minutes: 20, place: 0 }
  const sets = oldNames.map((name) => ({ name }))
  const previous = {
    ...data,
    ready: true,
    l: 1,
    profile: {
      ...data.profile,
      places: [{ name: 'Maison', items: [6, 7, 8, 9] }],
      custom: [{ ...catalog[0], id: 'custom-1', gear: [6, 7] }],
      schedule: {
        ...data.profile.schedule,
        days: [slot, ...data.profile.schedule.days.slice(1)],
        overrides: {
          [today]: { minutes: 15, place: 0, extra: [{ ...slot, id: 'soir' }] },
        },
      },
    },
    programs: [program],
    past: { [yesterday]: slot },
    history: [
      {
        name: 'Bifrost · Traversée',
        trackId: 'bifrost',
        date: yesterday,
        time: '08:00',
        free: false,
        early: false,
        difficulty: 3,
        fatigue: 0,
        adjust: 0,
        pain: [],
        elapsed: 90,
        sets,
      },
    ],
    run: {
      date: today,
      options: { ...optionsFor(data.profile, today, slot), name: program.name },
      paused: true,
      elapsed: 34,
      inStep: 4,
      index: 1,
      countdown: 0,
      skipped: [],
      early: false,
      steps: oldNames.map((name, i) => ({
        kind: 'work',
        seconds: 30,
        reps: 0,
        ex: {
          name,
          zone: 4,
          gear: i === 1 ? [6] : [],
          timed: true,
          tip: ['', ''],
          advanced: false,
        },
      })),
    },
  }
  let stored = JSON.stringify(previous)
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (k === key ? stored : null),
  })
  const d = read()
  expect(d.ready).toBe(true)
  expect(d.profile.places[0].items).toEqual([7, 8, 9])
  expect(d.profile.custom[0].gear).toEqual([7])
  expect(d.history[0]).toEqual({
    ...previous.history[0],
    name: 'Bifrost · Full-body circuit',
    sessionIndex: 2,
  })
  expect(savedName(d.history[0], 0)).toBe('Bifrost · Circuit corps entier')
  expect(d.run).toMatchObject({
    paused: true,
    index: 1,
    inStep: 4,
    elapsed: 34,
  })
  expect(d.run!.steps.map((step) => step.ex?.name[0])).toEqual([
    'Marche active',
    'Pas latéraux',
    'Pas latéraux',
  ])
  const migrated = {
    ...program,
    items: program.items.map((item, i) =>
      i < 3 ? { ...item, key: 'Pas latéraux' } : item,
    ),
  }
  for (const copy of [
    d.programs[0],
    d.profile.schedule.days[0].program,
    d.profile.schedule.overrides![today].extra![0].program,
    d.past[yesterday].program,
    d.run!.options.program,
  ])
    expect(copy).toEqual(migrated)
  const plan = circuitPlan(
    { ...d.profile, warm: false, stretch: false },
    d.run!.options,
    d.programs[0],
  )
  expect(plan.steps.filter((x) => x.kind === 'work')).toHaveLength(12)
  stored = JSON.stringify(d)
  expect(read()).toEqual(d)
})

it('distingue les anciens titres automatiques des noms identiques choisis pour des circuits personnels', () => {
  const data = read()
  const entry = {
    date: dateKey(),
    time: '08:45',
    elapsed: 90,
    free: false,
    early: false,
    difficulty: 3,
    fatigue: 0,
    adjust: 0,
    pain: [],
    sets: [{ name: ['Squats', 'Squats'] }],
    name: 'Pas de brume',
  }
  const history = [
    entry,
    { ...entry, free: true },
    { ...entry, slot: 'base' },
    {
      ...entry,
      free: true,
      trackId: 'valkyrie',
      name: 'Valkyrie · Blue horizon',
    },
  ]
  vi.stubGlobal('localStorage', {
    getItem: () => JSON.stringify({ ...data, history }),
  })
  const migrated = read().history
  expect(migrated.map((e) => e.name)).toEqual([
    'Mobilité debout',
    entry.name,
    entry.name,
    'Valkyrie · Jambes et dos',
  ])
  expect(savedName(migrated[3], 1)).toBe('Valkyrie · Legs and back')
})
