import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play, ArrowRight } from 'lucide-react'
import { type Run, next, done, tick } from './engine'
import { type Context, Pose, Avoid } from './ui'
import { awake, signal, enableSound } from './native'
export function clock(n: number) {
  return [Math.floor(n / 60), Math.floor(n % 60)]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
}
function Wheel({
  value,
  change,
  label,
}: {
  value: number
  change: (v: number) => void
  label: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    ref.current!.scrollTop = value * 48
  }, [])
  return (
    <div className="counter">
      <div
        className="wheel"
        aria-label={label}
        ref={ref}
        onScroll={(e) => {
          const v = Math.round(e.currentTarget.scrollTop / 48)
          if (v !== value) change(v)
        }}
      >
        {Array.from({ length: 101 }, (_, n) => (
          <button
            key={n}
            aria-pressed={n === value}
            onClick={() =>
              ref.current!.scrollTo({ top: n * 48, behavior: 'smooth' })
            }
          >
            {n}
          </button>
        ))}
      </div>
      {label}
    </div>
  )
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
  leave: () => void
  save: (res: Result) => void
}
export function Player(props: Props) {
  const { run: r, update, leave, l, t } = props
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
    manual = ex && !ex.timed,
    upcoming = r.steps.slice(r.index + 1).find((x) => x.ex)?.ex
  const remaining = r.options.minutes * 60 - r.elapsed
  const rest = t('Repos', 'Rest')
  return (
    <div className="player">
      <progress
        max={r.steps.length}
        value={r.index + Math.min(1, r.inStep / s.seconds)}
      />
      <div className="row between">
        <small>
          {r.index + 1} / {r.steps.length} · {clock(remaining)}{' '}
          {t('avant la fin', 'left')}
        </small>
        <button
          aria-label={r.paused ? t('Reprendre', 'Resume') : 'Pause'}
          onClick={() => {
            enableSound()
            update((v) => ({ ...v, paused: !v.paused }))
          }}
        >
          {r.paused ? <Play /> : <Pause />}
        </button>
      </div>
      {r.paused ? (
        <>
          <h1>Pause · {clock(r.elapsed)}</h1>
          <p>{ex?.name[l] ?? rest}</p>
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
            {t('Reprendre plus tard', 'Resume later')}
          </button>
          <button
            className="ghost"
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
        </>
      ) : (
        <>
          <button
            className="focus"
            disabled={!manual}
            onClick={() => update(next)}
          >
            <small>
              {manual
                ? t('Temps écoulé', 'Elapsed')
                : s.kind === 'warm'
                  ? t('Échauffement', 'Warm-up')
                  : s.kind === 'stretch'
                    ? t('Étirements', 'Stretch')
                    : s.kind === 'rest'
                      ? rest
                      : ex?.zone === 4
                        ? 'Tabata'
                        : t('Chrono', 'Timer')}
            </small>
            <b>
              {clock(
                manual ? r.elapsed : Math.min(remaining, s.seconds - r.inStep),
              )}
            </b>
            {ex && <Pose ex={ex} />}
            <h1>{ex?.name[l] ?? rest}</h1>
            {ex && <p>{ex.tip[l]}</p>}
            {manual && (
              <strong>
                {t('Objectif', 'Target')} · {s.reps}
              </strong>
            )}
          </button>
          {!!s.reps && (
            <Wheel
              key={r.index}
              value={r.actual[r.index]}
              change={(n) =>
                update((v) => ({
                  ...v,
                  actual: v.actual.map((a, i) => (i === r.index ? n : a)),
                }))
              }
              label={t('répétitions', 'reps')}
            />
          )}
          {manual && (
            <button className="primary" onClick={() => update(next)}>
              {t('Suivant', 'Next')}
              <ArrowRight />
            </button>
          )}
          {!ex && (
            <div className="row">
              <button className="primary" onClick={() => update(next)}>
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
          )}
          <p>
            {upcoming
              ? t('Ensuite · ', 'Next · ') + upcoming.name[l]
              : t('Dernière étape', 'Last step')}
          </p>
        </>
      )}
    </div>
  )
}
function Feedback({ run: r, update, save, t, l, p }: Props) {
  const [difficulty, diff] = useState(1),
    [fatigue, fat] = useState(0),
    [pain, hurt] = useState<number[]>([])
  const failed = r.early || r.steps.some((s, i) => r.actual[i] < s.reps)
  const change =
    failed || difficulty === 2 || fatigue || pain.length
      ? -1
      : difficulty === 0
        ? 1
        : 0
  const adjust = Math.min(3, Math.max(-3, p.progress + change)) - p.progress
  const finish = (v: number) => save({ difficulty, fatigue, pain, adjust: v })
  return (
    <div className="stack">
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
      <details>
        <summary>{t('Corriger les répétitions', 'Edit reps')}</summary>
        {r.steps.slice(0, r.completed).map(
          (s, i) =>
            s.reps > 0 && (
              <label key={i}>
                {i + 1} · {s.ex?.name[l]}
                <input
                  type="number"
                  min="0"
                  value={r.actual[i]}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const n = Math.max(0, Math.floor(+e.target.value))
                    update((v) => ({
                      ...v,
                      actual: v.actual.map((a, j) => (i === j ? n : a)),
                    }))
                  }}
                />
              </label>
            ),
        )}
      </details>
      <section>
        <strong>{t('Prochaine séance', 'Next workout')}</strong>
        <p>
          {adjust < 0
            ? t(
                'Une répétition de moins et 2 s de repos en plus par série classique.',
                'One fewer rep and 2 s more rest per standard set.',
              )
            : adjust > 0
              ? t(
                  'Une répétition de plus et 2 s de repos en moins par série classique.',
                  'One more rep and 2 s less rest per standard set.',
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
