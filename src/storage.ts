import { initial, done, hasWork, type Profile, type Run } from './engine'
import { savedName, savedTrack, trackById } from './programs'
import type { Result } from './Player'
import { validCircuit, type Program } from './circuit'
import type { Reminder } from './native'
import {
  asDay,
  dateKey,
  nextMonth,
  offset,
  sessions,
  slotId,
  type Slot,
  type Day,
} from './schedule'
import { catalog, gearIds, zones, type Exercise, type Pair } from './catalog'

export type Entry = Result & {
  slot?: string
  trackId?: string
  sessionIndex?: number
  date: string
  time: string
  name: string
  elapsed: number
  free: boolean
  early: boolean
  incomplete?: boolean
  sets: { name: string[] }[]
}
export function pending(day: Day, date: string, history: Entry[]) {
  const complete = new Set(
    history
      .filter((e) => e.date === date && !e.free && e.sets.length)
      .map((e) => e.slot ?? 'base'),
  )
  return sessions(day).filter((s) => !complete.has(slotId(s)))
}

export type Data = {
  version: 4
  calibrationDue: string
  profile: Profile
  ready: boolean
  l: number
  sounds?: boolean
  theme: number
  past: Record<string, Day>
  since: string
  run?: Run
  history: Entry[]
  reminder: Reminder
  programs: Program[]
}
export const key = 'hyvolt.v4'
export const recoveryKey = key + '.recovery'
// Keep the thumbnail out of the workout state saved on every timer tick.
export const photoKey = 'hyvolt.photo'
export function readPhoto() {
  try {
    const photo = localStorage.getItem(photoKey)
    return photo?.startsWith('data:image/jpeg;base64,') ? photo : ''
  } catch {
    return ''
  }
}
export function resetData() {
  for (const k of [
    'hyvolt.v1',
    'hyvolt.v2',
    'hyvolt.v3',
    photoKey,
    recoveryKey,
    key,
  ])
    localStorage.removeItem(k)
  return fresh()
}

function fresh(): Data {
  return {
    version: 4,
    calibrationDue: nextMonth(dateKey()),
    profile: {
      ...initial,
      schedule: { ...initial.schedule, anchor: dateKey() },
    },
    ready: false,
    l: 0,
    theme: 1,
    past: {},
    since: dateKey(),
    history: [],
    programs: [],
    reminder: { enabled: false, time: '08:00', delays: [15] },
  }
}
function number(n: number, min: number, max: number) {
  return Number.isInteger(n) && n >= min && n <= max
}
function validDate(s: string) {
  return (
    typeof s === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    dateKey(offset(s)) === s &&
    s >= '2000-01-01'
  )
}
const pair = (x: string[]) =>
  Array.isArray(x) && x.length === 2 && x.every((v) => typeof v === 'string')
const ids = (xs: number[], length: number) =>
  Array.isArray(xs) && xs.every((n) => number(n, 0, length - 1))
const validGear = (xs: number[]) =>
  Array.isArray(xs) && xs.every((id) => gearIds.includes(id))
const exercise = (e: Exercise) =>
  pair(e.name) &&
  pair(e.tip) &&
  (!e.description || pair(e.description)) &&
  typeof e.timed === 'boolean' &&
  validGear(e.gear) &&
  number(e.zone, 0, zones.length - 1) &&
  (e.seconds === undefined || number(e.seconds, 1, 600))
const time = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)

export const validProgram = (x: Program) =>
  typeof x?.name === 'string' &&
  x.name.trim().length > 0 &&
  typeof x.location === 'string' &&
  typeof x.warm === 'boolean' &&
  typeof x.stretch === 'boolean' &&
  number(x.zone, -1, 5) &&
  number(x.minutes, 1, 180) &&
  number(x.intensity, 0, 2) &&
  validCircuit(x)

function validEntry(e: Entry) {
  return (
    validDate(e?.date) &&
    (e.record === undefined ||
      (number(e.record?.reps, 1, 999) &&
        number(e.record.seconds, 1, 60) &&
        typeof e.record.key === 'string')) &&
    number(e.elapsed, 0, 10800) &&
    typeof e.name === 'string' &&
    typeof e.time === 'string' &&
    (e.sessionIndex === undefined || number(e.sessionIndex, 0, 2)) &&
    (e.slot === undefined || typeof e.slot === 'string') &&
    (e.trackId === undefined || typeof e.trackId === 'string') &&
    (e.adjust === undefined || Number.isInteger(e.adjust)) &&
    number(e.difficulty, 1, 5) &&
    ids(e.pain, zones.length) &&
    Array.isArray(e.sets) &&
    e.sets.every((x) => pair(x?.name))
  )
}
const validTrack = (id?: string) => id === undefined || trackById.has(id)
// A bad copy of a personal circuit must not discard other slots on the same day.
function recoverDay(day: Day, maxPlace: number, invalid: () => void) {
  const { extra = [], ...first } = day ?? {}
  const seen = new Set<string>()
  if (!Array.isArray(extra)) invalid()
  const slots = [first, ...(Array.isArray(extra) ? extra : [])].filter(
    (s, i) => {
      if (s) migrateTrack(s)
      if (
        !number(s?.place, 0, maxPlace) ||
        !number(s.minutes, i ? 1 : 0, 180) ||
        !validTrack(s.trackId) ||
        (s.id !== undefined && (typeof s.id !== 'string' || !s.id)) ||
        seen.has(slotId(s)) ||
        (s.program !== undefined &&
          (s.trackId !== undefined || !validProgram(s.program)))
      ) {
        invalid()
        return false
      }
      if (s.program) migrateProgram(s.program)
      if (!s.minutes && Array.isArray(extra) && extra.length) {
        invalid()
        return false
      }
      seen.add(slotId(s))
      return true
    },
  )
  return asDay(slots)
}

function validProfile(p: Profile) {
  const s = p.schedule
  const place = (v: number) => number(v, 0, p.places.length - 1)
  return (
    p.injuries &&
    typeof p.injuries === 'object' &&
    !Array.isArray(p.injuries) &&
    Object.entries(p.injuries).every(
      ([zone, end]) => number(+zone, 0, zones.length - 1) && validDate(end),
    ) &&
    number(p.goal, 0, 3) &&
    validTrack(p.trackId) &&
    number(p.progress, -3, 3) &&
    number(p.frequency, 0, 7) &&
    number(p.usual, 1, 180) &&
    p.places.length > 0 &&
    p.places.every((x) => typeof x.name === 'string' && validGear(x.items)) &&
    number(p.sex, -1, 1) &&
    typeof p.warm === 'boolean' &&
    typeof p.stretch === 'boolean' &&
    ids(p.avoid, zones.length) &&
    Array.isArray(p.personal) &&
    p.personal.length === 3 &&
    p.personal.every(
      (v, i) => v === '' || number(+v, [1, 50, 10][i], [120, 250, 350][i]),
    ) &&
    Array.isArray(p.maxima) &&
    p.maxima.length === 4 &&
    p.maxima.every((m, i) => m === null || number(m, 0, i === 3 ? 600 : 200)) &&
    ['custom', 'fixed', 'regular'].includes(s.mode) &&
    validDate(s.anchor) &&
    place(s.place) &&
    number(s.duration, 1, 180) &&
    number(s.interval, 1, 90) &&
    s.days.length === 7
  )
}

function validReminder(r: Reminder) {
  return (
    typeof r?.enabled === 'boolean' &&
    typeof r.time === 'string' &&
    time(r.time) &&
    Array.isArray(r.delays) &&
    r.delays.length > 0 &&
    r.delays.every((n) => number(n, 0, 1440))
  )
}
type Legacy = Omit<Data, 'version' | 'programs' | 'reminder'> & {
  version: 2
  reminder: { time: string; enabled: boolean; delay: number; count: number }
}
function migrate(d: Legacy): Data {
  const { profile: p, reminder: r } = d
  const { mode, days, interval, anchor, duration } = p.schedule
  const name = (free: boolean) =>
    free ? (d.l ? 'Free workout' : 'Séance libre') : 'HYVOLT'
  if (d.run?.options && typeof d.run.options === 'object')
    d.run.options.name = name(d.run.options.free)
  return {
    ...d,
    version: 4,
    calibrationDue: nextMonth(dateKey()),
    programs: [],
    profile: {
      ...p,
      injuries: {},
      sex: p.sex === 2 ? 1 : p.sex === 0 ? 0 : -1,
      custom: p.custom.map((e, i) => ({ ...e, id: 'legacy-' + i })),
      personal: p.personal.map((v, i) =>
        number(Math.round(+v), [1, 50, 10][i], [120, 250, 350][i])
          ? String(Math.round(+v))
          : '',
      ),
      schedule: { mode, days, interval, anchor, duration, place: 0 },
    },
    history: d.history.map((e) => ({
      ...e,
      time: '—',
      name: name(e?.free),
      difficulty: e?.difficulty + 2,
    })),
    reminder: {
      enabled: r.enabled,
      time: r.time,
      delays: Array.from(
        { length: number(r.count, 1, 3) ? r.count : 1 },
        (_, i) => Math.round((r.delay * (r.count - i)) / r.count),
      ),
    },
  }
}
// Alpha 0.7 stored the built-in ID as "planet" in v4.
const planets = new Map([
  ['moon', 'valkyrie'],
  ['uranus', 'freya'],
  ['neptune', 'asgard'],
  ['mars', 'bifrost'],
  ['earth', 'midgard'],
  ['mercury', 'loki'],
  ['venus', 'fenrir'],
  ['saturn', 'valhalla'],
  ['jupiter', 'thor'],
  ['sun', 'ragnarok'],
])

function migrateTrack(ref: { planet?: string; trackId?: string }) {
  if (!ref.planet) return
  const id = planets.get(ref.planet)
  if (!id) return
  ref.trackId = id
  delete ref.planet
}

// Before 0.8, the session position was stored only in the localized title.
const oldSessions: Record<string, Pair[]> = {
  valkyrie: [
    ['Pas de brume', 'Misty steps'],
    ['Ancre légère', 'Light anchor'],
    ['Lisière bleue', 'Blue horizon'],
  ],
  asgard: [
    ['Courant calme', 'Calm current'],
    ['Rive à rive', 'Shore to shore'],
    ['Grand large', 'Open sea'],
  ],
  loki: [
    ['Départ éclair', 'Flash start'],
    ['Appuis rapides', 'Fast feet'],
    ['Rafale jumelle', 'Twin burst'],
  ],
  freya: [
    ['Axe incliné', 'Tilted axis'],
    ['Diagonales', 'Diagonals'],
    ['Point fixe', 'Fixed point'],
  ],
  midgard: [
    ['Arc boréal', 'Northern arc'],
    ['Écho des crêtes', 'Ridge echo'],
    ['Méridien rouge', 'Red meridian'],
  ],
  bifrost: [
    ['Plaine rouge', 'Red plain'],
    ['Montée continue', 'Steady climb'],
    ['Traversée', 'Crossing'],
  ],
  fenrir: [
    ['Pression haute', 'High pressure'],
    ['Sol brûlant', 'Hot ground'],
    ['Fournaise', 'Furnace'],
  ],
  valhalla: [
    ['Voûte de fer', 'Iron arch'],
    ['Socle ardent', 'Burning base'],
    ['Enclume double', 'Double anvil'],
  ],
  thor: [
    ['Champ de force', 'Force field'],
    ['Attraction', 'Attraction'],
    ['Masse orbitale', 'Orbital mass'],
  ],
  ragnarok: [
    ['Éruption', 'Eruption'],
    ['Zénith', 'Zenith'],
    ['Couronne', 'Corona'],
  ],
}

function migrateName(ref: Entry | Run['options'], l: number) {
  migrateTrack(ref)
  if (!ref.name) return
  const track = savedTrack(ref)
  if (track) {
    ref.trackId = track.id
    // A built-in title may have been saved in either language, under an
    // earlier program name. Its session is independent of today's schedule.
    if (ref.sessionIndex == null) {
      const label = ref.name.split(' · ').at(-1)!
      const index = track.sessions.findIndex(
        (session, i) =>
          session.name.includes(label) ||
          oldSessions[track.id][i].includes(label),
      )
      if (index >= 0) ref.sessionIndex = index
    }
    ref.name = savedName(ref, l)
    return
  }
  // Scheduled workouts in 0.6 had just a title. A saved custom workout
  // can have the same name but will be free or carry a slot/program.
  if (ref.free || 'slot' in ref || 'program' in ref) return
  const label = ref.name
  if (label === 'Marée haute' || label === 'Sillage long') {
    ref.name = l ? 'Cardio and core' : 'Cardio et gainage'
    return
  }
  for (const [id, pairs] of Object.entries(oldSessions)) {
    const index = pairs.findIndex((pair) => pair.includes(label))
    if (index < 0) continue
    ref.name = trackById.get(id)!.sessions[index].name[l]
    return
  }
}

const retired = new Set([
  'Marche active',
  'Marche rapide',
  'Vélo stationnaire',
  'Course à pied',
  'Fast march',
  'Stationary bike',
  'Running',
])
const sideSteps = catalog.find((ex) => ex.name[0] === 'Pas latéraux')!
function migrateProgram(program: Program) {
  // All retired moves used timed cardio slots. Keep the duration and zone.
  for (const item of program.items)
    if (retired.has(item.key)) item.key = sideSteps.name[0]
}

function recoverWorkouts(d: Data, invalid: () => void) {
  // Filter before migrating. Even a null entry or a malformed items array
  // must never reach a migration that assumes a well-formed workout.
  function keep<T>(list: T[], valid: (item: T) => boolean): T[] {
    if (!Array.isArray(list)) {
      invalid()
      return []
    }
    const kept = list.filter(valid)
    if (kept.length !== list.length) invalid()
    return kept
  }
  d.programs = keep(d.programs, validProgram)
  d.programs.forEach(migrateProgram)
  d.history = keep(d.history, validEntry)
  d.history.forEach((entry) => migrateName(entry, d.l))

  d.past = recoverDates(d.past, Number.MAX_SAFE_INTEGER)
  const p = d.profile
  if (
    !p?.schedule ||
    !Array.isArray(p.places) ||
    !Array.isArray(p.schedule.days)
  )
    return false
  migrateTrack(p)
  for (const place of p.places) {
    if (!Array.isArray(place?.items)) return false
    place.items = place.items.filter((id) => id !== 6)
  }
  p.custom = keep(p.custom, (ex) => {
    if (!Array.isArray(ex?.gear)) return false
    ex.gear = ex.gear.filter((id) => id !== 6)
    return exercise(ex)
  })
  const maxPlace = p.places.length - 1
  function recoverDates(days: Record<string, Day>, max: number) {
    const result: Record<string, Day> = {}
    if (!days || typeof days !== 'object' || Array.isArray(days)) invalid()
    else
      for (const [date, day] of Object.entries(days)) {
        if (validDate(date)) result[date] = recoverDay(day, max, invalid)
        else invalid()
      }
    return result
  }
  const s = p.schedule
  s.days = s.days.map((day) => recoverDay(day, maxPlace, invalid))
  if (s.overrides !== undefined)
    s.overrides = recoverDates(s.overrides, maxPlace)
  return validProfile(p)
}

function migrateRun(run: Run, l: number) {
  migrateName(run.options, l)
  if (run.options.program) migrateProgram(run.options.program)
  for (const [i, step] of run.steps.entries()) {
    if (!step.ex) continue
    step.ex.gear = step.ex.gear.filter((id) => id !== 6)
    // Keep completed sets as performed and preserve all timer/skip indices.
    if (
      i >= (run.completed ?? run.index) &&
      !step.ex.id &&
      retired.has(step.ex.name[0])
    )
      step.ex = sideSteps
  }
}

export type Loaded = {
  data: Data
  status: 'new' | 'ok' | 'recovered' | 'unreadable'
  original?: string
}

export function load(): Loaded {
  try {
    const raw =
      localStorage.getItem(key) ??
      localStorage.getItem('hyvolt.v3') ??
      localStorage.getItem('hyvolt.v2') ??
      localStorage.getItem('hyvolt.v1')
    if (raw === null) return { data: fresh(), status: 'new' }
    const value = JSON.parse(raw)
    const d: Data =
      value?.version === 2
        ? migrate(value)
        : value?.version === 3
          ? {
              ...value,
              version: 4,
              calibrationDue: nextMonth(dateKey()),
              profile: { ...value.profile, injuries: {} },
            }
          : value
    if (d?.version !== 4) throw Error('Unsupported save')
    const defaults = fresh()
    let recovered = false
    function invalid() {
      recovered = true
    }
    if (!number(d.l, 0, 1)) {
      invalid()
      d.l = defaults.l
    }
    if (!recoverWorkouts(d, invalid) || typeof d.ready !== 'boolean') {
      // Keep independent collections accessible in memory even if the profile
      // cannot safely be used. Never persist a replacement profile.
      return {
        status: 'unreadable',
        data: {
          ...defaults,
          l: d.l,
          history: d.history,
          programs: d.programs,
          past: d.past,
        },
      }
    }
    if (!validReminder(d.reminder)) {
      invalid()
      d.reminder = defaults.reminder
    }
    if (!validDate(d.calibrationDue)) {
      invalid()
      d.calibrationDue = defaults.calibrationDue
    }
    if (!validDate(d.since)) {
      invalid()
      d.since = defaults.since
    }
    if (!number(d.theme, 0, 2)) {
      invalid()
      d.theme = defaults.theme
    }
    if (d.sounds !== undefined && typeof d.sounds !== 'boolean') {
      invalid()
      delete d.sounds
    }
    if (!d.ready)
      d.profile.personal = d.profile.personal.map(
        (v, i) => v || initial.personal[i],
      )
    for (const [zone, end] of Object.entries(d.profile.injuries))
      if (end <= dateKey()) delete d.profile.injuries[+zone]
    const run = d.run
    if (run) {
      try {
        migrateRun(run, d.l)
        if (
          run.date !== dateKey() ||
          !run.options ||
          !number(run.options.minutes, 1, 180) ||
          !Array.isArray(run.steps) ||
          !hasWork(run.steps) ||
          (run.options.program !== undefined &&
            !validProgram(run.options.program)) ||
          !number(run.index, 0, run.steps.length) ||
          (run.options.name !== undefined &&
            typeof run.options.name !== 'string') ||
          (run.time !== undefined && typeof run.time !== 'string') ||
          !number(run.countdown, 0, 3) ||
          !number(run.elapsed, 0, run.options.minutes * 60) ||
          !number(run.inStep, 0, run.elapsed) ||
          (run.completed !== undefined &&
            !number(run.completed, 0, run.steps.length - 1)) ||
          !Array.isArray(run.skipped) ||
          !run.steps.every(
            (s) =>
              number(s.seconds, 1, 10800) &&
              (s.kind === 'rest' || (s.ex && exercise(s.ex))),
          )
        )
          delete d.run
        else if (!done(run)) run.paused = true
      } catch {
        delete d.run
      }
    }
    return recovered
      ? { data: d, status: 'recovered', original: raw }
      : { data: d, status: 'ok' }
  } catch {
    return { data: fresh(), status: 'unreadable' }
  }
}

export function read(): Data {
  return load().data
}
