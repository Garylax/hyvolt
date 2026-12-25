import { useState } from 'react'
import { ChevronLeft, ChevronRight, Flame, Check, X } from 'lucide-react'
import { type Context, Duration, Multi, Select, Switch, weekdays } from './ui'
import {
  type Day,
  type Schedule,
  planned,
  dateKey,
  offset,
  weekday,
  streak,
} from './schedule'
export function rhythmNames(t: Context['t']) {
  return [
    t('Jours fixes', 'Fixed days'),
    t('Rythme régulier', 'Regular intervals'),
    t('Personnalisé', 'Custom'),
  ]
}
export const modes = ['fixed', 'regular', 'custom'] as const
function Location({
  ctx,
  value,
  set,
}: {
  ctx: Context
  value: number
  set: (place: number) => void
}) {
  return ctx.p.places.length > 1 ? (
    <Select
      label={ctx.t('Lieu', 'Location')}
      items={ctx.p.places.map((x) => x.name)}
      value={value}
      set={set}
    />
  ) : null
}
export function Rhythm(ctx: Context) {
  const { p, patch, l, t } = ctx,
    s = p.schedule
  const edit = (v: Partial<Schedule>) => patch({ schedule: { ...s, ...v } })
  const names = weekdays[l].split(' ')
  const selected = s.days.flatMap((d, i) => (d.minutes ? [i] : []))
  return (
    <>
      <p>
        {t('Chaque durée est un maximum.', 'Each duration is a time limit.')}
      </p>
      {s.mode === 'regular' ? (
        <>
          <Select
            label={t('Intervalle', 'Interval')}
            value={s.interval - 1}
            items={Array.from({ length: 14 }, (_, i) =>
              i
                ? t(
                    'Tous les ' + (i + 1) + ' jours',
                    'Every ' + (i + 1) + ' days',
                  )
                : t('Tous les jours', 'Daily'),
            )}
            set={(i) => edit({ interval: i + 1, overrides: {} })}
          />
          <label>
            {t('Date de départ', 'Start date')}
            <input
              type="date"
              value={s.anchor}
              onChange={(e) => {
                if (e.target.value)
                  edit({ anchor: e.target.value, overrides: {} })
              }}
            />
          </label>
          <Duration value={s.duration} set={(duration) => edit({ duration })} />
          <WeekView {...ctx} editing />
        </>
      ) : (
        <>
          {s.mode === 'fixed' && (
            <>
              <Multi
                items={names.map((n) => n.slice(0, 3))}
                value={selected}
                set={(ids) =>
                  edit({
                    days: s.days.map((d, i) => ({
                      ...d,
                      minutes: ids.includes(i) ? s.duration : 0,
                    })),
                  })
                }
              />
              <Duration
                value={s.duration}
                set={(duration) => edit({ duration })}
              />
            </>
          )}
          {s.days.map((d, i) => {
            const update = (v: Partial<Day>) =>
              edit({
                days: s.days.map((a, j) => (i === j ? { ...d, ...v } : a)),
              })
            if (s.mode === 'fixed' && (!d.minutes || p.places.length === 1))
              return null
            return (
              <section key={i}>
                {s.mode === 'custom' ? (
                  <Switch
                    label={names[i]}
                    on={!!d.minutes}
                    set={(on) => update({ minutes: on ? p.usual : 0 })}
                  />
                ) : (
                  <strong>{names[i]}</strong>
                )}
                {!!d.minutes && (
                  <>
                    {s.mode === 'custom' && (
                      <Duration
                        value={d.minutes}
                        set={(minutes) => update({ minutes })}
                      />
                    )}
                    <Location
                      ctx={ctx}
                      value={d.place}
                      set={(place) => update({ place })}
                    />
                  </>
                )}
              </section>
            )
          })}
        </>
      )}
    </>
  )
}
export function WeekView(
  ctx: Context & {
    editing?: boolean
    completed?: Set<string>
    past?: Record<string, Day>
  },
) {
  const { p, l, t, patch, editing, completed, past } = ctx,
    s = p.schedule
  const today = dateKey()
  const [week, move] = useState(0)
  const [current, expand] = useState('')
  const start = editing && s.anchor > today ? s.anchor : today
  const monday = offset(start, 7 * week - weekday(offset(start)))
  const locale = l ? 'en-GB' : 'fr-FR'
  return (
    <>
      <div className="pager">
        <button
          aria-label={t('Semaine précédente', 'Previous week')}
          disabled={editing && week === 0}
          onClick={() => move(week - 1)}
        >
          <ChevronLeft />
        </button>
        <strong>
          {monday.toLocaleDateString(locale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </strong>
        <button
          aria-label={t('Semaine suivante', 'Next week')}
          onClick={() => move(week + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      {editing && (
        <p>
          {t(
            'Ouvre une séance pour modifier uniquement cette date.',
            'Open a workout to edit just that date.',
          )}
        </p>
      )}
      <section>
        {weekdays[l].split(' ').map((name, i) => {
          const day = offset(dateKey(monday), i),
            key = dateKey(day)
          if (editing && key < today) return null
          const d = key < today && past ? past[key] : planned(s, key)
          const update = (v: Partial<Day>) =>
            patch({
              schedule: {
                ...s,
                overrides: { ...s.overrides, [key]: { ...d, ...v } },
              },
            })
          const label = name + ' ' + day.getDate()
          const info = completed?.has(key)
            ? t('Terminée', 'Done')
            : d?.minutes
              ? key < today
                ? t('Manquée', 'Missed')
                : (p.places[d.place]?.name ?? '') + ' · ' + d.minutes + ' min'
              : t('Repos', 'Rest')
          return s.mode === 'regular' &&
            key >= today &&
            d?.minutes &&
            !completed?.has(key) ? (
            <details key={key} open={current === key}>
              <summary
                onClick={(e) => {
                  e.preventDefault()
                  expand(current === key ? '' : key)
                }}
              >
                {label} · {info}
              </summary>
              {current === key && (
                <>
                  <Duration
                    value={d.minutes}
                    set={(minutes) => update({ minutes })}
                  />
                  <Location
                    ctx={ctx}
                    value={d.place}
                    set={(place) => update({ place })}
                  />
                </>
              )}
            </details>
          ) : (
            <div
              key={key}
              className={'line ' + (key === today ? 'current' : '')}
            >
              <strong>{label}</strong>
              <span>{info}</span>
            </div>
          )
        })}
      </section>
    </>
  )
}
type Dates = { dates: Set<string>; t: Context['t'] }
export function Streak({ dates, t }: Dates) {
  const n = streak(dates, dateKey())
  return (
    <strong className="streak">
      <Flame />
      {n} {n === 1 ? t('jour', 'day') : t('jours', 'days')}
    </strong>
  )
}
export function Calendar({
  dates,
  t,
  past,
  l,
  children,
}: {
  past: Record<string, Day>
  l: number
  children: (month: string) => React.ReactNode
} & Dates) {
  const [month, move] = useState(0)
  const now = new Date(),
    first = new Date(now.getFullYear(), now.getMonth() + month, 1)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const missed = t('Manquée', 'Missed'),
    complete = t('Terminée', 'Done')
  return (
    <>
      <Streak dates={dates} t={t} />
      <div className="pager">
        <button
          aria-label={t('Mois précédent', 'Previous month')}
          onClick={() => move(month - 1)}
        >
          <ChevronLeft />
        </button>
        <strong>
          {first.toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
            month: 'long',
            year: 'numeric',
          })}
        </strong>
        <button
          disabled={!month}
          aria-label={t('Mois suivant', 'Next month')}
          onClick={() => move(month + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="calendar">
        {weekdays[l].split(' ').map((d) => (
          <small key={d}>{d.slice(0, 2)}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(offset(dateKey(first), i))
          const ok = dates.has(key),
            miss = !ok && !!past[key]?.minutes
          return (
            <span
              key={key}
              style={i ? {} : { gridColumnStart: weekday(first) + 1 }}
              className={
                ok
                  ? 'complete'
                  : miss
                    ? 'missed'
                    : key === dateKey()
                      ? 'current'
                      : ''
              }
            >
              {i + 1}
              {ok ? (
                <Check aria-label={complete} />
              ) : miss ? (
                <X aria-label={missed} />
              ) : null}
            </span>
          )
        })}
      </div>
      <p className="row">
        <Check />
        {complete} <X />
        {missed}
      </p>
      {children(dateKey(first).slice(0, 7))}
    </>
  )
}
