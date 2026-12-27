import { useState } from 'react'
import { ChartColumn, Trophy } from 'lucide-react'
import { dateKey, offset, weekday } from './schedule'
import { clock, Segments, Select, type Context } from './ui'
import type { Entry } from './storage'

type Totals = { elapsed: number; count: number }
type Bucket = Totals & { label: string }

export function statistics(
  history: Entry[],
  today = dateKey(),
  period = 0,
  l = 0,
) {
  const monday = dateKey(offset(today, -weekday(offset(today))))
  const month = today.slice(0, 7)
  const year = today.slice(0, 4)
  const start = [monday, month + '-01', year + '-01-01', ''][period]
  const totals = { elapsed: 0, count: 0 }
  const best = new Map<string, number>()
  const buckets = new Map<string, Bucket>()
  const locale = l ? 'en-GB' : 'fr-FR'
  function add(key: string, label: string) {
    buckets.set(key, { label, elapsed: 0, count: 0 })
  }
  if (period === 0) {
    for (let i = 0; i < 7; i++) {
      const day = offset(monday, i)
      add(
        dateKey(day),
        day.toLocaleDateString(locale, { weekday: 'short', day: 'numeric' }),
      )
    }
  } else if (period === 1) {
    const last = new Date(+year, +month.slice(5), 0).getDate()
    for (let i = 1; i <= last; i += 7)
      add(String((i - 1) / 7), i + '–' + Math.min(last, i + 6))
  } else if (period === 2) {
    for (let i = 0; i < 12; i++)
      add(
        String(i),
        new Date(+year, i).toLocaleDateString(locale, { month: 'short' }),
      )
  } else {
    const years = new Set(
      history.filter((e) => e.date <= today).map((e) => e.date.slice(0, 4)),
    )
    for (const y of [...years].sort()) add(y, y)
  }
  for (const e of history) {
    if (e.date > today || e.date < start) continue
    const day = +e.date.slice(8)
    const key = [
      e.date,
      String(Math.floor((day - 1) / 7)),
      String(+e.date.slice(5, 7) - 1),
      e.date.slice(0, 4),
    ][period]
    for (const group of [totals, buckets.get(key)!]) {
      group.elapsed += e.elapsed
      if (e.sets.length) group.count++
    }
    if (e.early || e.incomplete || !e.sets.length || !e.elapsed) continue
    best.set(e.name, Math.min(best.get(e.name) ?? Infinity, e.elapsed))
  }
  return { ...totals, best, buckets: [...buckets.values()] }
}
function duration(n: number) {
  return n < 3600 ? clock(n) : Math.floor(n / 3600) + ':' + clock(n % 3600)
}

function Bars({
  buckets,
  metric,
  title,
}: {
  buckets: Bucket[]
  metric: keyof Totals
  title: string
}) {
  const peak = Math.max(1, ...buckets.map((b) => b[metric]))
  return (
    <figure className="bars">
      <figcaption>{title}</figcaption>
      {buckets.map(({ label, ...values }) => (
        <div key={label}>
          <span>{label}</span>
          <div aria-hidden>
            <i style={{ width: (values[metric] / peak) * 100 + '%' }} />
          </div>
          <span>
            {metric === 'elapsed' ? duration(values.elapsed) : values.count}
          </span>
        </div>
      ))}
    </figure>
  )
}

export function Statistics({
  history,
  t,
  l,
}: Pick<Context, 't' | 'l'> & { history: Entry[] }) {
  const [period, choose] = useState(0)
  const [mode, display] = useState(0)
  const { elapsed, count, buckets, best } = statistics(
    history,
    dateKey(),
    period,
    l,
  )
  const periods = [
    t('Semaine', 'Week'),
    t('Mois', 'Month'),
    t('Année', 'Year'),
    t('Depuis toujours', 'All time'),
  ]
  const time = t('Temps total d’entraînement', 'Total training time')
  const sessions = t('Nombre de séances', 'Workout count')
  return (
    <>
      <h2>
        <ChartColumn />
        {t('Mes statistiques', 'My statistics')}
      </h2>
      <Select
        label={t('Période', 'Period')}
        value={period}
        items={periods}
        set={choose}
      />
      <Segments
        items={[t('Chiffres', 'Numbers'), t('Graphe', 'Chart')]}
        value={mode}
        set={display}
      />
      <section className="stats totals" aria-live="polite">
        <div>
          <small>{time}</small>
          <b>{duration(elapsed)}</b>
        </div>
        <div>
          <small>{sessions}</small>
          <b>{count}</b>
        </div>
      </section>
      {mode === 1 &&
        (elapsed || count ? (
          <section className="stack">
            <Bars title={time} metric="elapsed" buckets={buckets} />
            <Bars title={sessions} metric="count" buckets={buckets} />
          </section>
        ) : (
          <p>
            {t(
              'Aucune séance sur cette période.',
              'No workouts in this period.',
            )}
          </p>
        ))}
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
              'Aucun programme terminé sur cette période.',
              'No completed programs in this period.',
            )}
          </p>
        )}
      </details>
    </>
  )
}
