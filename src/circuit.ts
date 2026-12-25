import { catalog, type Exercise } from './catalog'
import { pool, type Profile, type Step, type Options } from './engine'

// Built-ins are keyed by their French name, personal exercises by their local ID.
export const exerciseKey = (e: Exercise) => e.id ?? e.name[0]
export type Circuit = {
  items: { key: string; amount: number }[]
  cycles: number
  rest: number
  between: number
}
export type Program = Circuit &
  Pick<Options, 'zone' | 'minutes' | 'intensity'> & {
    name: string
    location: string
    warm: boolean
    stretch: boolean
  }
export const empty: Circuit = { items: [], cycles: 3, rest: 20, between: 45 }

export function circuitPlan(p: Profile, o: Options, c: Circuit) {
  const all = [...p.custom, ...catalog]
  const allowed = pool(p, o)
  const available = allowed.filter((e) => o.zone === -1 || e.zone === o.zone)
  const items = c.items.map(({ key, amount }) => {
    const ex = all.find((x) => exerciseKey(x) === key)
    return { ex, amount, valid: !!ex && available.includes(ex) }
  })
  const mobility = allowed.filter((e) => e.zone === 5 && e.timed)
  const extra = mobility.length ? Math.min(60, o.minutes * 12) : 0
  const cost = items.reduce(
    (sum, x) => sum + x.amount * (x.ex?.timed ? 1 : 3),
    0,
  )
  const seconds =
    (cost + Math.max(0, items.length - 1) * c.rest) * c.cycles +
    (c.cycles - 1) * c.between +
    extra * (Number(p.warm) + Number(p.stretch))
  const steps: Step[] = []
  if (
    items.length &&
    items.every((x) => x.valid) &&
    seconds <= o.minutes * 60
  ) {
    if (extra && p.warm)
      steps.push({ kind: 'warm', seconds: extra, reps: 0, ex: mobility[0] })
    for (let cycle = 0; cycle < c.cycles; cycle++) {
      items.forEach(({ ex, amount }, slot) => {
        steps.push({
          kind: 'work',
          ex,
          cycle,
          slot,
          seconds: ex!.timed ? amount : amount * 3,
          reps: ex!.timed ? 0 : amount,
        })
        const rest =
          slot < items.length - 1
            ? c.rest
            : cycle < c.cycles - 1
              ? c.between
              : 0
        if (rest)
          steps.push({ kind: 'rest', cycle, slot, seconds: rest, reps: 0 })
      })
    }
    if (extra && p.stretch)
      steps.push({
        kind: 'stretch',
        seconds: extra,
        reps: 0,
        ex: mobility.at(-1),
      })
  }
  return { available, items, seconds, steps, extra }
}
