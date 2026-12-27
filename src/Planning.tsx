import { generate, intensity } from './engine'
import { workoutFor } from './programs'
import type { Entry } from './storage'
import { useBack } from './navigation'
import { useState, Fragment } from 'react'
import {
  CalendarClock,
  Info,
  ChevronLeft,
  ChevronRight,
  Flame,
  Check,
  X,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react'
import {
  type Context,
  Duration,
  goals,
  loadChange,
  clock,
  Modal,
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
  upcoming,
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
function reveal(el: HTMLElement | null) {
  el?.scrollIntoView?.({ block: 'nearest' })
}
function StartDate({
  value,
  set,
  t,
}: Pick<Context, 't'> & { value: string; set: (key: string) => void }) {
  const [open, show] = useState(false)
  useBack(() => show(false), 2, open)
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
          <strong>{t('Jour', 'Day')}</strong>
          <Wheel
            min={1}
            max={last(year, month)}
            label={t('Jour', 'Day')}
            format={two}
            value={day}
            set={(d) => choose(year, month, d)}
          />
          <strong>{t('Mois', 'Month')}</strong>
          <Wheel
            min={1}
            max={12}
            label={t('Mois', 'Month')}
            format={two}
            value={month}
            set={(m) => choose(year, m, day)}
          />
          <strong>{t('Année', 'Year')}</strong>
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
  useBack(() => show(undefined), 2, active != null && s.mode === 'custom')
  return (
    <>
      <p>
        {t('Chaque durée est un maximum.', 'Each duration is a time limit.')}
      </p>
      {s.mode === 'regular' ? (
        <>
          <div className="interval">
            {t('Intervalle en jours', 'Interval in days')}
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
                <Fragment key={i}>
                  {active === i && !!d.minutes && (
                    <section className="stack day-editor" ref={reveal}>
                      <strong>{names[i]}</strong>
                      <Duration
                        value={d.minutes}
                        set={(minutes) => update({ minutes })}
                      />
                      <Location
                        ctx={ctx}
                        value={d.place}
                        set={(place) => update({ place })}
                      />
                    </section>
                  )}
                  <div className="day">
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={!!d.minutes}
                        onChange={(e) => {
                          update({ minutes: e.target.checked ? s.duration : 0 })
                          show(e.target.checked ? i : undefined)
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
                </Fragment>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
type PreviewProps = Pick<Context, 'p' | 'l' | 't'>
export function WorkoutPreview({
  p,
  t,
  l,
  day,
  date,
}: PreviewProps & { day: Day; date: string }) {
  if (!day.minutes)
    return <p>{t('Aucune séance prévue.', 'No workout scheduled.')}</p>
  const { session, track, phase, index, length } = workoutFor(p, date)
  const steps =
    date >= dateKey()
      ? generate(p, {
          ...day,
          date,
          day: weekday(offset(date)),
          zone: -1,
          intensity: intensity(p),
          avoid: [],
          free: false,
        })
      : []
  const work = steps.filter((s) => s.kind === 'work' && s.cycle === 0)
  const cycles = steps.filter((s) => s.kind === 'work' && s.slot === 0).length
  return (
    <>
      <strong>
        {t('Séance prévue', 'Planned workout')} · {day.minutes} min
      </strong>
      {p.places.length > 1 && p.places[day.place] && (
        <p>{p.places[day.place].name}</p>
      )}
      {!!work.length && (
        <div>
          <h3>{session.name}</h3>
          <small>
            {track.name} · {phase.name[l]} {index + 1}/{length} · {cycles}{' '}
            {cycles === 1 ? 'cycle' : 'cycles'}
          </small>
          {work.map((s) => (
            <div className="line" key={s.slot}>
              <span>{s.ex!.name[l]}</span>
              <span>{s.reps ? '×' + s.reps : clock(s.seconds)}</span>
            </div>
          ))}
        </div>
      )}
      {!work.length && date >= dateKey() && (
        <p>
          {t(
            'Aucune séance compatible avec tes réglages.',
            'No compatible workout with these settings.',
          )}
        </p>
      )}
    </>
  )
}

export function RestDay({ p, t, l, today }: PreviewProps & { today: string }) {
  const dates = upcoming(p.schedule, dateKey(offset(today, 1)), 7)
  const end = dateKey(offset(today, 7))
  const week = dates.filter((date) => date <= end)
  const minutes = week.reduce(
    (total, date) => total + planned(p.schedule, date).minutes,
    0,
  )
  const next = dates[0]
  return (
    <>
      <section className="hero rest-day">
        <h2>{t('Jour de repos', 'Rest day')}</h2>
        <small>{t('7 prochains jours', 'Next 7 days')}</small>
        <strong>
          {week.length}{' '}
          {week.length === 1
            ? t('séance prévue', 'planned workout')
            : t('séances prévues', 'planned workouts')}{' '}
          · {minutes} min
        </strong>
      </section>
      {next && (
        <section className="stack day-workout next-workout">
          <h2>
            <CalendarClock />
            {t('Prochaine séance', 'Next workout')}
          </h2>
          <small>
            {next === dateKey(offset(today, 1)) &&
              t('Demain · ', 'Tomorrow · ')}
            {offset(next).toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year:
                next.slice(0, 4) !== today.slice(0, 4) ? 'numeric' : undefined,
            })}
          </small>
          <WorkoutPreview
            p={p}
            t={t}
            l={l}
            date={next}
            day={planned(p.schedule, next)}
          />
        </section>
      )}
    </>
  )
}

function DayWorkout({
  ctx,
  day,
  date,
  history,
  save,
}: {
  ctx: Context
  day: Day
  date: string
  history: Entry[]
  save: (day: Day) => void
}) {
  const { p, t, l } = ctx
  const [draft, edit] = useState<Day>()
  const [deleting, ask] = useState(false)
  useBack(() => edit(undefined), 2, !!draft)
  const entries = history.filter((e) => e.date === date)
  return (
    <section
      className="stack day-workout"
      key={draft ? 'edit' : 'show'}
      ref={reveal}
    >
      <h2>
        {offset(date).toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}
      </h2>
      {entries.map((entry, i) => (
        <div key={i}>
          <strong>
            {entry.name} · {clock(entry.elapsed)}
          </strong>
          <p>
            {entry.time} · {entry.sets.length} {t('séries', 'sets')}
          </p>
        </div>
      ))}
      {draft ? (
        <>
          <strong>{t('Durée maximale', 'Time limit')}</strong>
          <Duration
            value={draft.minutes}
            set={(minutes) => edit({ ...draft, minutes })}
          />
          <Location
            ctx={ctx}
            value={draft.place}
            set={(place) => edit({ ...draft, place })}
          />
          <p>{t('Pour cette date uniquement.', 'Only for this date.')}</p>
          <div className="row">
            <button onClick={() => edit(undefined)}>
              {t('Annuler', 'Cancel')}
            </button>
            <button
              className="primary"
              onClick={() => {
                save(draft)
                edit(undefined)
              }}
            >
              {t('Sauvegarder', 'Save')}
            </button>
          </div>
        </>
      ) : (
        <>
          <WorkoutPreview p={p} t={t} l={l} day={day} date={date} />
          <button
            onClick={() =>
              edit({
                minutes: day.minutes || p.schedule.duration,
                place: p.places[day.place] ? day.place : 0,
              })
            }
          >
            {day.minutes ? <Pencil size={18} /> : <Plus />}
            {day.minutes
              ? t('Modifier la séance', 'Edit workout')
              : t('Ajouter une séance', 'Add workout')}
          </button>
          {!!day.minutes && (
            <button className="remove" onClick={() => ask(true)}>
              <Trash2 size={18} />
              {t('Supprimer la séance', 'Delete workout')}
            </button>
          )}
        </>
      )}
      {deleting && (
        <Modal
          title={t('Supprimer cette séance ?', 'Delete workout?')}
          close={() => ask(false)}
        >
          <p>
            {t(
              'Seul le planning de ce jour change. Ton historique est conservé.',
              'Only this day’s plan changes. Your history is preserved.',
            )}
          </p>
          <button onClick={() => ask(false)}>{t('Annuler', 'Cancel')}</button>
          <button
            className="danger"
            onClick={() => {
              save({ place: 0, minutes: 0 })
              ask(false)
            }}
          >
            {t('Supprimer', 'Delete')}
          </button>
        </Modal>
      )}
    </section>
  )
}
export function WeekView(
  ctx: Context & {
    completed: Set<string>
    past: Record<string, Day>
    history: Entry[]
    savePast: (past: Record<string, Day>) => void
  },
) {
  const { p, l, t, completed, past } = ctx,
    s = p.schedule
  const today = dateKey()
  const { track, length } = workoutFor(p, today)
  const [about, explain] = useState(false)
  const [week, move] = useState(0)
  const [selected, show] = useState('')
  const monday = offset(today, 7 * week - weekday(offset(today)))
  const locale = l ? 'en-GB' : 'fr-FR'
  const getDay = (key: string) =>
    key < today ? (past[key] ?? { minutes: 0, place: 0 }) : planned(s, key)
  function save(day: Day) {
    if (selected < today) ctx.savePast({ ...past, [selected]: day })
    else
      ctx.patch({
        schedule: { ...s, overrides: { ...s.overrides, [selected]: day } },
      })
  }
  useBack(() => show(''), 1, !!selected)
  function page(n: number) {
    show('')
    move(n)
  }
  return (
    <>
      <div className="track">
        <div className="row between">
          <div>
            <h2>{track.name}</h2>
            <small>
              {goals[p.goal][l]} · {length} {t('séances', 'workouts')}
            </small>
          </div>
          <button
            className="icon"
            aria-label={t('Détails du programme', 'Program details')}
            onClick={() => explain(true)}
          >
            <Info />
          </button>
        </div>
        {about && (
          <Modal title={track.name} close={() => explain(false)}>
            <p>
              {t(
                'Ces trois séances reviennent en quatre phases. Tu prends tes repères, puis les séries s’allongent. Ensuite les repos raccourcissent. La dernière phase est plus légère avant de recommencer.',
                'These three workouts repeat over four phases. Find your pace, then build up to longer sets. Next, rests get shorter. The final phase is lighter before you start again.',
              )}
            </p>
            {track.sessions.map((session) => (
              <div key={session.name}>
                <strong>{session.name}</strong>
                <p>{session.cue[l]}</p>
              </div>
            ))}
            <button onClick={() => explain(false)}>
              {t('Fermer', 'Close')}
            </button>
          </Modal>
        )}
        {!!p.progress && (
          <p>
            {t('Selon tes bilans', 'Based on your reviews')} ·{' '}
            {loadChange(t, p.progress)}
          </p>
        )}
      </div>
      <div className="pager">
        <button
          aria-label={t('Semaine précédente', 'Previous week')}
          onClick={() => page(week - 1)}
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
          onClick={() => page(week + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <section className="week">
        {weekdays[l].split(' ').map((name, i) => {
          const day = offset(dateKey(monday), i),
            key = dateKey(day)
          const d = getDay(key)
          const label = name + ' ' + day.getDate()
          const info = completed.has(key)
            ? t('Terminée', 'Done')
            : d.minutes
              ? key < today
                ? t('Manquée', 'Missed')
                : (p.places.length > 1 ? p.places[d.place].name + ' · ' : '') +
                  d.minutes +
                  ' min'
              : t('Repos', 'Rest')
          return (
            <button
              key={key}
              aria-pressed={key === selected}
              aria-current={key === today ? 'date' : undefined}
              onClick={() => show(key === selected ? '' : key)}
              className={'line ' + (key === today ? 'current' : '')}
            >
              <strong>
                {label}
                {key >= today && !!d.minutes && !completed.has(key) && (
                  <em>{workoutFor(p, key).session.name}</em>
                )}
              </strong>
              <span>{info}</span>
            </button>
          )
        })}
      </section>
      {selected && (
        <DayWorkout
          key={selected}
          ctx={ctx}
          date={selected}
          day={getDay(selected)}
          history={ctx.history}
          save={save}
        />
      )}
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
      {t('Série', 'Streak')} · {n}{' '}
      {n === 1 ? t('jour', 'day') : t('jours', 'days')}
    </button>
  )
}
export function Calendar({
  dates,
  schedule,
  t,
  past,
  l,
  open,
}: {
  past: Record<string, Day>
  schedule: Schedule
  l: number
  open: (day: string) => void
} & Dates) {
  const [month, move] = useState(0)
  const now = new Date(),
    first = new Date(now.getFullYear(), now.getMonth() + month, 1)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const future = t('À venir', 'Upcoming')
  const today = dateKey(now)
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
            miss = !ok && !!past[key]?.minutes,
            due = !ok && key >= today && !!planned(schedule, key).minutes
          return (
            <button
              key={key}
              disabled={key > today && !due}
              onClick={() => open(key)}
              aria-label={
                key +
                (ok
                  ? ' ' + complete
                  : miss
                    ? ' ' + missed
                    : due
                      ? ' ' + future
                      : '')
              }
              style={i ? {} : { gridColumnStart: weekday(first) + 1 }}
              className={
                ok
                  ? 'complete'
                  : miss
                    ? 'missed'
                    : [key === today ? 'current' : '', due ? 'planned' : '']
                        .join(' ')
                        .trim()
              }
            >
              {i + 1}
              {ok ? (
                <Check aria-label={complete} />
              ) : miss ? (
                <X aria-label={missed} />
              ) : due ? (
                <CalendarClock aria-label={future} />
              ) : null}
            </button>
          )
        })}
      </div>
      <p className="row">
        <Check />
        {complete} <X />
        {missed}
        <CalendarClock />
        {future}
      </p>
    </>
  )
}
