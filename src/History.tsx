import { ChevronRight, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ratings } from './Player'
import { zones } from './catalog'
import { dateKey, offset, upcoming, planned, slotId } from './schedule'
import { clock, Modal, loadChange, type Context } from './ui'
import { useBack } from './navigation'
import { savedName, slotName } from './programs'
import { pending, type Entry } from './storage'
function short(date: string) {
  const [y, m, d] = date.split('-')
  return [d, m, y.slice(2)].join('/')
}

type ListProps = Pick<Context, 't' | 'l'> & {
  history: Entry[]
  detail: (date: string) => void
}

function feeling(e: Entry, t: Context['t']) {
  return e.difficulty + '/5 · ' + ratings(t)[e.difficulty - 1]
}

export function Upcoming({
  p,
  l,
  t,
  history,
  detail,
}: ListProps & Pick<Context, 'p'>) {
  const today = dateKey()
  const [limit, show] = useState(3)
  const future = upcoming(p.schedule, today, limit + 2).flatMap((date) =>
    pending(planned(p.schedule, date), date, history).map((slot) => ({
      date,
      slot,
    })),
  )
  return (
    <>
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
            {p.places.length > 1 && <span>{p.places[day.place].name}</span>}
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
  )
}

export function History({
  l,
  t,
  history,
  detail,
  active,
}: ListProps & { active: boolean }) {
  const [expanded, expand] = useState(false)
  useBack(() => expand(false), 1, expanded && active)
  return (
    <>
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
          {history.length ? (
            history.map((e, i) => (
              <button className="entry" key={i} onClick={() => detail(e.date)}>
                <small>
                  {short(e.date)} · {e.time}
                </small>
                <strong>{savedName(e, l)}</strong>
                <span>
                  {t('Temps', 'Time')} · {clock(e.elapsed)}
                </span>
                <span>
                  {t('Ressenti', 'Effort')} · {feeling(e, t)}
                </span>
                <ChevronRight />
              </button>
            ))
          ) : (
            <p>{t('Aucune séance pour le moment.', 'No workouts yet.')}</p>
          )}
        </>
      )}
    </>
  )
}

export function EntryDetails({
  entry: e,
  l,
  t,
  remove,
}: Pick<Context, 'l' | 't'> & {
  entry: Entry
  remove: (entry: Entry) => void
}) {
  const [deleting, ask] = useState(false)
  const counts = new Map<string, number>()
  for (const { name } of e.sets)
    counts.set(name[l], (counts.get(name[l]) ?? 0) + 1)
  return (
    <>
      <h2>
        {e.early
          ? t('Séance écourtée', 'Shortened workout')
          : t('Séance terminée', 'Workout complete')}
      </h2>
      <dl>
        <dt>{t('Heure', 'Start')}</dt>
        <dd>{e.time}</dd>
        <dt>{t('Ressenti', 'Effort')}</dt>
        <dd>{feeling(e, t)}</dd>
        <dt>{t('Fatigue', 'Fatigue')}</dt>
        <dd>{e.fatigue ? t('Forte', 'High') : t('Normale', 'Normal')}</dd>
        <dt>{t('Douleur', 'Pain')}</dt>
        <dd>
          {e.pain.map((i) => zones[i][l]).join(', ') || t('Aucune', 'None')}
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
      <button className="remove" onClick={() => ask(true)}>
        <Trash2 size={18} />
        {t('Supprimer de l’historique', 'Delete from history')}
      </button>
      {deleting && (
        <Modal
          title={t('Supprimer cette séance ?', 'Delete this workout?')}
          close={() => ask(false)}
        >
          <strong>
            {savedName(e, l)} · {short(e.date)} · {e.time}
          </strong>
          <p>
            {t(
              'Cette suppression est définitive. Ton planning reste inchangé.',
              'This cannot be undone. Your schedule will stay the same.',
            )}
          </p>
          <button onClick={() => ask(false)}>{t('Annuler', 'Cancel')}</button>
          <button
            className="danger"
            onClick={() => {
              ask(false)
              remove(e)
            }}
          >
            {t('Supprimer', 'Delete')}
          </button>
        </Modal>
      )}
    </>
  )
}
