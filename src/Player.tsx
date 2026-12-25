import { useEffect, useState } from 'react'
import { Pause } from 'lucide-react'
import { type Run, next, done, tick } from './engine'
import { type Context, Avoid } from './ui'
import { awake, signal, enableSound } from './native'
export function clock(n: number) {
  return [Math.floor(n / 60), Math.floor(n % 60)]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
}
export type Result = {
  difficulty: number
  fatigue: number
  pain: number[]
  adjust: number
}
type Props = Context & {
  run: Run
  update: (fn: (r: Run) => Run) => void
  abandon: () => void
  leave: () => void
  save: (res: Result) => void
}
export function Player(props: Props) {
  const { run: r, update, leave, l, t } = props
  const [confirm, ask] = useState(false)
  const running = !r.paused && !done(r)
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    function pulse() {
      const seconds = Math.floor((performance.now() - last) / 1000)
      if (seconds > 0) {
        last += seconds * 1000
        update((run) => tick(run, seconds))
      }
    }
    function hide() {
      if (document.hidden) {
        pulse()
        update((run) => ({ ...run, paused: true }))
      }
    }
    const id = setInterval(pulse, 200),
      release = awake()
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(id)
      release()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [running])
  useEffect(() => {
    if (r.index && !r.paused) signal()
  }, [r.index])
  if (done(r)) return <Feedback {...props} />
  const s = r.steps[r.index],
    ex = s.ex,
    upcoming = r.steps.slice(r.index + 1).find((x) => x.ex)?.ex
  const remaining = r.options.minutes * 60 - r.elapsed
  const rest = t('Repos', 'Rest')
  const cycles = r.steps.filter((x) => x.kind === 'work' && x.slot === 0).length
  const size = r.steps.filter((x) => x.kind === 'work' && x.cycle === 0).length
  const cycle = s.cycle ?? (s.kind === 'warm' ? 0 : cycles - 1)
  const fraction =
    s.kind === 'warm'
      ? 0
      : s.kind === 'stretch'
        ? cycles
        : cycle +
          ((s.slot ?? 0) +
            (s.kind === 'rest' ? 1 : Math.min(0.95, r.inStep / s.seconds))) /
            size
  if (r.paused)
    return (
      <div className="player paused">
        <h1>
          {confirm
            ? t('Abandonner la séance ?', 'Discard workout?')
            : 'Pause · ' + clock(r.elapsed)}
        </h1>
        {confirm ? (
          <>
            <p>
              {t(
                'Cette séance ne figurera pas dans ton historique.',
                'This workout will not appear in your history.',
              )}
            </p>
            <button onClick={() => ask(false)}>{t('Retour', 'Back')}</button>
            <button onClick={props.abandon}>
              {t('Confirmer l’abandon', 'Discard workout')}
            </button>
          </>
        ) : (
          <>
            <button
              className="primary"
              onClick={() => {
                enableSound()
                update((v) => ({ ...v, paused: false }))
              }}
            >
              {t('Reprendre', 'Resume')}
            </button>
            <button onClick={leave}>
              {t('Reprendre plus tard aujourd’hui', 'Resume later today')}
            </button>
            <button
              onClick={() =>
                update((v) => ({
                  ...v,
                  early: true,
                  completed: v.index,
                  index: v.steps.length,
                }))
              }
            >
              {t('Arrêter et faire le bilan', 'Stop and review')}
            </button>
            <button className="ghost" onClick={() => ask(true)}>
              {t('Abandonner la séance', 'Discard workout')}
            </button>
          </>
        )}
      </div>
    )
  const manual = s.kind === 'work' && !ex?.timed
  return (
    <div className="player">
      <div className="pills" style={{ gap: 'min(4px, ' + 30 / cycles + '%)' }}>
        {Array.from({ length: cycles }, (_, i) => (
          <i key={i}>
            <span
              style={{
                transform:
                  'scaleX(' + Math.max(0, Math.min(1, fraction - i)) + ')',
              }}
            />
          </i>
        ))}
      </div>
      <div className="row between">
        <small>
          {s.kind === 'warm'
            ? t('Échauffement', 'Warm-up')
            : s.kind === 'stretch'
              ? t('Étirements', 'Stretch')
              : 'Cycle ' +
                (cycle + 1) +
                ' / ' +
                cycles +
                ' · ' +
                t('Exercice ', 'Exercise ') +
                ((s.slot ?? 0) + 1) +
                ' / ' +
                size}
        </small>
        <button
          aria-label="Pause"
          onClick={() => update((v) => ({ ...v, paused: true }))}
        >
          <Pause />
        </button>
      </div>
      {r.countdown ? (
        <div className="focus">
          <small>{t('Départ dans', 'Starting in')}</small>
          <b>{r.countdown}</b>
        </div>
      ) : (
        <>
          <button
            className="focus"
            disabled={s.kind !== 'work'}
            aria-label={
              s.kind === 'work'
                ? t('Valider cet exercice', 'Complete exercise')
                : undefined
            }
            onClick={() => update(next)}
          >
            <b>{clock(s.kind === 'rest' ? s.seconds - r.inStep : r.inStep)}</b>
            {ex && <strong>{manual ? s.reps + ' ×' : s.seconds + ' s'}</strong>}
            <h1>{ex?.name[l] ?? rest}</h1>
            {ex && <p>{ex.tip[l]}</p>}
            {s.kind === 'work' && (
              <p>
                {t('Touche le centre pour valider', 'Tap the centre to finish')}
              </p>
            )}
          </button>
          <p>
            {upcoming
              ? t('Ensuite · ', 'Next · ') + upcoming.name[l]
              : t('Dernière étape', 'Last step')}
          </p>
          {s.kind === 'rest' ? (
            <div className="row">
              <button onClick={() => update(next)}>
                {t('Passer', 'Skip')}
              </button>
              <button
                disabled={remaining < s.seconds - r.inStep + 10}
                onClick={() =>
                  update((v) => ({
                    ...v,
                    steps: v.steps.map((step, i) =>
                      i === v.index
                        ? { ...step, seconds: step.seconds + 10 }
                        : step,
                    ),
                  }))
                }
              >
                +10 s
              </button>
            </div>
          ) : (
            <button
              className="ghost"
              onClick={() =>
                update((v) => next({ ...v, skipped: [...v.skipped, v.index] }))
              }
            >
              {s.kind === 'work'
                ? t('Passer cet exercice', 'Skip this exercise')
                : t('Passer', 'Skip')}
            </button>
          )}
        </>
      )}
    </div>
  )
}
function Feedback({ run: r, update, save, t, l, p }: Props) {
  const [difficulty, diff] = useState(1),
    [fatigue, fat] = useState(0),
    [pain, hurt] = useState<number[]>([])
  const failed =
    r.early ||
    r.steps.some((s, i) => s.kind === 'work' && r.skipped.includes(i))
  const change =
    failed || difficulty === 2 || fatigue || pain.length
      ? -1
      : difficulty === 0
        ? 1
        : 0
  const adjust = Math.min(3, Math.max(-3, p.progress + change)) - p.progress
  const finish = (v: number) => save({ difficulty, fatigue, pain, adjust: v })
  return (
    <div className="stack content">
      {r.paused && r.completed !== undefined && (
        <button
          onClick={() =>
            update((v) => ({
              ...v,
              index: v.completed!,
              completed: undefined,
              early: false,
              paused: false,
            }))
          }
        >
          {t('Reprendre la séance', 'Resume workout')}
        </button>
      )}
      <small>
        {clock(r.elapsed)} ·{' '}
        {r.early
          ? t('Séance écourtée', 'Shortened workout')
          : t('Séance terminée', 'Workout complete')}
      </small>
      <h1>{t('Ton ressenti', 'How did it feel?')}</h1>
      {[
        [
          t('Difficulté', 'Difficulty'),
          t('Facile', 'Easy'),
          t('Juste', 'Right'),
          t('Dur', 'Hard'),
        ],
        [t('Fatigue', 'Fatigue'), t('Normale', 'Normal'), t('Forte', 'High')],
      ].map(([label, ...choices], j) => (
        <div key={j}>
          <h3>{label}</h3>
          <div className="row">
            {choices.map((x, i) => (
              <button
                key={x}
                aria-pressed={(j ? fatigue : difficulty) === i}
                onClick={() => (j ? fat(i) : diff(i))}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      ))}
      <h3>{t('Douleur ou blessure ?', 'Pain or injury?')}</h3>
      <p>
        {t(
          'Sélectionne les zones à exclure des prochaines séances ou laisse vide.',
          'Select areas to exclude from future workouts or leave blank.',
        )}
      </p>
      <Avoid l={l} value={pain} set={hurt} />
      <section>
        <strong>{t('Prochaine séance', 'Next workout')}</strong>
        <p>
          {adjust < 0
            ? t(
                'Objectifs réduits et 2 s de repos en plus par série.',
                'Lower targets and 2 s more rest per standard set.',
              )
            : adjust > 0
              ? t(
                  'Objectifs relevés et 2 s de repos en moins par série.',
                  'Higher targets and 2 s less rest per standard set.',
                )
              : t('Même intensité.', 'Same intensity.')}
        </p>
      </section>
      <button className="primary" onClick={() => finish(adjust)}>
        {adjust
          ? t('Valider l’adaptation', 'Apply change')
          : t('Terminer', 'Finish')}
      </button>
      {!!adjust && (
        <button onClick={() => finish(0)}>
          {t('Garder l’intensité', 'Keep intensity')}
        </button>
      )}
    </div>
  )
}
