import { useState } from 'react'
import { ChevronLeft, ChevronRight, Flame, Check, X } from 'lucide-react'
import {
  type Context,
  Duration,
  Multi,
  Select,
  Wheel,
  weekdays,
  two,
} from './ui'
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
function StartDate({
  value,
  set,
  t,
}: Pick<Context, 't'> & { value: string; set: (key: string) => void }) {
  const [open, show] = useState(false)
  const [year, month, day] = value.split('-').map(Number)
  const last = (y: number, m: number) => new Date(y, m, 0).getDate()
  function choose(y: number, m: number, d: number) {
    set(dateKey(new Date(y, m - 1, Math.min(d, last(y, m)), 12)))
  }
  return (
    <div>
      <button
        className="between"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        {t('Date de départ', 'Start date')}{' '}
        <span>
          {two(day)}/{two(month)}/{year}
        </span>
      </button>
      {open && (
        <div className="date-wheels">
          <Wheel
            min={1}
            max={last(year, month)}
            label={t('Jour', 'Day')}
            format={two}
            value={day}
            set={(d) => choose(year, month, d)}
          />
          <Wheel
            min={1}
            max={12}
            label={t('Mois', 'Month')}
            format={two}
            value={month}
            set={(m) => choose(year, m, day)}
          />
          <Wheel
            min={2000}
            max={Math.max(year, new Date().getFullYear() + 10)}
            label={t('Année', 'Year')}
            value={year}
            set={(y) => choose(y, month, day)}
          />
        </div>
      )}
    </div>
  )
}
export function Rhythm(ctx: Context) {
  const { p, patch, l, t } = ctx,
    s = p.schedule
  const edit = (v: Partial<Schedule>) => patch({ schedule: { ...s, ...v } })
  const names = weekdays[l].split(' ')
  const selected = s.days.flatMap((d, i) => (d.minutes ? [i] : []))
  const [active, show] = useState<number>()
  return (
    <>
      <p>
        {t('Chaque durée est un maximum.', 'Each duration is a time limit.')}
      </p>
      {s.mode === 'regular' ? (
        <>
          <div className="interval">
            {s.interval === 1 ? t('Chaque', 'Every') : t('Tous les', 'Every')}{' '}
            <Wheel
              label={s.interval === 1 ? t('jour', 'day') : t('jours', 'days')}
              min={1}
              max={90}
              value={s.interval}
              set={(interval) => edit({ interval })}
            />
          </div>
          <StartDate
            t={t}
            value={s.anchor}
            set={(anchor) => edit({ anchor })}
          />
          <Location
            ctx={ctx}
            value={s.place}
            set={(place) => edit({ place })}
          />
          <strong>{t('Durée commune', 'Workout duration')}</strong>
          <Duration value={s.duration} set={(duration) => edit({ duration })} />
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
          <div className="days">
            {s.days.map((d, i) => {
              if (s.mode === 'fixed' && (!d.minutes || p.places.length === 1))
                return null
              function update(v: Partial<Day>) {
                edit({
                  days: s.days.map((day, j) =>
                    j === i ? { ...day, ...v } : day,
                  ),
                })
              }
              if (s.mode === 'fixed')
                return (
                  <div key={i}>
                    <strong>{names[i]}</strong>
                    <Location
                      ctx={ctx}
                      value={d.place}
                      set={(place) => update({ place })}
                    />
                  </div>
                )
              return (
                <div className="day" key={i}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={!!d.minutes}
                      onChange={(e) => {
                        update({ minutes: e.target.checked ? s.duration : 0 })
                        if (active === i) show(undefined)
                      }}
                    />
                    {names[i]}
                  </label>
                  {!!d.minutes && (
                    <button
                      className="ghost"
                      aria-expanded={active === i}
                      onClick={() => show(active === i ? undefined : i)}
                    >
                      {p.places.length > 1 && (
                        <span>{p.places[d.place].name}</span>
                      )}
                      {d.minutes} min <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          {s.mode === 'custom' &&
            active != null &&
            !!s.days[active].minutes && (
              <section className="stack">
                <strong>{names[active]}</strong>
                <Duration
                  key={active}
                  value={s.days[active].minutes}
                  set={(minutes) =>
                    edit({
                      days: s.days.map((d, j) =>
                        j === active ? { ...d, minutes } : d,
                      ),
                    })
                  }
                />
                <Location
                  ctx={ctx}
                  value={s.days[active].place}
                  set={(place) =>
                    edit({
                      days: s.days.map((d, j) =>
                        j === active ? { ...d, place } : d,
                      ),
                    })
                  }
                />
              </section>
            )}
        </>
      )}
    </>
  )
}
export function WeekView(
  ctx: Context & {
    completed?: Set<string>
    past?: Record<string, Day>
  },
) {
  const { p, l, t, completed, past } = ctx,
    s = p.schedule
  const today = dateKey()
  const [week, move] = useState(0)
  const monday = offset(today, 7 * week - weekday(offset(today)))
  const locale = l ? 'en-GB' : 'fr-FR'
  return (
    <>
      <div className="pager">
        <button
          aria-label={t('Semaine précédente', 'Previous week')}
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
      <section>
        {weekdays[l].split(' ').map((name, i) => {
          const day = offset(dateKey(monday), i),
            key = dateKey(day)
          const d = key < today && past ? past[key] : planned(s, key)
          const label = name + ' ' + day.getDate()
          const info = completed?.has(key)
            ? t('Terminée', 'Done')
            : d?.minutes
              ? key < today
                ? t('Manquée', 'Missed')
                : (p.places[d.place]?.name ?? '') + ' · ' + d.minutes + ' min'
              : t('Repos', 'Rest')
          return (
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
export function Streak({ dates, t, open }: Dates & { open: () => void }) {
  const n = streak(dates, dateKey())
  return (
    <button
      className="streak"
      onClick={open}
      aria-label={t('Calendrier', 'Calendar')}
    >
      <Flame />
      {n} {n === 1 ? t('jour', 'day') : t('jours', 'days')}
    </button>
  )
}
export function Calendar({
  dates,
  t,
  past,
  l,
  open,
}: {
  past: Record<string, Day>
  l: number
  open: (day: string) => void
} & Dates) {
  const [month, move] = useState(0)
  const now = new Date(),
    first = new Date(now.getFullYear(), now.getMonth() + month, 1)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const missed = t('Manquée', 'Missed'),
    complete = t('Terminée', 'Done')
  return (
    <>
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
            <button
              key={key}
              disabled={key > dateKey()}
              onClick={() => open(key)}
              aria-label={key + (ok ? ' ' + complete : miss ? ' ' + miss : '')}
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
            </button>
          )
        })}
      </div>
      <p className="row">
        <Check />
        {complete} <X />
        {missed}
      </p>
    </>
  )
}
