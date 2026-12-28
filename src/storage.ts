import { initial, done, type Profile, type Run } from './engine'
import { savedName, trackById } from './programs'
import type { Result } from './Player'
import type { Program } from './circuit'
import type { Reminder } from './native'
import {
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
  for (const k of ['hyvolt.v1', 'hyvolt.v2', 'hyvolt.v3', photoKey, key])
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
    /^\d{4}-\d\d-\d\d$/.test(s) && dateKey(offset(s)) === s && s >= '2000-01-01'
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

const validProgram = (x: Program) =>
  typeof x.name === 'string' &&
  typeof x.warm === 'boolean' &&
  typeof x.stretch === 'boolean' &&
  number(x.zone, -1, 5) &&
  number(x.minutes, 1, 180) &&
  number(x.intensity, 0, 2) &&
  number(x.cycles, 1, 1000) &&
  number(x.rest, 0, 600) &&
  number(x.between, 0, 600) &&
  x.items.every((i) => typeof i.key === 'string' && number(i.amount, 1, 600))
const validTrack = (id?: string) => id === undefined || trackById.has(id)
function validDay(day: Day, maxPlace: number) {
  const validSlot = (s: Slot) =>
    number(s.place, 0, maxPlace) &&
    validTrack(s.trackId) &&
    (s.id === undefined || (typeof s.id === 'string' && s.id.length > 0)) &&
    (s.program === undefined ||
      (s.trackId === undefined && validProgram(s.program)))
  if (!validSlot(day) || !number(day.minutes, 0, 180)) return false
  if (day.extra === undefined) return true
  return (
    day.minutes > 0 &&
    Array.isArray(day.extra) &&
    day.extra.every((s) => validSlot(s) && number(s.minutes, 1, 180)) &&
    new Set(sessions(day).map(slotId)).size === 1 + day.extra.length
  )
}

function validate(d: Data) {
  const p = d.profile,
    s = p.schedule,
    r = d.reminder
  const place = (v: number) => number(v, 0, p.places.length - 1)
  return (
    d.version === 4 &&
    validDate(d.calibrationDue) &&
    p.injuries &&
    typeof p.injuries === 'object' &&
    !Array.isArray(p.injuries) &&
    Object.entries(p.injuries).every(
      ([zone, end]) => number(+zone, 0, zones.length - 1) && validDate(end),
    ) &&
    (s.overrides === undefined ||
      (s.overrides &&
        typeof s.overrides === 'object' &&
        !Array.isArray(s.overrides) &&
        Object.entries(s.overrides).every(
          ([day, x]) => validDate(day) && validDay(x, p.places.length - 1),
        ))) &&
    number(d.l, 0, 1) &&
    (d.sounds === undefined || typeof d.sounds === 'boolean') &&
    number(d.theme, 0, 2) &&
    typeof d.ready === 'boolean' &&
    validDate(d.since) &&
    d.past &&
    typeof d.past === 'object' &&
    Object.entries(d.past).every(
      ([day, x]) => validDate(day) && validDay(x, Number.MAX_SAFE_INTEGER),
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
    p.custom.every(exercise) &&
    ids(p.avoid, zones.length) &&
    p.personal.length === 3 &&
    p.personal.every(
      (v, i) => v === '' || number(+v, [1, 50, 10][i], [120, 250, 350][i]),
    ) &&
    p.maxima.length === 4 &&
    p.maxima.every((m, i) => m === null || number(m, 0, i === 3 ? 600 : 200)) &&
    ['custom', 'fixed', 'regular'].includes(s.mode) &&
    validDate(s.anchor) &&
    place(s.place) &&
    number(s.duration, 1, 180) &&
    number(s.interval, 1, 90) &&
    s.days.length === 7 &&
    s.days.every((x) => validDay(x, p.places.length - 1)) &&
    typeof r.enabled === 'boolean' &&
    typeof r.time === 'string' &&
    time(r.time) &&
    r.delays.length > 0 &&
    r.delays.every((n) => number(n, 0, 1440)) &&
    d.history.every(
      (e) =>
        validDate(e.date) &&
        (e.record === undefined ||
          (number(e.record.reps, 1, 999) &&
            number(e.record.seconds, 1, 60) &&
            typeof e.record.key === 'string')) &&
        number(e.elapsed, 0, 10800) &&
        typeof e.name === 'string' &&
        typeof e.time === 'string' &&
        number(e.difficulty, 1, 5) &&
        ids(e.pain, zones.length) &&
        e.sets.every((x) => pair(x.name)),
    ) &&
    d.programs.every(validProgram)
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
  if (d.run) d.run.options.name = name(d.run.options.free)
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
      name: name(e.free),
      difficulty: e.difficulty + 2,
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
// Alpha 0.7 stored the built-in ID as "planet" in v4. Only rename labels
// attached to that ID, since users can give their own circuits the same names.
const planets = new Map<string, [string, string, string]>([
  ['moon', ['valkyrie', 'Lune', 'Moon']],
  ['uranus', ['freya', 'Uranus', 'Uranus']],
  ['neptune', ['asgard', 'Neptune', 'Neptune']],
  ['mars', ['bifrost', 'Mars', 'Mars']],
  ['earth', ['midgard', 'Terre', 'Earth']],
  ['mercury', ['loki', 'Mercure', 'Mercury']],
  ['venus', ['fenrir', 'Vénus', 'Venus']],
  ['saturn', ['valhalla', 'Saturne', 'Saturn']],
  ['jupiter', ['thor', 'Jupiter', 'Jupiter']],
  ['sun', ['ragnarok', 'Soleil', 'Sun']],
])

function migrateTrack(ref: {
  planet?: string
  trackId?: string
  name?: string
}) {
  if (!ref.planet) return
  const legacy = planets.get(ref.planet)
  if (!legacy) return
  const [id, fr, en] = legacy
  ref.trackId = id
  delete ref.planet
  if (typeof ref.name !== 'string') return
  const name = ref.name
  const old = [fr, en].find(
    (label) => name === label || name.startsWith(label + ' · '),
  )
  if (old) ref.name = trackById.get(id)!.name[0] + name.slice(old.length)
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
  if (!ref.name || ref.sessionIndex != null) return
  const track = trackById.get(ref.trackId ?? '')
  if (track) {
    const prefix = track.name[0] + ' · '
    const label = ref.name.startsWith(prefix)
      ? ref.name.slice(prefix.length)
      : ref.name
    const index = oldSessions[track.id].findIndex((pair) =>
      pair.includes(label),
    )
    if (index < 0) return
    ref.sessionIndex = index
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

function migrateWorkouts(d: Data) {
  migrateTrack(d.profile)
  for (const place of d.profile.places)
    place.items = place.items.filter((id) => id !== 6)
  for (const ex of d.profile.custom) ex.gear = ex.gear.filter((id) => id !== 6)
  d.programs.forEach(migrateProgram)
  const { days, overrides } = d.profile.schedule
  for (const day of [
    ...days,
    ...Object.values(overrides ?? {}),
    ...Object.values(d.past),
  ]) {
    for (const slot of [day, ...(day.extra ?? [])]) {
      migrateTrack(slot)
      if (slot.program) migrateProgram(slot.program)
    }
  }
  d.history.forEach((entry) => migrateName(entry, d.l))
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

export function read(): Data {
  try {
    const value = JSON.parse(
      localStorage.getItem(key) ??
        localStorage.getItem('hyvolt.v3') ??
        localStorage.getItem('hyvolt.v2') ??
        'null',
    )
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
    if (!d) return fresh()
    migrateWorkouts(d)
    if (!validate(d)) return fresh()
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
          !run.steps.length ||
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
    return d
  } catch {
    return fresh()
  }
}
