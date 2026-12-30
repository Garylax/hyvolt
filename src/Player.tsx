import { savedName, savedTrack } from './programs'
import type { Entry } from './storage'
import { exerciseKey } from './circuit'
import { useBack } from './navigation'
import { RestDays } from './Injuries'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Pause,
  Pointer,
  Timer,
  Layers,
  Dumbbell,
} from 'lucide-react'
import { type Run, countdownFor, adaptation, next, done, tick } from './engine'
import {
  type Context,
  PageHeader,
  Avoid,
  Switch,
  Segments,
  clock,
  loadChange,
} from './ui'
import { awake, signal, enableSound } from './native'
import { ExerciseAnimation } from './animations'
export type Result = {
  difficulty: number
  fatigue: number
  restDays?: number
  pain: number[]
  record?: { key: string; reps: number; seconds: number }
  adjust: number
}
type Props = Context & {
  history: Entry[]
  sounds: boolean
  run: Run
  blocked: boolean
  update: (fn: (r: Run) => Run) => void
  abandon: () => void
  leave: () => void
  save: (res: Result) => void
}
export function Player(props: Props) {
  const { run: r, update, leave, l, t } = props
  const [confirm, ask] = useState(false)
  const countdown = countdownFor(r)
  const last = useRef(0)
  const running = !r.paused && !done(r)
  useEffect(() => {
    if (!running) return
    last.current = performance.now()
    function pulse() {
      const seconds = Math.floor((performance.now() - last.current) / 1000)
      if (seconds > 0) {
        last.current += seconds * 1000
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
  const previous = useRef({ index: r.index, countdown })
  useEffect(() => {
    const changed = previous.current.index !== r.index
    const starting = previous.current.countdown > 0 && !countdown
    previous.current = { index: r.index, countdown }
    if (r.paused) return
    if (countdown && !done(r)) return signal('count', props.sounds)
    if (starting && !done(r)) return signal('start', props.sounds)
    if (changed) return signal('transition', props.sounds)
  }, [r.index, countdown, r.paused, props.sounds])
  function advance(skip = false) {
    last.current = performance.now()
    update((v) => next(skip ? { ...v, skipped: [...v.skipped, v.index] } : v))
  }
  useBack(() => {
    if (confirm) ask(false)
    else if (running) update((v) => ({ ...v, paused: true }))
    else leave()
  })
  if (done(r)) return <Feedback {...props} />
  const s = r.steps[r.index],
    ex = s.ex,
    upcoming = r.steps.slice(r.index + 1).find((x) => x.kind !== 'rest')
  function phase(step: typeof s) {
    return step.kind === 'warm'
      ? t('Échauffement', 'Warm-up')
      : step.kind === 'stretch'
        ? t('Étirements', 'Stretching')
        : (step.ex?.name[l] ?? t('Repos', 'Rest'))
  }
  const remaining = r.options.minutes * 60 - r.elapsed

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
        <PageHeader
          t={t}
          title={
            confirm
              ? t('Abandonner la séance ?', 'Discard workout?')
              : 'Pause · ' + clock(r.elapsed)
          }
          back={confirm ? () => ask(false) : leave}
        />
        {confirm ? (
          <>
            <p>
              {t(
                'Cette séance ne figurera pas dans ton historique.',
                'This workout will not appear in your history.',
              )}
            </p>
            <button onClick={props.abandon}>
              {t('Confirmer l’abandon', 'Discard workout')}
            </button>
          </>
        ) : (
          <>
            {props.blocked ? (
              <p role="alert">
                {t(
                  'La suite de la séance sollicite une zone actuellement au repos.',
                  'This workout includes exercises for an area you are resting.',
                )}
              </p>
            ) : (
              <button
                className="primary"
                onClick={() => {
                  if (props.sounds) enableSound()
                  update((v) => ({ ...v, paused: false }))
                }}
              >
                {t('Reprendre', 'Resume')}
              </button>
            )}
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
  const manual = s.reps > 0
  const nextCycle =
    s.kind === 'rest' && upcoming?.cycle != null && upcoming.cycle > cycle
  const entering =
    s.kind === 'work' && s.slot === 0 && cycle > 0 && r.inStep < 3
  return (
    <div className="player">
      <header>
        <div className="elapsed">
          <Timer size={21} aria-label={t('Temps total', 'Elapsed time')} />
          <b>{clock(r.elapsed)}</b>
        </div>
        <button
          className="icon"
          aria-label="Pause"
          onClick={() => update((v) => ({ ...v, paused: true }))}
        >
          <Pause />
        </button>
      </header>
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
      <small className="phase">
        {s.kind === 'warm' || s.kind === 'stretch' ? (
          savedName(r.options, l)
        ) : (
          <>
            <span>
              Cycle {cycle + 1} / {cycles}
            </span>
            <span>
              {t('Exercice', 'Exercise')} {(s.slot ?? 0) + 1} / {size}
            </span>
          </>
        )}
      </small>
      {s.kind === 'work' && !countdown && (
        <ExerciseAnimation ex={ex} className="player-animation" />
      )}
      {countdown ? (
        <div className="focus">
          <small>{t('Départ dans', 'Starting in')}</small>
          <h1>{phase(s.kind === 'rest' ? r.steps[r.index + 1] : s)}</h1>
          <b>{countdown}</b>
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
            onClick={() => advance()}
          >
            {(entering || nextCycle) && (
              <strong className="transition" key={cycle}>
                Cycle {cycle + (nextCycle ? 2 : 1)}
              </strong>
            )}
            {s.kind === 'work' && (
              <small>
                {s.interval === 'test'
                  ? t('Compte tes répétitions', 'Count your reps')
                  : s.interval === 'emom'
                    ? 'EMOM'
                    : t('Exercice', 'Exercise')}
              </small>
            )}
            <h1>{phase(s)}</h1>
            <b>
              {manual
                ? '×' + s.reps
                : clock(Math.min(remaining, s.seconds - r.inStep))}
            </b>
            {manual && <span className="set-time">{clock(r.inStep)}</span>}
            {s.kind === 'work' && (
              <span className="tap">
                <Pointer />
                {t('Touche pour valider', 'Tap to complete')}
              </span>
            )}
          </button>
          <div className="upcoming">
            {upcoming ? (
              <>
                <small>
                  <ArrowRight size={16} />
                  {t('À suivre', 'Up next')}
                </small>
                <span>{phase(upcoming)}</span>
                <strong>
                  {upcoming.reps
                    ? '×' + upcoming.reps
                    : clock(upcoming.seconds)}
                </strong>
              </>
            ) : (
              <small>{t('Dernière étape', 'Last step')}</small>
            )}
          </div>
          {s.kind === 'rest' ? (
            <div className="row">
              <button onClick={() => advance()}>{t('Passer', 'Skip')}</button>
              <button
                disabled={remaining < s.seconds - r.inStep + 5}
                onClick={() =>
                  update((v) => ({
                    ...v,
                    steps: v.steps.map((step, i) =>
                      i === v.index
                        ? { ...step, seconds: step.seconds + 5 }
                        : step,
                    ),
                  }))
                }
              >
                +5 s
              </button>
            </div>
          ) : (
            <button className="ghost" onClick={() => advance(true)}>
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
function Feedback({
  sounds,
  leave,
  run: r,
  update,
  save,
  t,
  l,
  p,
  blocked,
  history,
}: Props) {
  const [score, enter] = useState('')
  const track = savedTrack(r.options)
  const session = track?.sessions[r.options.sessionIndex ?? -1]
  const name = track && session ? track.name[l] : savedName(r.options, l)
  const origin = r.options.free
    ? t('Séance libre', 'Free workout')
    : t('Programme', 'Program')
  const feeling = t('Ton ressenti', 'How did it feel?')
  const labels = ratings(t)
  const [difficulty, diff] = useState(3),
    [injury, report] = useState(false),
    [fatigue, fat] = useState(0),
    [days, setDays] = useState(7),
    [pain, hurt] = useState<number[]>([])
  const failed =
    r.early ||
    r.steps.some((s, i) => s.kind === 'work' && r.skipped.includes(i))
  const reduce = failed || !!fatigue || !!pain.length
  const adjust = adaptation(p.progress, difficulty, reduce)
  function explanation() {
    if (!adjust)
      return reduce || difficulty !== 3
        ? t(
            'Limite atteinte. Charge inchangée.',
            'Limit reached. Load unchanged.',
          )
        : t(
            'Effort adapté. On garde la même charge.',
            'Good effort. Keep the same load.',
          )
    if (pain.length)
      return t(
        'Douleur signalée. On allège la charge.',
        'Pain reported. Reduce the load.',
      )
    if (fatigue)
      return t(
        'Fatigue forte. On allège la charge.',
        'High fatigue. Reduce the load.',
      )
    if (failed)
      return t(
        'Séance incomplète. On allège la charge.',
        'Incomplete workout. Reduce the load.',
      )
    if (adjust > 0)
      return adjust > 1
        ? t(
            'On augmente nettement la charge.',
            'Increase the load significantly.',
          )
        : t('On augmente un peu la charge.', 'Increase the load slightly.')
    return adjust < -1
      ? t('On réduit nettement la charge.', 'Reduce the load significantly.')
      : t('On réduit un peu la charge.', 'Reduce the load slightly.')
  }
  const sets = r.steps
    .slice(0, r.completed)
    .filter((s, i) => s.kind === 'work' && !r.skipped.includes(i))
  const size = r.steps.filter((s) => s.kind === 'work' && s.cycle === 0).length
  const counts = new Map<number, number>()
  for (const s of sets)
    if (s.cycle !== undefined)
      counts.set(s.cycle, (counts.get(s.cycle) ?? 0) + 1)
  const rounds = [...counts.values()].filter((n) => n === size).length
  const test = sets.find((s) => s.interval === 'test')
  const key = test?.ex ? exerciseKey(test.ex) : undefined
  const best = history.reduce(
    (n, e) =>
      e.record && e.record.key === key && e.record.seconds === test?.seconds
        ? Math.max(n, e.record.reps)
        : n,
    0,
  )
  const finish = (v: number) =>
    save({
      difficulty,
      fatigue,
      pain,
      adjust: v,
      ...(test && key && +score > 0
        ? { record: { key, reps: +score, seconds: test.seconds } }
        : {}),
      ...(pain.length ? { restDays: days } : {}),
    })
  return (
    <div className="stack content feedback">
      <PageHeader
        t={t}
        title={
          r.early
            ? t('Séance écourtée', 'Shortened workout')
            : t('Séance terminée', 'Workout complete')
        }
        back={leave}
      />
      {!blocked && r.paused && r.completed !== undefined && (
        <button
          onClick={() => {
            if (sounds) enableSound()
            update((v) => ({
              ...v,
              index: v.completed!,
              completed: undefined,
              early: false,
              paused: false,
            }))
          }}
        >
          {t('Reprendre la séance', 'Resume workout')}
        </button>
      )}
      <p>
        {name && !name.startsWith(origin + ' · ')
          ? origin + ' · ' + name
          : name || origin}
        {session && (
          <>
            <br />
            {session.name[l]}
          </>
        )}
      </p>
      <section className="stats">
        <div>
          <Timer />
          <small>{t('Temps', 'Time')}</small>
          <b>{clock(r.elapsed)}</b>
        </div>
        <div>
          <Layers />
          <small>Cycles</small>
          <b>{rounds}</b>
        </div>
        <div>
          <Dumbbell />
          <small>{t('Séries', 'Sets')}</small>
          <b>{sets.length}</b>
        </div>
      </section>
      <h2>
        {feeling} · {labels[difficulty - 1]}
      </h2>
      <div className="ratings" role="group" aria-label={feeling}>
        {labels.map((label, i) => (
          <button
            aria-label={label}
            key={i}
            aria-pressed={difficulty === i + 1}
            onClick={() => diff(i + 1)}
          >
            <b>{i + 1}</b>
            <span>{label}</span>
          </button>
        ))}
      </div>
      {test && (
        <section className="stack">
          <label>
            {test.ex!.name[l]} · {test.seconds} s · {t('Répétitions', 'Reps')}
            <input
              type="text"
              inputMode="numeric"
              value={score}
              onChange={(e) => {
                if (/^\d{0,3}$/.test(e.target.value)) enter(e.target.value)
              }}
            />
          </label>
          {!!best && (
            <p>
              {t('Record précédent', 'Previous best')} · {best}
            </p>
          )}
          {+score > best && (
            <strong>{t('Nouveau record', 'New personal best')}</strong>
          )}
        </section>
      )}
      <section className="adaptation" aria-live="polite">
        <strong>
          {t('Prochaine séance', 'Next workout')} · {difficulty}/5
        </strong>
        <p>{explanation()}</p>
        {adjust !== 0 && <p>{loadChange(t, adjust)}</p>}
      </section>
      <h3>{t('Fatigue', 'Fatigue')}</h3>
      <Segments
        label="Fatigue"
        items={[t('Normale', 'Normal'), t('Forte', 'High')]}
        value={fatigue}
        set={fat}
      />
      <Switch
        label={t('Douleur ou blessure ?', 'Pain or injury?')}
        on={injury}
        set={(on) => {
          report(on)
          hurt([])
        }}
      />
      {injury && (
        <>
          <p>
            {t(
              'Sélectionne les zones à exclure des prochaines séances.',
              'Select areas to exclude from future workouts.',
            )}
          </p>
          <Avoid l={l} value={pain} set={hurt} />
          {!!pain.length && <RestDays days={days} set={setDays} t={t} l={l} />}
        </>
      )}
      <footer className="review">
        {!!adjust && (
          <button
            disabled={injury && !pain.length}
            className="ghost"
            onClick={() => finish(0)}
          >
            {t('Garder l’intensité', 'Keep intensity')}
          </button>
        )}
        <button
          disabled={injury && !pain.length}
          className="primary"
          onClick={() => finish(adjust)}
        >
          {adjust
            ? t('Valider l’adaptation', 'Apply change')
            : t('Valider', 'Confirm')}
        </button>
      </footer>
    </div>
  )
}
export function ratings(t: Context['t']) {
  return [
    t('Très facile', 'Very easy'),
    t('Facile', 'Easy'),
    t('Juste', 'Right'),
    t('Dur', 'Hard'),
    t('Très dur', 'Very hard'),
  ]
}
