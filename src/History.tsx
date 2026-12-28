import { ChevronRight, Trash2 } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Calendar, WorkoutPreview, WorkoutRow } from './Planning'
import { ratings } from './Player'
import { zones } from './catalog'
import {
  dateKey,
  offset,
  upcoming,
  planned,
  slotId,
  type Slot,
} from './schedule'
import { Segments, clock, Modal, loadChange, type Context } from './ui'
import { useBack } from './navigation'
import { savedName, slotName } from './programs'
import { pending, type Entry, type Data } from './storage'
function short(date: string) {
  const [y, m, d] = date.split('-')
  return [d, m, y.slice(2)].join('/')
}
export function History({
  t,
  l,
  p,
  history,
  past,
  dates,
  day,
  detail,
  launch,
  remove,
}: Pick<Context, 't' | 'l' | 'p'> &
  Pick<Data, 'past' | 'history'> & {
    dates: Set<string>
    remove: (entry: Entry) => void
    day: string
    detail: (s: string) => void
    launch?: (slot: Slot) => void
  }) {
  const today = dateKey()
  const [deleting, ask] = useState<Entry>()
  const [calendar, view] = useState(true)
  const [expanded, expand] = useState(false)
  useBack(() => expand(false), 1, expanded && !day)
  const [limit, show] = useState(3)
  const future = calendar
    ? []
    : upcoming(p.schedule, today, limit + 2).flatMap((date) =>
        pending(planned(p.schedule, date), date, history).map((slot) => ({
          date,
          slot,
        })),
      )
  const selected = day >= today ? planned(p.schedule, day) : past[day]
  const todo = selected ? pending(selected, day, history) : []
  const list = t('Mon historique', 'My history'),
    grid = t('Calendrier', 'Calendar')
  const feeling = (e: Entry) =>
    e.difficulty + '/5 · ' + ratings(t)[e.difficulty - 1]
  const entries = history.filter((e) => e.date === day)
  return (
    <>
      <div hidden={!!day} className="stack">
        <h1>{t('Séances', 'Workouts')}</h1>
        <Segments
          items={[grid, t('Liste', 'List')]}
          value={calendar ? 0 : 1}
          set={(i) => {
            view(i === 0)
            expand(false)
          }}
        />
        {calendar ? (
          <Calendar
            schedule={p.schedule}
            history={history}
            dates={dates}
            t={t}
            past={past}
            l={l}
            open={detail}
          />
        ) : (
          <>
            <h2>{t('À venir', 'Upcoming')}</h2>
            {future.slice(0, limit).map(({ date, slot: day }) => {
              return (
                <button
                  key={date + slotId(day)}
                  className="entry upcoming-workout"
                  onClick={() => detail(date)}
                >
                  <small>
                    {date === dateKey(offset(today, 1)) &&
                      t('Demain · ', 'Tomorrow · ')}
                    {offset(date).toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </small>
                  <strong>
                    {slotName(p, date, day, l)} · {day.minutes} min
                  </strong>
                  {p.places.length > 1 && (
                    <span>{p.places[day.place].name}</span>
                  )}
                  <ChevronRight />
                </button>
              )
            })}
            {!future.length && (
              <p>{t('Aucune séance prévue.', 'No workout scheduled.')}</p>
            )}
            {future.length > limit && (
              <button onClick={() => show(limit + 5)}>
                {t('Voir plus de séances', 'Show more workouts')}
              </button>
            )}
          </>
        )}
        <button
          className="history-toggle between"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {t('Historique', 'History')}
          <ChevronRight size={18} />
        </button>
        {expanded && (
          <>
            <h2>{list}</h2>
            {history.length ? (
              history.map((e, i) => (
                <button
                  className="entry"
                  key={i}
                  onClick={() => detail(e.date)}
                >
                  <small>
                    {short(e.date)} · {e.time}
                  </small>
                  <strong>{savedName(e, l)}</strong>
                  <span>
                    {t('Temps', 'Time')} · {clock(e.elapsed)}
                  </span>
                  <span>
                    {t('Ressenti', 'Effort')} · {feeling(e)}
                  </span>
                  <ChevronRight />
                </button>
              ))
            ) : (
              <p>{t('Aucune séance pour le moment.', 'No workouts yet.')}</p>
            )}
          </>
        )}
      </div>
      {day && (
        <>
          <h1>{short(day)}</h1>
          {!!todo.length && (
            <section className="stack day-workout">
              {todo.map((slot) => (
                <Fragment key={slotId(slot)}>
                  <WorkoutRow
                    name={slotName(p, day, slot, l)}
                    duration={slot.minutes + ' min'}
                  >
                    {day < today ? (
                      <p>{t('Séance manquée', 'Missed workout')}</p>
                    ) : (
                      <WorkoutPreview p={p} t={t} l={l} day={slot} date={day} />
                    )}
                  </WorkoutRow>
                  {day === today && launch && (
                    <button className="primary" onClick={() => launch(slot)}>
                      {t('Préparer la séance', 'Prepare workout')}
                    </button>
                  )}
                </Fragment>
              ))}
            </section>
          )}
          {!todo.length && !entries.length && (
            <p>{t('Aucune séance ce jour.', 'No workout this day.')}</p>
          )}
          {entries.map((e, i) => {
            const counts = new Map<string, number>()
            for (const { name } of e.sets)
              counts.set(name[l], (counts.get(name[l]) ?? 0) + 1)
            return (
              <WorkoutRow
                key={e.name + e.time + i}
                name={savedName(e, l)}
                duration={clock(e.elapsed)}
              >
                <h2>
                  {e.early
                    ? t('Séance écourtée', 'Shortened workout')
                    : t('Séance terminée', 'Workout complete')}
                </h2>
                <dl>
                  <dt>{t('Programme', 'Program')}</dt>
                  <dd>{savedName(e, l)}</dd>
                  <dt>{t('Heure', 'Start')}</dt>
                  <dd>{e.time}</dd>
                  <dt>{t('Temps', 'Time')}</dt>
                  <dd>{clock(e.elapsed)}</dd>
                  <dt>{t('Ressenti', 'Effort')}</dt>
                  <dd>{feeling(e)}</dd>
                  <dt>{t('Fatigue', 'Fatigue')}</dt>
                  <dd>
                    {e.fatigue ? t('Forte', 'High') : t('Normale', 'Normal')}
                  </dd>
                  <dt>{t('Douleur', 'Pain')}</dt>
                  <dd>
                    {e.pain.map((i) => zones[i][l]).join(', ') ||
                      t('Aucune', 'None')}
                  </dd>
                </dl>
                {e.record && (
                  <p>
                    {t('Test', 'Test')} · {e.record.reps} {t('rép.', 'reps')} /{' '}
                    {e.record.seconds} s
                  </p>
                )}
                {!!e.adjust && (
                  <p>
                    {t('Adaptation appliquée', 'Adjustment applied')} ·{' '}
                    {loadChange(t, e.adjust)}
                  </p>
                )}
                <strong>
                  {t('Séries validées', 'Completed sets')} · {e.sets.length}
                </strong>
                {Array.from(counts, ([name, n]) => (
                  <p key={name}>
                    {name} · ×{n}
                  </p>
                ))}
                <button className="remove" onClick={() => ask(e)}>
                  <Trash2 size={18} />
                  {t('Supprimer de l’historique', 'Delete from history')}
                </button>
              </WorkoutRow>
            )
          })}
          {deleting && (
            <Modal
              title={t('Supprimer cette séance ?', 'Delete this workout?')}
              close={() => ask(undefined)}
            >
              <strong>
                {savedName(deleting, l)} · {short(deleting.date)} ·{' '}
                {deleting.time}
              </strong>
              <p>
                {t(
                  'Cette suppression est définitive. Ton planning reste inchangé.',
                  'This cannot be undone. Your schedule will stay the same.',
                )}
              </p>
              <button onClick={() => ask(undefined)}>
                {t('Annuler', 'Cancel')}
              </button>
              <button
                className="danger"
                onClick={() => {
                  remove(deleting)
                  ask(undefined)
                  if (entries.length === 1) detail('')
                }}
              >
                {t('Supprimer', 'Delete')}
              </button>
            </Modal>
          )}
        </>
      )}
    </>
  )
}
