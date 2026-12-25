import { Timer, Trophy } from 'lucide-react'
import { dateKey, offset, weekday } from './schedule'
import { clock, type Context } from './ui'
import type { Entry } from './storage'

export function statistics(history: Entry[], today = dateKey()) {
  const start = [
    dateKey(offset(today, -weekday(offset(today)))),
    today.slice(0, 8) + '01',
    today.slice(0, 4) + '-01-01',
  ]
  const totals = [0, 0, 0]
  const best = new Map<string, number>()
  for (const e of history) {
    if (e.date > today) continue
    start.forEach((date, i) => {
      if (e.date >= date) totals[i] += e.elapsed
    })
    if (e.early || e.incomplete || !e.sets.length || !e.elapsed) continue
    best.set(e.name, Math.min(best.get(e.name) ?? Infinity, e.elapsed))
  }
  return { totals, best }
}
function duration(n: number) {
  return n < 3600 ? clock(n) : Math.floor(n / 3600) + ':' + clock(n % 3600)
}

export function Statistics({
  history,
  t,
}: Pick<Context, 't'> & { history: Entry[] }) {
  const { totals, best } = statistics(history)
  const periods = [t('Semaine', 'Week'), t('Mois', 'Month'), t('Année', 'Year')]
  return (
    <>
      <h2>
        <Timer />
        {t('Temps cumulé', 'Total time')}
      </h2>
      <section className="stats totals">
        {totals.map((n, i) => (
          <div key={i}>
            <small>{periods[i]}</small>
            <b>{duration(n)}</b>
          </div>
        ))}
      </section>
      <details className="records">
        <summary>
          <Trophy size={20} />
          {t('Meilleurs temps par programme', 'Best times by program')}
        </summary>
        {best.size ? (
          Array.from(best, ([name, n]) => (
            <div className="line" key={name}>
              <strong>{name}</strong>
              <span>{duration(n)}</span>
            </div>
          ))
        ) : (
          <p>
            {t(
              'Termine un programme complet pour enregistrer un temps.',
              'Complete a full program to record a time.',
            )}
          </p>
        )}
      </details>
    </>
  )
}
