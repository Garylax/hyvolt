// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { circuitPlan, generateCircuit, type Program } from './circuit'
import { generate, hasWork, optionsFor } from './engine'
import { workoutFor } from './programs'
import {
  key,
  load,
  read,
  recoveryKey,
  resetData,
  validProgram,
} from './storage'

const today = '2026-12-25'
const program: Program = {
  name: 'Circuit maison',
  location: 'Maison',
  minutes: 16,
  zone: -1,
  intensity: 1,
  warm: true,
  stretch: true,
  cycles: 3,
  rest: 20,
  between: 45,
  items: [{ key: 'Squats', amount: 8 }],
}
const entry = {
  name: 'Séance libre',
  date: '2026-12-24',
  time: '09:30',
  elapsed: 90,
  difficulty: 3,
  early: false,
  free: true,
  fatigue: 0,
  adjust: 0,
  pain: [],
  sets: [{ name: ['Squats', 'Squats'] }],
}
const slot = { minutes: 16, place: 0, program }

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 10))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
})

async function boot() {
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
}
function tap(label: string) {
  const button = [...document.querySelectorAll('button')].find(
    (b) =>
      b.textContent?.trim() === label || b.getAttribute('aria-label') === label,
  )
  expect(button, label).toBeTruthy()
  expect(button!.disabled, label).toBe(false)
  act(() => button!.click())
}

it('préserve le profil et le bilan après régénération du circuit planifié avec la poussée exclue', async () => {
  const data = read()
  data.ready = true
  data.history = [entry]
  data.programs = [program]
  const p = data.profile
  p.trackId = 'ragnarok'
  p.places = [{ name: 'Maison', items: [] }]
  p.injuries = { 0: '2026-12-28' }
  p.schedule = { ...p.schedule, anchor: today, overrides: { [today]: slot } }
  expect(workoutFor(p, today).session.moves[0]).toContain('Pompes')
  expect(generate(p, optionsFor(p, today, { minutes: 16, place: 0 }))).toEqual(
    [],
  )
  localStorage.setItem(key, JSON.stringify(data))
  await boot()
  tap('Préparer ma séance')
  expect(document.querySelectorAll('.phases input:checked')).toHaveLength(2)
  tap('Suivant')
  tap('Suivant')
  tap('Supprimer')
  expect(document.querySelectorAll('.builder button:disabled')).toHaveLength(2)
  tap('Générer un circuit')
  expect(document.querySelectorAll('.slot').length).toBeGreaterThan(0)
  expect(document.querySelector('.slot')?.textContent).not.toContain('Pompes')
  tap('Ajouter un exercice')
  const squats = [
    ...document.querySelectorAll<HTMLButtonElement>('.exercise'),
  ].find((b) => b.querySelector('strong')?.textContent === 'Squats')
  act(() => squats!.click())
  tap('Sauvegarder')
  tap('Sauvegarder')
  expect(document.body.textContent).toContain('Programme sauvegardé')
  await boot()
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    program.name,
  )
  expect(load().status).toBe('ok')
  const saved = read()
  expect(saved.ready).toBe(true)
  expect(saved.profile).toEqual(p)
  expect(saved.history).toEqual([entry])
  expect(saved.programs).toHaveLength(1)
  const circuit = saved.programs[0]
  expect(circuit.cycles).toBeGreaterThanOrEqual(1)
  expect(circuit.items.at(-1)?.key).toBe('Squats')
  expect(
    hasWork(circuitPlan(p, optionsFor(p, today, slot), circuit).steps),
  ).toBe(true)
})

it('refuse les circuits invalides et les séances limitées aux phases annexes', () => {
  const p = read().profile
  const o = optionsFor(p, today, slot)
  for (const cycles of [-1, 0, 0.5, 1.5, NaN]) {
    const broken = { ...program, cycles }
    expect(validProgram(broken)).toBe(false)
    expect(circuitPlan(p, o, broken).steps).toEqual([])
  }
  expect(validProgram({ ...program, items: [] })).toBe(false)
  const phases = circuitPlan(p, o, program).steps.filter(
    (s) => s.kind !== 'work',
  )
  expect(phases.map((s) => s.kind)).toEqual(['warm', 'rest', 'rest', 'stretch'])
  expect(hasWork(phases)).toBe(false)
  expect(
    generateCircuit(p, { ...o, avoid: [0, 1, 2, 3, 4, 5] }),
  ).toBeUndefined()
})

it.each([key, 'hyvolt.v3', 'hyvolt.v2'])(
  'ne réécrit jamais %s illisible, même après interaction',
  async (source) => {
    expect(load().status).toBe('new')
    localStorage.setItem(source, '{incomplet')
    const write = vi.spyOn(Storage.prototype, 'setItem')
    await boot()
    expect(document.querySelector('[role=alert]')?.textContent).toContain(
      'Sauvegarde illisible',
    )
    tap('EN')
    expect(document.querySelector('[role=alert]')?.textContent).toContain(
      'Changes will not be saved',
    )
    tap('Start')
    expect(document.querySelector('.welcome')).toBeNull()
    expect(write).not.toHaveBeenCalled()
    expect(localStorage.getItem(source)).toBe('{incomplet')
  },
)

it('protège aussi les données si le navigateur refuse la lecture', async () => {
  const write = vi.spyOn(Storage.prototype, 'setItem')
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw Error('denied')
  })
  await boot()
  tap('Thème')
  expect(write).not.toHaveBeenCalled()
  expect(load().status).toBe('unreadable')
})

it('isole les entrées avant migration et préserve les autres créneaux et la sauvegarde originale', async () => {
  const data = read()
  const bad = { ...program, cycles: 0 }
  const day = {
    ...slot,
    program: bad,
    extra: [
      { ...slot, id: 'soir' },
      { ...slot, id: 'nuit', program: null },
    ],
  }
  const raw = JSON.stringify({
    ...data,
    ready: true,
    profile: {
      ...data.profile,
      schedule: { ...data.profile.schedule, overrides: { [today]: day } },
    },
    past: { [entry.date]: day },
    history: [
      null,
      { ...entry, name: {} },
      entry,
      { ...entry, sets: [null] },
      { ...entry, difficulty: 99 },
    ],
    programs: [
      bad,
      null,
      { ...program, items: null },
      program,
      { ...program, items: [null] },
    ],
  })
  localStorage.setItem(key, raw)
  await boot()
  expect(document.body.textContent).toContain('Sauvegarde récupérée en partie')
  expect(localStorage.getItem(key)).toBe(raw)
  const { data: saved, status } = load()
  expect(status).toBe('recovered')
  expect(saved.ready).toBe(true)
  expect(saved.history).toEqual([entry])
  expect(saved.programs).toEqual([program])
  expect(saved.profile.schedule.overrides?.[today]).toEqual({
    ...slot,
    id: 'soir',
  })
  expect(saved.past[entry.date]).toEqual({ ...slot, id: 'soir' })
  tap('Réglages')
  tap('Clair')
  expect(localStorage.getItem(recoveryKey)).toBe(raw)
  expect(load().status).toBe('ok')
  expect(read().history).toEqual([entry])
  resetData()
  expect(localStorage.getItem(recoveryKey)).toBeNull()
})
