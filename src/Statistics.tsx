import { savedName } from './programs'
import { useState } from 'react'
import { ChartLine, Trophy } from 'lucide-react'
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
    const name = savedName(e, l)
    best.set(name, Math.min(best.get(name) ?? Infinity, e.elapsed))
  }
  return { ...totals, best, buckets: [...buckets.values()] }
}
function duration(n: number) {
  return n < 3600 ? clock(n) : Math.floor(n / 3600) + ':' + clock(n % 3600)
}

function LineChart({
  buckets,
  metric,
  title,
}: {
  buckets: Bucket[]
  metric: keyof Totals
  title: string
}) {
  const peak = Math.max(1, ...buckets.map((b) => b[metric]))
  const timed = metric === 'elapsed'
  const [unit, suffix]: [number, string] = !timed
    ? [1, '']
    : peak >= 3 * 3600
      ? [3600, ' h']
      : peak >= 3 * 60
        ? [60, ' min']
        : [1, ' s']
  // Keep the scale in whole units with at most four intervals.
  const interval = peak / unit / 4
  const step = interval > 5 ? Math.ceil(interval / 5) * 5 : Math.ceil(interval)
  const ticks = Math.ceil(peak / unit / step)
  const left = 58,
    right = 310,
    top = 12,
    bottom = 136
  const y = (value: number) =>
    bottom - ((bottom - top) * value) / (ticks * step * unit)
  const last = buckets.length - 1
  const points = buckets.map((bucket, i) => ({
    x: left + (right - left) * (last ? i / last : 0.5),
    y: y(bucket[metric]),
    label: bucket.label,
    value: timed ? duration(bucket.elapsed) : bucket.count,
  }))
  // Leave room for the final label on longer time series.
  const stride = Math.ceil(points.length / 7)
  const showLabel = (i: number) =>
    i === last || (i % stride === 0 && i + stride <= last)
  return (
    <figure className="line-chart">
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 336 168" role="img" aria-label={title}>
        <desc>{points.map((p) => p.label + ' · ' + p.value).join(', ')}</desc>
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const height = y(i * step * unit)
          return (
            <g key={i}>
              <line x1={left} x2={right} y1={height} y2={height} />
              <text x={left - 8} y={height + 4} textAnchor="end">
                {i * step}
                {suffix}
              </text>
            </g>
          )
        })}
        <path d={`M${left} ${top} V${bottom} H${right}`} />
        <polyline points={points.map((p) => p.x + ',' + p.y).join(' ')} />
        {points.map(({ x, y, label, value }, i) => (
          <g key={label}>
            <circle cx={x} cy={y} r="4">
              <title>
                {label} · {value}
              </title>
            </circle>
            {showLabel(i) && (
              <text x={x} y={bottom + 22} textAnchor="middle">
                {label.split(' ')[0]}
              </text>
            )}
          </g>
        ))}
      </svg>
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
        <ChartLine />
        {t('Mes statistiques', 'My statistics')}
      </h2>
      <Select
        label={t('Période', 'Period')}
        value={period}
        items={periods}
        set={choose}
      />
      <Segments
        items={[t('Résumé', 'Summary'), t('Graphe', 'Chart')]}
        value={mode}
        set={display}
      />
      {mode === 0 ? (
        <>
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
      ) : elapsed || count ? (
        <section className="stack">
          <LineChart title={time} metric="elapsed" buckets={buckets} />
          <LineChart title={sessions} metric="count" buckets={buckets} />
        </section>
      ) : (
        <p>
          {t('Aucune séance sur cette période.', 'No workouts in this period.')}
        </p>
      )}
    </>
  )
}
