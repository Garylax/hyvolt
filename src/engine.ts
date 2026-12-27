import { catalog, type Exercise } from './catalog'
import { movements, workoutFor } from './programs'
import { dateKey, type Schedule } from './schedule'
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
export type Profile = typeof initial
export type Options = {
  minutes: number
  place: number
  zone: number
  intensity: number
  date?: string
  day: number
  avoid: number[]
  free: boolean
  name?: string
}
export type Step = {
  cycle?: number
  slot?: number
  ex?: Exercise
  seconds: number
  reps: number
  kind: 'rest' | 'warm' | 'stretch' | 'work'
}

export function adaptation(
  progress: number,
  difficulty: number,
  reduce: boolean,
) {
  const delta = reduce ? Math.min(-1, 3 - difficulty) : 3 - difficulty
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
        ? (p.maxima[1] ?? 0) > 0
        : !e.advanced || o.intensity === 2) &&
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

export function generate(
  p: Profile,
  o: Options,
  swaps: Record<number, Exercise> = {},
): Step[] {
  const allowed = pool(p, o)
  const mobility = allowed.filter((e) => e.zone === 5 && e.timed)
  const workout = !o.free && o.zone < 0 ? workoutFor(p, o.date) : undefined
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
    ? Math.max(8, workout.session.rest + adjustment)
    : Math.max(
        10,
        30 - o.intensity * 6 + (p.goal === 1 ? 10 : 0) - 2 * p.progress,
      )
  const between = workout
    ? Math.max(20, workout.session.between + adjustment)
    : rest
  const load = workout ? workout.session.load * workout.phase.load : 1
  const circuit: Step[] = []
  let cost = 0
  for (const [slot, original] of exercises.entries()) {
    const replacement = swaps[slot]
    const ex =
      replacement?.zone === original.zone && allowed.includes(replacement)
        ? replacement
        : original
    const step = target(p, o, ex, load)
    if (cost + step.seconds > left) {
      if (slot) break
      step.seconds = ex.timed ? left : Math.floor(left / 3) * 3
      if (!ex.timed) step.reps = step.seconds / 3
    }
    circuit.push({ ...step, slot })
    cost += step.seconds + rest
  }
  // cost includes one trailing rest. Replace it with the longer round break.
  const cycles = Math.floor((left + between) / (cost - rest + between))
  for (let cycle = 0; cycle < cycles; cycle++) {
    for (const step of circuit) {
      steps.push({ ...step, cycle })
      if (cycle < cycles - 1 || step !== circuit.at(-1))
        steps.push({
          kind: 'rest',
          seconds: step === circuit.at(-1) ? between : rest,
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
export function next(r: Run): Run {
  return { ...r, index: r.index + 1, inStep: 0 }
}
export function tick(run: Run, delta: number) {
  if (run.paused || done(run)) return run
  let r = { ...run },
    budget = r.options.minutes * 60
  const wait = Math.min(delta, r.countdown)
  r.countdown -= wait
  delta -= wait
  delta = Math.min(delta, budget - r.elapsed)
  r.elapsed += delta
  r.inStep += delta
  while (!done(r)) {
    const s = r.steps[r.index]
    if ((s.ex && !s.ex.timed) || r.inStep < s.seconds) break
    r.inStep -= s.seconds
    r.index++
  }
  if (r.elapsed >= budget && !done(r)) {
    r.completed = r.index
    r.early = true
    r.index = r.steps.length
  }
  return r
}
