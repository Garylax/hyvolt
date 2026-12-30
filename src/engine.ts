import { catalog, type Exercise } from './catalog'
import { defaultTrackId, movements, workoutFor } from './programs'
import { dateKey, weekday, offset, type Slot, type Schedule } from './schedule'
export const initial = {
  goal: 0,
  frequency: 2,
  usual: 20,
  maxima: [null, null, null, null] as (number | null)[],
  schedule: {
    mode: 'fixed',
    anchor: dateKey(),
    interval: 2,
    duration: 20,
    days: Array.from({ length: 7 }, (_, i) => ({
      minutes: [0, 2, 4].includes(i) ? 20 : 0,
      place: 0,
    })),
    place: 0,
  } as Schedule,
  places: [{ name: '', items: [] as number[] }],
  sex: -1,
  // Legacy exclusions stay in force until the user sets an end date.
  avoid: [] as number[],
  injuries: {} as Record<number, string>,
  personal: ['27', '175', '70'],
  warm: true,
  stretch: true,
  progress: 0,
  custom: [] as Exercise[],
}
export type Profile = typeof initial & { trackId?: string }
export type Options = Slot & {
  rotation?: number
  sessionIndex?: number
  zone: number
  intensity: number
  date?: string
  day: number
  avoid: number[]
  free: boolean
  name?: string
}
export function optionsFor(
  p: Profile,
  date: string,
  slot: Slot,
  free = false,
): Options {
  const { program } = slot
  return {
    ...slot,
    date,
    day: weekday(offset(date)),
    free,
    avoid: [],
    zone: program?.zone ?? -1,
    intensity: program?.intensity ?? intensity(p),
    name: program?.name,
    trackId:
      slot.trackId ?? (!free && !program ? defaultTrackId(p) : undefined),
  }
}

export type Step = {
  interval?: 'emom' | 'test'
  cycle?: number
  slot?: number
  ex?: Exercise
  seconds: number
  reps: number
  kind: 'rest' | 'warm' | 'stretch' | 'work'
}

export const hasWork = (steps: Step[]) =>
  steps.some((s) => s.kind === 'work' && s.ex && s.seconds > 0)

export function adaptation(
  progress: number,
  difficulty: number,
  reduce: boolean,
) {
  const change = [3, 1, 0, -1, -3][difficulty - 1]
  const delta = reduce ? Math.min(-1, change) : change
  return Math.min(3, Math.max(-3, progress + delta)) - progress
}

export function intensity(p: Profile) {
  const scores = p.maxima.flatMap((m, i) =>
    m === null ? [] : [m / [20, 8, 35, 60][i]],
  )
  if (!scores.length) return 0
  const score = scores.reduce((a, b) => a + b, 0) / scores.length
  return score >= 1 ? 2 : score >= 0.45 ? 1 : 0
}
export function resting(p: Profile, zone: number, date = dateKey()) {
  return p.avoid.includes(zone) || p.injuries[zone] > date
}

export function pool(p: Profile, o: Options) {
  const date = o.date ?? dateKey()
  return [...p.custom, ...catalog].filter(
    (e) =>
      e.gear.every((g) => p.places[o.place].items.includes(g)) &&
      !resting(p, e.zone, date) &&
      !o.avoid.includes(e.zone) &&
      (e.zone === 1 && e.gear.includes(2) && e.advanced
        ? (p.maxima[1] ?? 0) >= (e.gear.includes(9) ? 8 : 1)
        : !e.advanced || o.intensity === 2) &&
      (!e.gear.includes(9) || o.intensity === 2) &&
      !(e === catalog[0] && (p.maxima[0] ?? (o.intensity ? 2 : 0)) < 2),
  )
}

export function target(p: Profile, o: Options, ex: Exercise, load = 1): Step {
  const max = p.maxima[ex.zone]
  const base =
    4 +
    Math.min(2, Math.floor(p.frequency / 2)) +
    [0, 1, 1, -1][p.goal] +
    o.intensity * 2
  const measured = max != null && (ex.timed ? ex.zone === 3 : ex.zone < 3)
  const amount = measured ? Math.ceil(max * 0.5) : ex.timed ? base * 3 : base
  const goal = Math.max(
    1,
    Math.min(
      ex.timed ? 60 : 20,
      measured ? Math.max(1, max) : Infinity,
      Math.round(amount * load) + p.progress * (ex.timed ? 3 : 1),
    ),
  )
  return {
    kind: 'work',
    ex,
    seconds: ex.timed ? (ex.seconds ?? goal) : goal * 3,
    reps: ex.timed ? 0 : goal,
  }
}
function freeMovements(p: Profile, o: Options, allowed: Exercise[]) {
  const order =
    o.zone >= 0
      ? [o.zone]
      : [
          [0, 2, 1, 4, 3],
          [2, 0, 1, 3],
          [4, 2, 4, 3, 0, 1],
          [2, 3, 4, 0, 1],
        ][p.goal]
  const groups = order
    .map((z) => allowed.filter((e) => e.zone === z))
    .filter((g) => g.length)
  if (!groups.length && o.zone < 0 && allowed.length) groups.push(allowed)
  if (!groups.length) return []
  const count = Math.max(
    groups.length,
    Math.min(8, new Set(groups.flat()).size, Math.floor(o.minutes / 3)),
  )
  return Array.from({ length: count }, (_, slot) => {
    const group = groups[(slot + o.day) % groups.length]
    return group[(Math.floor(slot / groups.length) + o.day) % group.length]
  })
}

function programTarget(
  p: Profile,
  o: Options,
  ex: Exercise,
  workout: ReturnType<typeof workoutFor>,
): Step {
  const { track, session, phase } = workout
  const load = session.load * phase.load
  const seconds = (base: number) => Math.round(base * load) + p.progress * 3
  const timed = (duration: number): Step => ({
    kind: 'work',
    ex,
    seconds: duration,
    reps: 0,
  })
  switch (track.id) {
    case 'ragnarok':
      return { ...timed(phase.testSeconds), interval: 'test' }
    case 'fenrir': {
      const effort = seconds(25) + o.intensity * 3 + phase.density * 5
      return { ...timed(Math.max(15, Math.min(50, effort))), interval: 'emom' }
    }
    case 'loki':
      return timed(Math.max(8, Math.min(30, seconds(18) + o.intensity * 2)))
    case 'asgard':
      // Continuous low-impact circuit, with frequent changes of movement.
      return timed(seconds(50) + phase.density * 5)
    case 'bifrost':
      if (ex.zone === 4) return timed(seconds(45) + phase.density * 5)
      break
    case 'thor': {
      const limit =
        Math.round(4 * session.load) + phase.strengthReps + p.progress
      const step = target(p, o, ex, load)
      if (!step.reps) return step
      const reps = Math.max(1, Math.min(step.reps, 6, limit))
      return { ...step, reps, seconds: reps * 3 }
    }
  }
  return target(p, o, ex, load)
}

export function compatibleVariant(trackId: string | undefined, ex: Exercise) {
  if (trackId === 'ragnarok') return !ex.timed
  if (trackId === 'fenrir') return !ex.gear.length
  if (ex.zone === 4 && ['loki', 'asgard', 'bifrost'].includes(trackId ?? ''))
    return ex.timed
  return true
}

export function generate(
  p: Profile,
  o: Options,
  swaps: Record<number, Exercise> = {},
): Step[] {
  const allowed = pool(p, o)
  const mobility = allowed.filter((e) => e.zone === 5 && e.timed)
  const workout =
    !o.program && (!o.free || o.trackId) && o.zone < 0
      ? workoutFor(p, o.date, o)
      : undefined
  const trackId = workout?.track.id
  const exercises = workout
    ? movements(workout.session, allowed)
    : freeMovements(p, o, allowed)
  let left = Math.floor(o.minutes * 60)
  if (!exercises.length || !Number.isFinite(left) || left < 10) return []
  const extra = mobility.length ? Math.min(60, Math.floor(left / 5)) : 0
  const steps: Step[] = []
  if (p.warm && extra) {
    steps.push({ kind: 'warm', seconds: extra, reps: 0, ex: mobility[0] })
    left -= extra
  }
  const end = p.stretch ? extra : 0
  left -= end
  const adjustment =
    (workout?.phase.recovery ?? 0) - o.intensity * 4 - p.progress * 2
  const rest = workout
    ? workout.session.rest && Math.max(8, workout.session.rest + adjustment)
    : Math.max(
        10,
        30 - o.intensity * 6 + (p.goal === 1 ? 10 : 0) - 2 * p.progress,
      )
  const between = workout
    ? workout.session.between &&
      Math.max(20, workout.session.between + adjustment)
    : rest
  const circuit: Step[] = []
  let cost = 0
  for (const [slot, original] of exercises.entries()) {
    const replacement = swaps[slot]
    const ex =
      replacement?.zone === original.zone &&
      allowed.includes(replacement) &&
      compatibleVariant(trackId, replacement)
        ? replacement
        : original
    const step = workout ? programTarget(p, o, ex, workout) : target(p, o, ex)
    if (cost + step.seconds > left) {
      if (slot) break
      if (step.reps) {
        step.reps = Math.floor(left / 3)
        step.seconds = step.reps * 3
      } else step.seconds = left
    }
    circuit.push({ ...step, slot })
    cost += trackId === 'fenrir' ? 60 : step.seconds + rest
  }
  // Trailing rest is omitted after the last round. EMOM uses the remaining
  // part of each minute as rest, including at round boundaries.
  const cycles =
    trackId === 'ragnarok'
      ? 1
      : trackId === 'fenrir'
        ? Math.floor((left + 60 - circuit.at(-1)!.seconds) / cost)
        : Math.floor((left + between) / (cost - rest + between))
  if (cycles < 1) return []
  for (let cycle = 0; cycle < cycles; cycle++) {
    for (const step of circuit) {
      steps.push({ ...step, cycle })
      const pause =
        step.interval === 'emom'
          ? 60 - step.seconds
          : step === circuit.at(-1)
            ? between
            : rest
      if (pause && (cycle < cycles - 1 || step !== circuit.at(-1)))
        steps.push({
          kind: 'rest',
          seconds: pause,
          reps: 0,
          cycle,
          slot: step.slot,
        })
    }
  }
  if (end)
    steps.push({ kind: 'stretch', seconds: end, reps: 0, ex: mobility.at(-1) })
  return steps
}
export type Run = {
  options: Options
  time?: string
  steps: Step[]
  index: number
  elapsed: number
  inStep: number
  paused: boolean
  date: string
  skipped: number[]
  countdown: number
  early: boolean
  completed?: number
}
export const done = (r: Run) => r.index >= r.steps.length
// Count down inside timed rests so EMOM rounds still start on the minute.
export function countdownFor(r: Run) {
  if (r.countdown) return r.countdown
  const step = r.steps[r.index]
  if (
    step?.kind !== 'rest' ||
    step.seconds < 3 ||
    r.steps[r.index + 1]?.kind !== 'work' ||
    r.elapsed + step.seconds - r.inStep >= r.options.minutes * 60
  )
    return 0
  const left = step.seconds - r.inStep
  return left <= 3 ? left : 0
}
export function next(r: Run): Run {
  const step = r.steps[r.index]
  // Finishing an EMOM set early gives the remaining seconds back as rest.
  if (step?.interval === 'emom' && r.steps[r.index + 1]?.kind === 'rest') {
    const steps = r.steps.slice()
    const pause = steps[r.index + 1]
    steps[r.index + 1] = {
      ...pause,
      seconds: pause.seconds + step.seconds - r.inStep,
    }
    return { ...r, steps, index: r.index + 1, inStep: 0 }
  }
  const index = r.index + 1
  return {
    ...r,
    index,
    inStep: 0,
    countdown: r.steps[index]?.kind === 'work' ? 3 : 0,
  }
}
export function tick(run: Run, delta: number) {
  if (run.paused || done(run)) return run
  const r = { ...run }
  const budget = r.options.minutes * 60
  while (delta > 0 && !done(r) && r.elapsed < budget) {
    const wait = Math.min(delta, r.countdown)
    r.countdown -= wait
    delta -= wait
    const s = r.steps[r.index]
    const spent = Math.min(
      delta,
      budget - r.elapsed,
      s.reps ? Infinity : s.seconds - r.inStep,
    )
    r.elapsed += spent
    r.inStep += spent
    delta -= spent
    if (s.reps || r.inStep < s.seconds) break
    r.inStep = 0
    r.index++
    if (
      r.steps[r.index]?.kind === 'work' &&
      (s.kind !== 'rest' || s.seconds < 3)
    )
      r.countdown = 3
  }
  if (r.elapsed >= budget && !done(r)) {
    r.completed = r.index
    r.early = true
    r.index = r.steps.length
  }
  return r
}
