import { catalog, gear, type Exercise } from './catalog'
export type Day = { minutes: number; place: number; sport: string }
export const initial = {
  goal: 0,
  frequency: 2,
  usual: 20,
  level: 1,
  max: null as number | null,
  days: Array.from({ length: 7 }, (_, i): Day => ({
    minutes: [0, 2, 4].includes(i) ? 20 : 0,
    place: 0,
    sport: '',
  })),
  places: [[0, 1], gear.map((_, i) => i), [], []] as number[][],
  location: '',
  avoid: [] as number[],
  personal: ['', '', '', ''],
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
  day: number
  avoid: number[]
  free: boolean
}
export type Step = {
  ex?: Exercise
  seconds: number
  reps: number
  kind: 'rest' | 'warm' | 'stretch' | 'work'
}
export function pool(p: Profile, o: Options) {
  return [...catalog, ...p.custom].filter(
    (e) =>
      e.gear.every((g) => p.places[o.place].includes(g)) &&
      !p.avoid.includes(e.zone) &&
      !o.avoid.includes(e.zone) &&
      (!e.advanced || o.intensity === 2),
  )
}
export function generate(p: Profile, o: Options): Step[] {
  const allowed = pool(p, o)
  const mobility = allowed.filter((e) => e.zone === 5 && e.timed)
  const otherSport = !o.free && p.days.some((d) => d.minutes && d.sport)
  const orders = [
    [0, 2, 1, 4, 3],
    [2, 0, 1, 3],
    [4, 2, 4, 3, 0, 1],
    [2, 3, 4, 0, 1],
  ]
  const order =
    o.zone >= 0
      ? [o.zone]
      : orders[p.goal].filter((z) => !otherSport || z !== 4)
  const groups = order
    .map((z) => allowed.filter((e) => e.zone === z))
    .filter((g) => g.length)
  if (!groups.length && o.zone < 0 && allowed.length) groups.push(allowed)
  let left = Math.floor(o.minutes * 60)
  if (!groups.length || left < 10 || !Number.isFinite(left)) return []
  const extra = mobility.length ? Math.min(60, Math.floor(left / 5)) : 0
  const steps: Step[] = []
  if (p.warm && extra) {
    steps.push({ kind: 'warm', seconds: extra, reps: 0, ex: mobility[0] })
    left -= extra
  }
  const end = p.stretch ? extra : 0
  left -= end
  const effort = Math.max(0, Math.min(2, o.intensity))
  for (let i = 0; left >= 6; i++) {
    const group = groups[(i + o.day) % groups.length]
    const ex = group[(Math.floor(i / groups.length) + o.day) % group.length]
    const tabata = ex.zone === 4 && ex.timed
    const reps = Math.max(3, Math.min(18, 6 + effort * 3 + p.progress))
    const seconds = Math.min(
      left,
      tabata ? 20 : ex.timed ? 20 + effort * 10 : reps * 3,
    )
    steps.push({
      kind: 'work',
      seconds,
      ex,
      reps:
        ex.zone === 5 && ex.timed ? 0 : Math.floor(seconds / (tabata ? 2 : 3)),
    })
    left -= seconds
    const rest = tabata
      ? 10
      : Math.max(10, 30 - effort * 6 + (p.goal === 1 ? 10 : 0) - 2 * p.progress)
    if (left < rest + 12) break
    steps.push({ kind: 'rest', seconds: rest, reps: 0 })
    left -= rest
  }
  if (end)
    steps.push({ kind: 'stretch', seconds: end, reps: 0, ex: mobility.at(-1) })
  return steps
}
export function dateKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
}
export type Run = {
  options: Options
  steps: Step[]
  index: number
  elapsed: number
  inStep: number
  paused: boolean
  date: string
  actual: number[]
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
