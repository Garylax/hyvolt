import gradle from '../android/app/build.gradle?raw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { checkUpdates, version } from './releases'
import { read, key, load } from './storage'
import { initial } from './engine'
import { circuitPlan, empty } from './circuit'
import { reminderDates } from './native'

beforeEach(() => {
  vi.stubGlobal('navigator', { onLine: true })
})
afterEach(() => vi.unstubAllGlobals())

const o = {
  minutes: 10,
  day: 1,
  zone: -1,
  intensity: 1,
  avoid: [],
  place: 0,
  free: true,
}
const c = {
  ...empty,
  items: [
    { key: 'Squats', amount: 8 },
    { key: 'Planche', amount: 30 },
  ],
}

it('construit exactement le circuit demandé avec deux repos distincts et un plafond strict', () => {
  const plan = circuitPlan(initial, o, c)
  expect(plan.seconds).toBe(120 + 3 * (24 + 20 + 30) + 2 * 45)
  expect(plan.steps.reduce((sum, x) => sum + x.seconds, 0)).toBe(plan.seconds)
  expect(
    plan.steps.filter((x) => x.kind === 'rest').map((x) => x.seconds),
  ).toEqual([20, 45, 20, 45, 20])
  expect(
    plan.steps.filter((x) => x.kind === 'work').map((x) => x.cycle),
  ).toEqual([0, 0, 1, 1, 2, 2])
  expect(circuitPlan(initial, { ...o, minutes: 7 }, c).steps).toEqual([])
  expect(
    circuitPlan(initial, o, { ...c, rest: 0, between: 0 }).steps.some(
      (x) => x.kind === 'rest',
    ),
  ).toBe(false)
})
it('revérifie le matériel et les exclusions au chargement d’un circuit', () => {
  expect(circuitPlan(initial, { ...o, zone: 2 }, c).steps).toEqual([])
  expect(circuitPlan(initial, { ...o, avoid: [3] }, c).steps).toEqual([])
  expect(circuitPlan({ ...initial, avoid: [2] }, o, c).steps).toEqual([])
  const lift = { ...c, items: [{ key: 'Goblet squat', amount: 8 }] }
  expect(circuitPlan(initial, o, lift).steps).toEqual([])
  expect(
    circuitPlan({ ...initial, places: [{ name: 'Gym', items: [0] }] }, o, lift)
      .steps.length,
  ).toBeGreaterThan(0)
})
it('migre les données 0.2, les trois anciens ressentis et les rappels sans inventer une heure', () => {
  const old = {
    ...read(),
    version: 2,
    ready: true,
    profile: {
      ...initial,
      sex: 2,
      places: [{ name: 'Maison', items: [] }],
      schedule: {
        ...initial.schedule,
        mode: 'regular',
        overrides: { '2026-12-25': { minutes: 40, place: 0 } },
      },
    },
    reminder: { enabled: true, time: '08:10', days: [], delay: 30, count: 3 },
    history: [0, 1, 2].map((difficulty) => ({
      date: '2026-12-25',
      sets: [],
      difficulty,
      pain: [],
      free: true,
      elapsed: 30,
    })),
  }
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (k === key ? null : JSON.stringify(old)),
  })
  const data = read()
  expect(data.ready).toBe(true)
  expect(data.profile.sex).toBe(1)
  expect(data.profile.schedule).not.toHaveProperty('overrides')
  expect(data.reminder.delays).toEqual([30, 20, 10])
  expect(data.history.map((e) => e.difficulty)).toEqual([2, 3, 4])
  expect(data.history[0]).toMatchObject({ name: 'Séance libre', time: '—' })
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(data) })
  expect(read()).toEqual(data)
})
it('distingue une sauvegarde illisible ou invalide d’une première installation', () => {
  const fresh = read()
  for (const item of [
    '{bad',
    'null',
    '{"version":2}',
    JSON.stringify({
      ...fresh,
      ready: true,
      profile: { ...initial, places: [] },
    }),
  ]) {
    vi.stubGlobal('localStorage', { getItem: () => item })
    expect(load()).toEqual({ status: 'unreadable', data: fresh })
  }
})
it('ordonne les délais libres, y compris la veille, sans doubler le même rappel', () => {
  const now = new Date(2026, 11, 24, 18)
  const dates = reminderDates(
    { enabled: true, time: '00:10', delays: [3, 83, 3, 12] },
    initial.schedule,
    now,
  )
  expect(dates.slice(0, 3)).toEqual([
    new Date(2026, 11, 24, 22, 47),
    new Date(2026, 11, 24, 23, 58),
    new Date(2026, 11, 25, 0, 7),
  ])
})
function response(value: unknown) {
  return { ok: true, json: async () => value }
}
it('aligne la version de l’APK Android sur celle du manifeste de mise à jour', () => {
  expect(gradle.match(/^\s*versionName\s+"([^"]+)"/m)?.[1]).toBe(version)
})

it('compare les versions numériques et privilégie un APK du dépôt', async () => {
  const url =
    'https://github.com/Garylax/hyvolt/releases/download/v0.9.3-alpha.10/hyvolt.apk'
  const fetch = vi.fn().mockResolvedValue(
    response([
      { tag_name: 'v0.9.3-alpha.6' },
      {
        tag_name: 'v0.9.3-alpha.10',
        assets: [{ browser_download_url: url }],
      },
      { tag_name: '1.0.0', draft: true },
    ]),
  )
  vi.stubGlobal('fetch', fetch)
  await expect(checkUpdates()).resolves.toEqual({
    version: 'v0.9.3-alpha.10',
    url,
  })
  expect(fetch.mock.calls[0][0]).toBe(
    'https://api.github.com/repos/Garylax/hyvolt/releases',
  )
})
it('lit la version du package sous le tag daté du workflow et reconnaît une version déjà installée', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(response([{ tag_name: 'alpha-20261225-1800' }]))
    .mockResolvedValueOnce(response({ version }))
  vi.stubGlobal('fetch', fetch)
  await expect(checkUpdates()).resolves.toBeNull()
  expect(fetch.mock.calls[1][0]).toContain(
    'contents/package.json?ref=alpha-20261225-1800',
  )
})
it('distingue absence de mise à jour et indisponibilité de GitHub', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(response([]))
      .mockResolvedValueOnce({ ok: false })
      .mockRejectedValueOnce(new Error('offline')),
  )
  await expect(checkUpdates()).resolves.toBeNull()
  await expect(checkUpdates()).rejects.toThrow()
  await expect(checkUpdates()).rejects.toThrow()
})
