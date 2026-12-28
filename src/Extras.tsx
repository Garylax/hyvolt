import { useBack } from './navigation'
import { useState } from 'react'
import {
  ArrowUp,
  Plus,
  Pencil,
  RotateCcw,
  ChevronRight,
  Trash2,
  Save,
  Check,
} from 'lucide-react'
import { zones, type Exercise } from './catalog'
import {
  compatibleVariant,
  generate,
  target,
  type Options,
  type Run,
} from './engine'
import {
  circuitPlan,
  exerciseKey,
  empty,
  type Circuit,
  type Program,
} from './circuit'
import {
  type Context,
  Back,
  Segments,
  Select,
  Avoid,
  Duration,
  Wheel,
  clock,
  loadChange,
} from './ui'
import { workoutFor } from './programs'
import { ExerciseList } from './Library'

type Props = Context & {
  options: Options
  start: (r: Run) => void
  leave: () => void
  programs: Program[]
  save: (programs: Program[]) => void
}

export function Prepare({
  p,
  l,
  t,
  patch,
  options,
  start,
  leave,
  programs,
  save,
}: Props) {
  const [o, set] = useState(options)
  const [swaps, replace] = useState<Record<number, Exercise>>({})
  const [draft, swap] = useState<typeof swaps>()
  const [slot, select] = useState<number>()
  const [stage, move] = useState(0),
    [pain, answer] = useState(0)
  const custom = !!o.program || (o.free && !o.trackId)
  const [c, build] = useState<Circuit>(() => {
    if (!options.program) return empty
    const { items, rest, cycles, between } = options.program
    return { items, rest, cycles, between }
  })
  const [settings, setSettings] = useState({
    warm: options.program?.warm ?? p.warm,
    stretch: options.program?.stretch ?? p.stretch,
  })
  const profile = { ...p, ...settings }
  const [screen, show] = useState<'circuit' | 'picker' | 'name'>('circuit')
  const [saved, confirm] = useState(!!options.program)
  const plan = circuitPlan(profile, o, c)
  const steps = custom ? plan.steps : generate(profile, o, draft ?? swaps)
  const cycles = steps.filter((s) => s.kind === 'work' && s.slot === 0).length
  const first = steps.filter((s) => s.kind === 'work' && s.cycle === 0)
  const item = first.find((s) => s.slot === slot)?.ex
  const available = plan.available.filter((ex) =>
    compatibleVariant(o.trackId, ex),
  )
  const title = o.free
    ? t('Séance libre', 'Free workout')
    : t('Préparer ma séance', 'Prepare my workout')
  const workout = workoutFor(p, o.date, o)
  const programName =
    o.name?.trim() ||
    (custom
      ? title + ' · ' + (zones[o.zone]?.[l] ?? t('Corps entier', 'Full body'))
      : workout.track.name[l] + ' · ' + workout.session.name[l])
  function edit(v: Partial<Options>) {
    set({ ...o, ...v })
    replace({})
    confirm(false)
  }
  function change(v: Partial<Circuit>) {
    build({ ...c, ...v })
    confirm(false)
  }
  function go(n: number) {
    move(n)
    swap(undefined)
    select(undefined)
    show('circuit')
    window.scrollTo(0, 0)
  }
  function back() {
    if (item) {
      select(undefined)
      window.scrollTo(0, 0)
    } else if (draft || screen !== 'circuit') go(2)
    else if (stage) go(stage - 1)
    else leave()
  }
  useBack(back)
  function play() {
    if (!steps.length) return
    start({
      steps,
      options: {
        ...o,
        name: programName,
        sessionIndex: custom
          ? undefined
          : workout.index % workout.track.sessions.length,
      },
      date: '',
      elapsed: 0,
      inStep: 0,
      index: 0,
      paused: false,
      skipped: [],
      early: false,
      countdown: 3,
    })
  }
  const phases = plan.extra > 0 && (
    <div className="phases">
      {(['warm', 'stretch'] as const).map((key) => (
        <label key={key} className="check">
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(e) => {
              setSettings({ ...settings, [key]: e.target.checked })
              if (!custom) patch({ [key]: e.target.checked })
              confirm(false)
            }}
          />
          {key === 'warm'
            ? t('Échauffement', 'Warm-up')
            : t('Étirements', 'Stretching')}{' '}
          <span>{clock(plan.extra)}</span>
        </label>
      ))}
    </div>
  )
  const next = t('Suivant', 'Next'),
    saveLabel = t('Sauvegarder', 'Save')
  const submit = (label: string, fn: () => void, disabled = false) => (
    <button className="primary" disabled={disabled} onClick={fn}>
      {label}
    </button>
  )
  const duration = (
    <Duration value={o.minutes} set={(minutes) => edit({ minutes })} />
  )
  const summary = (
    <section className="stack">
      <small>
        {workout.track.name[l]} · {workout.phase.name[l]} · {workout.index + 1}/
        {workout.length}
      </small>
      <p>{workout.track.description[l]}</p>
      <p>{workout.session.cue[l]}</p>
      {!!p.progress && (
        <p>
          {t('Selon tes bilans', 'Based on your reviews')} ·{' '}
          {loadChange(t, p.progress)}
        </p>
      )}
      <h2>
        Cycle ×{cycles} ·{' '}
        {clock(steps.reduce((total, step) => total + step.seconds, 0))}
      </h2>
      <div>
        {first.map((s) => (
          <div className="line" key={s.slot}>
            <strong>{s.ex!.name[l]}</strong>
            <span>{!s.reps ? clock(s.seconds) : '×' + s.reps}</span>
          </div>
        ))}
      </div>
      {first.length > 1 && steps.some((x) => x.kind === 'rest') && (
        <p>
          {t('Repos entre exercices', 'Rest between exercises')} ·{' '}
          {steps.find((s) => s.kind === 'rest')?.seconds} s
        </p>
      )}
      {cycles > 1 && steps.some((x) => x.kind === 'rest') && (
        <p>
          {t('Repos entre cycles', 'Rest between rounds')} ·{' '}
          {
            steps.find((s) => s.kind === 'rest' && s.slot === first.length - 1)
              ?.seconds
          }{' '}
          s
        </p>
      )}
    </section>
  )
  return (
    <>
      <header>
        <Back t={t} onClick={back} />
        {custom ? (
          <button className="ghost cancel" onClick={leave}>
            {t('Annuler', 'Cancel')}
          </button>
        ) : (
          <div className="brand">
            HY<span>V</span>OLT
          </div>
        )}
      </header>
      <div
        className="stack content"
        key={[stage, screen, !!draft, slot].join('-')}
      >
        <progress value={stage + 1} max={3} />
        <small>
          {title} · {stage + 1} / 3
        </small>
        {stage === 0 ? (
          <>
            <h1>{t('Durée de la séance', 'Workout duration')}</h1>
            {(!custom || o.program) && <h2>{programName}</h2>}
            <section className="stack">
              <div className={o.minutes !== options.minutes ? 'changed' : ''}>
                {duration}
                {o.minutes !== options.minutes && (
                  <button
                    className="ghost"
                    onClick={() => edit({ minutes: options.minutes })}
                  >
                    <RotateCcw />
                    {t('Revenir à ', 'Reset to ')}
                    {options.minutes} min
                  </button>
                )}
              </div>
              {p.places.length > 1 && (
                <Select
                  label={t('Lieu', 'Location')}
                  items={p.places.map((x) => x.name)}
                  value={o.place}
                  set={(place) => edit({ place })}
                />
              )}
              {custom && (
                <>
                  <Select
                    items={[
                      t('Corps entier', 'Full body'),
                      ...zones.map((z) => z[l]),
                    ]}
                    label="Zone"
                    value={o.zone + 1}
                    set={(i) => edit({ zone: i - 1 })}
                  />
                  <Select
                    label={t('Intensité', 'Intensity')}
                    items={[
                      t('Douce', 'Low'),
                      t('Modérée', 'Moderate'),
                      t('Élevée', 'High'),
                    ]}
                    value={o.intensity}
                    set={(intensity) => edit({ intensity })}
                  />
                </>
              )}
              {phases}
            </section>
            <footer>{submit(next, () => go(1))}</footer>
          </>
        ) : stage === 1 ? (
          <>
            <h1>{t('Une douleur aujourd’hui ?', 'Any pain today?')}</h1>
            <Segments
              items={[t('Non', 'No'), t('Oui', 'Yes')]}
              value={pain}
              set={(n) => {
                answer(n)
                edit({ avoid: [] })
              }}
            />
            {!!pain && (
              <>
                <p>
                  {t(
                    'Quelles zones éviter aujourd’hui ?',
                    'Which areas should we avoid today?',
                  )}
                </p>
                <Avoid l={l} value={o.avoid} set={(avoid) => edit({ avoid })} />
              </>
            )}
            <footer>
              {submit(next, () => go(2), !!pain && !o.avoid.length)}
            </footer>
          </>
        ) : screen === 'picker' ? (
          <>
            <h1>{t('Ajouter un exercice', 'Add exercise')}</h1>
            <ExerciseList
              l={l}
              t={t}
              list={plan.available}
              choose={(ex) => {
                const s = target(p, o, ex)
                change({
                  items: [
                    ...c.items,
                    { key: exerciseKey(ex), amount: s.reps || s.seconds },
                  ],
                })
                go(2)
              }}
            />
          </>
        ) : screen === 'name' ? (
          <>
            <h1>{t('Sauvegarder le programme', 'Save program')}</h1>
            <label>
              {t('Nom du programme', 'Program name')}
              <input
                autoFocus
                maxLength={50}
                value={o.name ?? ''}
                onChange={(e) => edit({ name: e.target.value })}
              />
            </label>
            <p>
              {o.minutes} min ·{' '}
              {zones[o.zone]?.[l] ?? t('Corps entier', 'Full body')} ·{' '}
              {c.cycles} cycles
            </p>
            {programs.some((x) => x.name === o.name?.trim()) && (
              <p>
                {t(
                  'Le programme de même nom sera remplacé.',
                  'The program with this name will be replaced.',
                )}
              </p>
            )}
            <footer>
              {submit(
                saveLabel,
                () => {
                  const program = {
                    ...c,
                    name: programName,
                    location: p.places[o.place].name,
                    minutes: o.minutes,
                    intensity: o.intensity,
                    zone: o.zone,
                    warm: settings.warm,
                    stretch: settings.stretch,
                  }
                  save([
                    program,
                    ...programs.filter((x) => x.name !== programName),
                  ])
                  confirm(true)
                  go(2)
                },
                !o.name?.trim() || !steps.length,
              )}
            </footer>
          </>
        ) : custom ? (
          <>
            <h1>{o.name?.trim() || t('Mon circuit', 'My circuit')}</h1>
            {saved && (
              <p role="status">{t('Programme sauvegardé', 'Program saved')}</p>
            )}
            <CircuitEditor
              p={profile}
              o={o}
              c={c}
              t={t}
              l={l}
              plan={plan}
              change={change}
              add={() => {
                show('picker')
                window.scrollTo(0, 0)
              }}
            />
            {phases}
            <strong>{t('Durée maximale', 'Time limit')}</strong>
            {duration}
            <footer className="builder">
              {!!c.items.length && (
                <small
                  role="status"
                  className={plan.seconds > o.minutes * 60 ? 'danger' : ''}
                >
                  {plan.seconds > o.minutes * 60
                    ? t('Durée dépassée', 'Over limit')
                    : t('Estimation', 'Estimate')}{' '}
                  · {clock(plan.seconds)} / {o.minutes} min
                </small>
              )}
              <div className="row">
                <button
                  disabled={!steps.length}
                  onClick={() => {
                    show('name')
                    window.scrollTo(0, 0)
                  }}
                >
                  <Save size={18} />
                  {saved && <Check size={16} aria-hidden="true" />}
                  {saveLabel}
                </button>
                {submit(t('Commencer', 'Start'), play, !steps.length)}
              </div>
            </footer>
          </>
        ) : item ? (
          <>
            <h1>
              {t('Remplacer ', 'Replace ')}
              {item.name[l]}
            </h1>
            <p>
              {t(
                'Suggestions pour la même zone',
                'Suggestions for the same area',
              )}
            </p>
            {available
              .filter((e) => e !== item && e.zone === item.zone)
              .map((e, i) => (
                <button
                  key={i}
                  onClick={() => {
                    swap({ ...draft, [slot!]: e })
                    select(undefined)
                  }}
                >
                  {e.name[l]}
                </button>
              ))}
          </>
        ) : draft ? (
          <>
            <h1>{t('Éditer le programme', 'Edit plan')}</h1>
            {first.map((s) => {
              const canSwap = available.some(
                (e) => e !== s.ex && e.zone === s.ex!.zone,
              )
              return (
                <button
                  key={s.slot}
                  className="line edit"
                  disabled={!canSwap}
                  onClick={() => {
                    select(s.slot)
                    window.scrollTo(0, 0)
                  }}
                >
                  {s.ex!.name[l]}
                  <span>
                    {canSwap ? (
                      <ChevronRight />
                    ) : (
                      t('Seul choix', 'Only option')
                    )}
                  </span>
                </button>
              )
            })}
            <footer>
              {submit(saveLabel, () => {
                replace(draft)
                go(2)
              })}
            </footer>
          </>
        ) : steps.length ? (
          <>
            <h1>{programName}</h1>
            {phases}
            {summary}
            <button
              onClick={() => {
                swap(swaps)
                window.scrollTo(0, 0)
              }}
            >
              <Pencil size={20} />
              {t('Éditer le programme', 'Edit plan')}
            </button>
            <footer>{submit(t('Commencer', 'Start'), play)}</footer>
          </>
        ) : (
          <p>
            {t(
              'Aucune séance compatible. Vérifie le lieu et les zones.',
              'No compatible workout. Check location and areas.',
            )}
          </p>
        )}
      </div>
    </>
  )
}

function CircuitEditor({
  p,
  o,
  c,
  l,
  t,
  plan,
  change,
  add,
}: Pick<Context, 'p' | 'l' | 't'> & {
  o: Options
  c: Circuit
  plan: ReturnType<typeof circuitPlan>
  change: (v: Partial<Circuit>) => void
  add: () => void
}) {
  const [amount, adjust] = useState<number>()
  useBack(() => adjust(undefined), 2, amount != null)
  return (
    <>
      {plan.items.map(({ ex, amount: n, valid }, i) => (
        <section key={i} className="slot">
          <div className="row">
            <button
              className="ghost"
              aria-expanded={amount === i}
              onClick={() => adjust(amount === i ? undefined : i)}
            >
              {ex?.name[l] ?? c.items[i].key} · {ex?.timed ? clock(n) : '×' + n}
              <Pencil size={16} />
            </button>
            {!!i && (
              <button
                className="icon"
                aria-label={t('Monter', 'Move up')}
                onClick={() => {
                  const items = [...c.items]
                  ;[items[i - 1], items[i]] = [items[i], items[i - 1]]
                  change({ items })
                  adjust(undefined)
                }}
              >
                <ArrowUp size={18} />
              </button>
            )}
            <button
              className="icon"
              aria-label={t('Supprimer', 'Remove')}
              onClick={() => {
                change({ items: c.items.filter((_, j) => i !== j) })
                adjust(undefined)
              }}
            >
              <Trash2 size={18} />
            </button>
          </div>
          {!valid && (
            <p role="alert">
              {t(
                'Incompatible avec le lieu, le niveau ou les zones. Retire cet exercice ou modifie tes choix.',
                'Check location, level or areas, or remove this exercise.',
              )}
            </p>
          )}
          {amount === i && (
            <Duration
              min={1}
              max={ex?.timed ? 600 : 200}
              label={ex?.timed ? 's' : t('rép.', 'reps')}
              value={n}
              set={(amount) =>
                change({
                  items: c.items.map((x, j) =>
                    i === j ? { ...x, amount } : x,
                  ),
                })
              }
            />
          )}
        </section>
      ))}
      <button className="dashed" onClick={add}>
        <Plus />
        {t('Ajouter un exercice', 'Add exercise')}
      </button>
      {!c.items.length && (
        <button
          disabled={!plan.available.length}
          onClick={() => {
            const generated = generate(p, o)
            const round = generated.filter(
              (x) => x.kind === 'work' && x.cycle === 0,
            )
            const rest = generated.find((x) => x.kind === 'rest')?.seconds ?? 0
            change({
              items: round.map((x) => ({
                key: exerciseKey(x.ex!),
                amount: x.reps || x.seconds,
              })),
              cycles: generated.filter((x) => x.kind === 'work' && x.slot === 0)
                .length,
              rest,
              between: rest,
            })
          }}
        >
          {t('Générer un circuit', 'Generate circuit')}
        </button>
      )}
      <section className="stack">
        <strong>{t('Nombre de cycles', 'Cycles')}</strong>
        <Wheel
          min={1}
          max={Math.max(c.cycles, 100)}
          value={c.cycles}
          label="cycles"
          set={(cycles) => change({ cycles })}
        />
        <strong>{t('Repos entre exercices', 'Rest between exercises')}</strong>
        <Duration
          min={0}
          max={600}
          label="s"
          value={c.rest}
          set={(rest) => change({ rest })}
        />
        <strong>{t('Repos entre cycles', 'Rest between cycles')}</strong>
        <Duration
          min={0}
          max={600}
          label="s"
          value={c.between}
          set={(between) => change({ between })}
        />
      </section>
    </>
  )
}
