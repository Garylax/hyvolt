import { optionsFor, pool } from './engine'
import { movements, type Track } from './programs'
import { dateKey } from './schedule'
import type { Context } from './ui'

export function ProgramSessions({
  track,
  p,
  l,
  t,
  selected,
  choose,
}: Pick<Context, 'p' | 'l' | 't'> & {
  track: Track
  selected?: number
  choose?: (index: number) => void
}) {
  // Match the location and exercise variants used when opening preparation.
  const options = optionsFor(p, dateKey(), {
    minutes: track.minutes,
    trackId: track.id,
    place: 0,
  })
  const allowed = pool(p, options)
  return (
    <div className="program-sessions">
      {track.sessions.map((session, index) => {
        const exercises = movements(session, allowed)
        const content = (
          <>
            <strong>{session.name[l]}</strong>
            <span>
              {exercises.map((ex) => ex.name[l]).join(' · ') ||
                t('Aucun exercice compatible', 'No compatible exercises')}
            </span>
          </>
        )
        return choose ? (
          <button
            key={index}
            aria-pressed={index === selected}
            onClick={() => choose(index)}
          >
            {content}
          </button>
        ) : (
          <div key={index}>{content}</div>
        )
      })}
    </div>
  )
}
