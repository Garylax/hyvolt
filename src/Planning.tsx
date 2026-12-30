import { History, EntryDetails } from './History'
import { ProgramSessions } from './ProgramSessions'
import { generate, optionsFor } from './engine'
import {
  goals,
  defaultTrackId,
  trackById,
  workoutFor,
  tracks,
  slotName,
  savedName,
} from './programs'
import { circuitPlan, type Program } from './circuit'
import { pending, type Entry } from './storage'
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
  loadChange,
  clock,
  Modal,
  Multi,
  Select,
  Segments,
  Wheel,
  weekdays,
  two,
} from './ui'
import {
  type Day,
  type Slot,
  sessions,
  asDay,
  slotId,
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
function WorkoutPreview({
  p,
  t,
  l,
  day,
  date,
}: PreviewProps & { day: Slot; date: string }) {
  if (date < dateKey()) return <p>{t('Séance manquée', 'Missed workout')}</p>
  const { phase, index, length } = workoutFor(p, date, day)
  const options = optionsFor(p, date, day)
  const program = day.program
  const steps = program
    ? circuitPlan(
        { ...p, warm: program.warm, stretch: program.stretch },
        options,
        program,
      ).steps
    : generate(p, options)
  const work = steps.filter((s) => s.kind === 'work' && s.cycle === 0)
  const cycles = steps.filter((s) => s.kind === 'work' && s.slot === 0).length
  return (
    <>
      {p.places.length > 1 && p.places[day.place] && (
        <p>{p.places[day.place].name}</p>
      )}
      {!!work.length && (
        <div>
          <small>
            {!program && (
              <>
                {phase.name[l]} {index + 1}/{length} ·{' '}
              </>
            )}
            {cycles} {cycles === 1 ? 'cycle' : 'cycles'}
          </small>
          {work.map((s) => (
            <div className="line" key={s.slot}>
              <span>{s.ex!.name[l]}</span>
              <span>{s.reps ? '×' + s.reps : clock(s.seconds)}</span>
            </div>
          ))}
        </div>
      )}
      {!work.length && (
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

export function RestDay({
  p,
  t,
  l,
  today,
  open,
}: PreviewProps & { today: string; open: (date: string) => void }) {
  const tomorrow = dateKey(offset(today, 1))
  const dates = upcoming(p.schedule, tomorrow, 7)
  const end = dateKey(offset(today, 7))
  const week = dates
    .filter((date) => date <= end)
    .flatMap((date) => sessions(planned(p.schedule, date)))
  const minutes = week.reduce((total, slot) => total + slot.minutes, 0)
  const next = dates[0]
  const slot = next && planned(p.schedule, next)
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
      {slot && (
        <button className="stack next-workout" onClick={() => open(next)}>
          <span className="row">
            <CalendarClock />
            {t('Prochaine séance', 'Next workout')}
            <ChevronRight size={18} />
          </span>
          <strong>{slotName(p, next, slot, l)}</strong>
          <small>
            <time dateTime={next}>
              {next === tomorrow
                ? t('Demain', 'Tomorrow')
                : offset(next).toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year:
                      next.slice(0, 4) !== today.slice(0, 4)
                        ? 'numeric'
                        : undefined,
                  })}
            </time>{' '}
            · {slot.minutes} min
          </small>
        </button>
      )}
    </>
  )
}

export function ScheduledRows({
  p,
  l,
  t,
  date,
  slots,
  prepare,
}: PreviewProps & {
  date: string
  slots: Slot[]
  prepare: (slot: Slot) => React.ReactNode
}) {
  const byGoal = new Map<number, Slot[]>()
  for (const slot of slots) {
    const id = slot.trackId ?? defaultTrackId(p)
    const goal = slot.program ? -1 : trackById.get(id)!.goal
    const group = byGoal.get(goal) ?? []
    group.push(slot)
    byGoal.set(goal, group)
  }
  return [...byGoal].map(([goal, group]) => (
    <Fragment key={goal}>
      <small>
        {goals[goal]?.name[l] ?? t('Mes programmes', 'My programs')}
      </small>
      {group.map((slot) => (
        <WorkoutRow
          key={date + slotId(slot)}
          name={slotName(p, date, slot, l)}
          duration={slot.minutes + ' min'}
        >
          <WorkoutPreview p={p} t={t} l={l} date={date} day={slot} />
          {prepare(slot)}
        </WorkoutRow>
      ))}
    </Fragment>
  ))
}

function WorkoutRow({
  name,
  duration,
  children,
}: {
  name: string
  duration: string
  children: React.ReactNode
}) {
  const [open, toggle] = useState(false)
  return (
    <div className="workout-row">
      <button
        className="between"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <span>{name}</span>
        <span>{duration}</span>
        <ChevronRight size={18} />
      </button>
      {open && <div className="stack workout-body">{children}</div>}
    </div>
  )
}

function trackGroups(l: number) {
  return tracks.map((track) => goals[track.goal].name[l])
}

function DayWorkout({
  ctx,
  day,
  date,
  history,
  remove,
  save,
  programs,
  launch,
}: {
  ctx: Context
  day: Day
  date: string
  history: Entry[]
  remove: (entry: Entry) => void
  programs: Program[]
  launch?: (s: Slot) => void
  save: (day: Day) => void
}) {
  const { p, t, l } = ctx
  const [draft, edit] = useState<Slot>()
  const [deleting, ask] = useState<Slot>()
  useBack(() => edit(undefined), 2, !!draft)
  const entries = history.filter((e) => e.date === date)
  const slots = sessions(day)
  const todo = pending(day, date, entries)
  const choices = [...programs]
  if (draft?.program && !choices.includes(draft.program)) {
    // A scheduled copy stays usable even after its template is deleted.
    const copy = draft.program
    const index = choices.findIndex((x) => x.name === copy.name)
    if (index === -1) choices.unshift(copy)
    else choices[index] = copy
  }
  const current = draft?.program
    ? tracks.length + choices.indexOf(draft.program) + 1
    : tracks.findIndex((x) => x.id === draft?.trackId) + 1
  return (
    <section className="stack day-workout" key={draft ? 'edit' : 'show'}>
      {draft ? (
        <>
          <Select
            label={t('Programme', 'Program')}
            items={[
              t('Mon programme', 'My plan') +
                ' · ' +
                workoutFor(p).track.name[l],
              ...tracks.map((x) => x.name[l]),
              ...choices.map((x) => x.name),
            ]}
            groups={[
              '',
              ...trackGroups(l),
              ...choices.map(() => t('Mes programmes', 'My programs')),
            ]}
            value={current}
            set={(i) => {
              const track = tracks[i - 1]
              const program = choices[i - tracks.length - 1]
              edit({
                ...draft,
                trackId: track?.id,
                program,
                minutes:
                  program?.minutes ?? track?.minutes ?? p.schedule.duration,
                place: program
                  ? Math.max(
                      0,
                      p.places.findIndex((x) => x.name === program.location),
                    )
                  : draft.place,
              })
            }}
          />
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
                const existing = slots.findIndex(
                  (x) => slotId(x) === slotId(draft),
                )
                if (existing < 0) slots.push(draft)
                else slots[existing] = draft
                save(asDay(slots))
                edit(undefined)
              }}
            >
              {t('Sauvegarder', 'Save')}
            </button>
          </div>
        </>
      ) : (
        <>
          {entries.map((entry, i) => (
            <WorkoutRow
              key={entry.time + entry.name + i}
              name={savedName(entry, l)}
              duration={clock(entry.elapsed)}
            >
              <EntryDetails l={l} t={t} entry={entry} remove={remove} />
            </WorkoutRow>
          ))}
          {!entries.length && !todo.length && (
            <p>{t('Aucune séance prévue.', 'No workout scheduled.')}</p>
          )}
          {todo.map((slot) => (
            <WorkoutRow
              key={slotId(slot)}
              name={slotName(p, date, slot, l)}
              duration={slot.minutes + ' min'}
            >
              <WorkoutPreview p={p} t={t} l={l} day={slot} date={date} />
              {launch && date === dateKey() && (
                <button className="primary" onClick={() => launch(slot)}>
                  {t('Préparer ma séance', 'Prepare workout')}
                </button>
              )}
              <button
                onClick={() =>
                  edit({
                    ...slot,
                    place: p.places[slot.place] ? slot.place : 0,
                  })
                }
              >
                <Pencil size={18} />
                {t('Modifier la séance', 'Edit workout')}
              </button>
              <button className="remove" onClick={() => ask(slot)}>
                <Trash2 size={18} />
                {t('Supprimer la séance', 'Delete workout')}
              </button>
            </WorkoutRow>
          ))}
          <button
            onClick={() =>
              edit({
                id: crypto.getRandomValues(new Uint32Array(3)).join('-'),
                place: 0,
                minutes: p.schedule.duration,
              })
            }
          >
            <Plus />
            {t('Ajouter une séance', 'Add workout')}
          </button>
        </>
      )}
      {deleting && (
        <Modal
          title={t('Supprimer cette séance ?', 'Delete workout?')}
          close={() => ask(undefined)}
        >
          <strong>
            {slotName(p, date, deleting, l)} · {deleting.minutes} min
          </strong>
          <p>
            {t(
              'Seul le planning de ce jour change. Ton historique est conservé.',
              'Only this day’s plan changes. Your history is preserved.',
            )}
          </p>
          <button onClick={() => ask(undefined)}>
            {t('Annuler', 'Cancel')}
          </button>
          <button
            className="danger"
            onClick={() => {
              save(asDay(slots.filter((s) => slotId(s) !== slotId(deleting))))
              ask(undefined)
            }}
          >
            {t('Supprimer', 'Delete')}
          </button>
        </Modal>
      )}
    </section>
  )
}
const views = ['week', 'calendar'] as const
export type PlanView = (typeof views)[number]
type Agenda = Context & {
  dates: Set<string>
  past: Record<string, Day>
  history: Entry[]
  detail: (date: string) => void
}

export function ProgramView(
  ctx: Agenda & {
    view: PlanView
    setView: (view: PlanView) => void
    day: string
    programs: Program[]
    launch?: (slot: Slot) => void
    savePast: (past: Record<string, Day>) => void
    remove: (entry: Entry) => void
    editSchedule: () => void
  },
) {
  const { p, l, t, day, view, detail, past, history } = ctx
  const schedule = p.schedule
  const today = dateKey()
  function save(value: Day) {
    if (day < today) ctx.savePast({ ...past, [day]: value })
    else
      ctx.patch({
        schedule: {
          ...schedule,
          overrides: { ...schedule.overrides, [day]: value },
        },
      })
  }
  return (
    <>
      <div hidden={!!day} className="stack">
        <h1>{t('Programme', 'Plan')}</h1>
        <Segments
          items={[t('Semaine', 'Week'), t('Calendrier', 'Calendar')]}
          value={views.indexOf(view)}
          set={(i) => ctx.setView(views[i])}
        />
        {view === 'week' ? (
          <WeekView {...ctx} />
        ) : (
          <Calendar
            t={t}
            l={l}
            schedule={schedule}
            dates={ctx.dates}
            history={history}
            past={past}
            initialDay={day}
            open={detail}
          />
        )}
        <History key={view} {...ctx} active={!day} />
      </div>
      {day && (
        <>
          <h1>
            {offset(day).toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </h1>
          <DayWorkout
            key={day}
            ctx={ctx}
            date={day}
            day={
              day < today
                ? (past[day] ?? { minutes: 0, place: 0 })
                : planned(schedule, day)
            }
            history={history}
            save={save}
            programs={ctx.programs}
            launch={ctx.launch}
            remove={(entry) => {
              ctx.remove(entry)
              if (!history.some((e) => e !== entry && e.date === day))
                detail('')
            }}
          />
        </>
      )}
    </>
  )
}

function WeekView(ctx: Agenda & { editSchedule: () => void }) {
  const { p, l, t, dates, past } = ctx
  const today = dateKey()
  const { track, length } = workoutFor(p, today)
  const [about, explain] = useState(false)
  const [week, move] = useState(0)
  const monday = offset(today, 7 * week - weekday(offset(today)))
  const locale = l ? 'en-GB' : 'fr-FR'
  return (
    <>
      <div className="track">
        <div className="row between">
          <Select
            label={t('Programme principal', 'Main program')}
            items={tracks.map((x) => x.name[l])}
            groups={trackGroups(l)}
            value={tracks.indexOf(track)}
            set={(i) => ctx.patch({ trackId: tracks[i].id })}
          />
          <button
            className="icon"
            aria-label={t('Détails du programme', 'Program details')}
            onClick={() => explain(true)}
          >
            <Info />
          </button>
        </div>
        <small>
          {goals[track.goal].name[l]} · {length} {t('séances', 'workouts')}
        </small>
        <p>{track.theme[l]}</p>
        {about && (
          <Modal title={track.name[l]} close={() => explain(false)}>
            <p>{track.description[l]}</p>
            <ProgramSessions p={p} l={l} t={t} track={track} />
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
      <section className="week">
        {weekdays[l].split(' ').map((name, i) => {
          const day = offset(dateKey(monday), i),
            key = dateKey(day)
          const d =
            key < today
              ? (past[key] ?? { minutes: 0, place: 0 })
              : planned(p.schedule, key)
          const label = name + ' ' + day.getDate()
          const todo = pending(d, key, ctx.history)
          const info = todo.length
            ? key < today
              ? t('Manquée', 'Missed')
              : (todo.length === 1 && p.places.length > 1
                  ? p.places[todo[0].place].name + ' · '
                  : '') +
                todo.reduce((n, s) => n + s.minutes, 0) +
                ' min'
            : dates.has(key)
              ? t('Terminée', 'Done')
              : t('Repos', 'Rest')
          return (
            <button
              key={key}
              aria-current={key === today ? 'date' : undefined}
              onClick={() => ctx.detail(key)}
              className={'line ' + (key === today ? 'current' : '')}
            >
              <strong>
                {label}
                {key >= today && !!todo.length && (
                  <em>
                    {todo.length === 1
                      ? slotName(p, key, todo[0], l, track.id)
                      : todo.length + t(' séances', ' workouts')}
                  </em>
                )}
              </strong>
              <span>{info}</span>
            </button>
          )
        })}
      </section>
      <button onClick={ctx.editSchedule}>
        {t('Modifier mon rythme', 'Edit schedule')}
      </button>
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
      {t(n > 1 ? 'jours' : 'jour', n === 1 ? 'day' : 'days')}
    </button>
  )
}
function Calendar({
  initialDay,
  dates,
  history,
  schedule,
  t,
  past,
  l,
  open,
}: {
  past: Record<string, Day>
  history: Entry[]
  schedule: Schedule
  l: number
  initialDay: string
  open: (day: string) => void
} & Dates) {
  const now = new Date()
  const [month, move] = useState(() => {
    if (!initialDay) return 0
    const date = offset(initialDay)
    return (
      (date.getFullYear() - now.getFullYear()) * 12 +
      date.getMonth() -
      now.getMonth()
    )
  })
  const first = new Date(now.getFullYear(), now.getMonth() + month, 1)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const future = t('Prévue', 'Planned')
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
          const ok = dates.has(key)
          const day = key < today ? past[key] : planned(schedule, key)
          const remaining = day && pending(day, key, history).length
          const miss = !!remaining && key < today
          const due = !!remaining && key >= today
          return (
            <button
              key={key}
              onClick={() => open(key)}
              aria-label={[key, ok && complete, miss && missed, due && future]
                .filter(Boolean)
                .join(' ')}
              style={i ? {} : { gridColumnStart: weekday(first) + 1 }}
              className={[
                ok && 'complete',
                !ok && miss && 'missed',
                key === today && 'current',
                due && 'planned',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {i + 1}
              {ok && <Check aria-label={complete} />}
              {miss && <X aria-label={missed} />}
              {due && <CalendarClock aria-label={future} />}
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
