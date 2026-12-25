import { useState } from 'react'
import {
  Plus,
  SlidersHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  Dumbbell,
  ChevronRight,
} from 'lucide-react'
import { catalog, gear, zones, type Exercise } from './catalog'
import { generate, pool, type Options, type Run } from './engine'
import {
  type Context,
  Segments,
  Select,
  Switch,
  Multi,
  Avoid,
  Duration,
} from './ui'
import { enableSound } from './native'

export function Library({ p, patch, l, t }: Context) {
  const [place, choose] = useState(0),
    [zone, filter] = useState(0),
    [add, create] = useState(false)
  const [name, title] = useState(''),
    [tip, advise] = useState(''),
    [category, assign] = useState(0),
    [items, equip] = useState<number[]>([]),
    [timed, time] = useState(false)
  const [query, search] = useState(''),
    [visible, show] = useState(false),
    [grid, layout] = useState(false),
    [equipment, material] = useState(0)
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const all = t('Tous', 'All')
  const list = [...p.custom, ...catalog].filter(
    (e) =>
      (!place || e.gear.every((g) => p.places[place - 1].items.includes(g))) &&
      normalize(e.name[l]).includes(normalize(query.trim())) &&
      (!equipment ||
        (equipment === 1 ? !e.gear.length : e.gear.includes(equipment - 2))) &&
      (!zone || zone - 1 === e.zone),
  )
  if (add)
    return (
      <>
        <h1>{t('Nouvel exercice', 'New exercise')}</h1>
        <label>
          {t('Nom', 'Name')}
          <input
            value={name}
            maxLength={50}
            onChange={(e) => title(e.target.value)}
          />
        </label>
        <label>
          {t('Conseil', 'Tip')}
          <input value={tip} onChange={(e) => advise(e.target.value)} />
        </label>
        <Select
          label="Zone"
          items={zones.map((z) => z[l])}
          value={category}
          set={assign}
        />
        <Switch label={t('Au chrono', 'Timed')} on={timed} set={time} />
        <h3>{t('Matériel nécessaire', 'Required equipment')}</h3>
        <Multi items={gear.map((g) => g[l])} value={items} set={equip} />
        <button
          disabled={!name.trim()}
          className="primary"
          onClick={() => {
            const ex: Exercise = {
              name: [name, name],
              tip: [tip, tip],
              zone: category,
              gear: items,
              timed,
              advanced: false,
            }
            patch({ custom: [ex, ...p.custom] })
            title('')
            advise('')
            equip([])
            choose(0)
            filter(0)
            search('')
            material(0)
            create(false)
          }}
        >
          {t('Ajouter', 'Add')}
        </button>
        <button onClick={() => create(false)}>{t('Annuler', 'Cancel')}</button>
      </>
    )
  return (
    <>
      <div className="row between">
        <h1>{t('Mes exercices', 'My exercises')}</h1>
        <button aria-label={t('Créer', 'Create')} onClick={() => create(true)}>
          <Plus />
        </button>
      </div>
      <div className="search">
        <input
          type="search"
          placeholder={t('Rechercher', 'Search')}
          aria-label={t('Rechercher', 'Search')}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button
          aria-label={t('Filtres', 'Filters')}
          aria-expanded={visible}
          aria-pressed={!!(place || zone || equipment)}
          onClick={() => show(!visible)}
        >
          <SlidersHorizontal />
        </button>
        <button
          aria-label={grid ? t('Liste', 'List') : t('Grille', 'Grid')}
          onClick={() => layout(!grid)}
        >
          {grid ? <List /> : <LayoutGrid />}
        </button>
      </div>
      {visible && (
        <section className="stack">
          <Select
            label={t('Matériel', 'Equipment')}
            items={[
              all,
              t('Sans matériel', 'Bodyweight'),
              ...gear.map((g) => g[l]),
            ]}
            value={equipment}
            set={material}
          />
          <Select
            items={[all, ...p.places.map((x) => x.name)]}
            value={place}
            set={choose}
            label={t('Lieu', 'Location')}
          />
          <Select
            label="Zone"
            items={[all, ...zones.map((x) => x[l])]}
            value={zone}
            set={filter}
          />
        </section>
      )}
      {!list.length && (
        <p>
          {t(
            'Aucun exercice. Change de filtre.',
            'No exercises. Change filters.',
          )}
        </p>
      )}
      <div className={grid ? 'tiles' : 'stack'}>
        {list.map((e, i) => (
          <section className="exercise" key={i}>
            <span className="placeholder">
              <Dumbbell />
            </span>
            <div>
              <strong>{e.name[l]}</strong>
              <p>{e.tip[l]}</p>
              <small>
                {e.gear.map((g) => gear[g][l]).join(' + ') ||
                  t('Sans matériel', 'No equipment')}
              </small>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
export function Prepare({
  p,
  l,
  t,
  patch,
  options,
  start,
}: Context & { options: Options; start: (r: Run) => void }) {
  const [o, set] = useState(options)
  const [swaps, replace] = useState<Record<number, Exercise>>({})
  function edit(v: Partial<Options>) {
    set({ ...o, ...v })
    replace({})
  }
  const [stage, move] = useState(0),
    [pain, answer] = useState(0),
    [editing, toggle] = useState(false),
    [selected, select] = useState<number>()
  const steps = generate(p, o, swaps)
  const available = pool(p, o)
  const cycles = steps.filter((s) => s.kind === 'work' && s.slot === 0).length
  const changed = o.minutes !== options.minutes
  const item = steps.find((s) => s.kind === 'work' && s.slot === selected)?.ex
  function go(n: number) {
    move(n)
    toggle(false)
    select(undefined)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <progress value={stage + 1} max={3} />
      <small>
        {o.free
          ? t('Séance libre', 'Free workout')
          : t('Préparer ma séance', 'Prepare my workout')}{' '}
        · {stage + 1} / 3
      </small>
      {stage === 0 && (
        <>
          <h1>{t('Durée de la séance', 'Workout duration')}</h1>
          <section className="stack">
            <div className={changed ? 'changed' : ''}>
              <Duration
                value={o.minutes}
                set={(minutes) => edit({ minutes })}
              />
              {changed && (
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
            <Select
              label={t('Lieu', 'Location')}
              items={p.places.map((x) => x.name)}
              value={o.place}
              set={(place) => edit({ place })}
            />
            {o.free && (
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
            <Switch
              label={t('Échauffement', 'Warm-up')}
              on={p.warm}
              set={(warm) => {
                patch({ warm })
                replace({})
              }}
            />
            <Switch
              label={t('Étirements', 'Stretching')}
              on={p.stretch}
              set={(stretch) => {
                patch({ stretch })
                replace({})
              }}
            />
          </section>
        </>
      )}
      {stage === 1 && (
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
        </>
      )}
      {stage < 2 ? (
        <button
          className="primary"
          disabled={stage === 1 && !!pain && !o.avoid.length}
          onClick={() => go(stage + 1)}
        >
          {t('Suivant', 'Next')}
        </button>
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
                  replace({ ...swaps, [selected!]: e })
                  select(undefined)
                }}
              >
                {e.name[l]}
              </button>
            ))}
          <button onClick={() => select(undefined)}>
            {t('Annuler', 'Cancel')}
          </button>
        </>
      ) : steps.length ? (
        <>
          <h1>{t('Mon programme', 'My plan')}</h1>
          <button aria-pressed={editing} onClick={() => toggle(!editing)}>
            {editing
              ? t('Terminer les modifications', 'Finish editing')
              : t('Éditer le programme', 'Edit plan')}
          </button>
          {steps[0].kind === 'warm' && (
            <p>
              {t('Échauffement', 'Warm-up')} · {steps[0].ex?.name[l]} ·{' '}
              {steps[0].seconds} s
            </p>
          )}
          <section>
            <h2>Cycle ×{cycles}</h2>
            {steps
              .filter((s) => s.kind === 'work' && s.cycle === 0)
              .map((s) => {
                const ex = s.ex!
                const canSwap = available.some(
                  (e) => e !== ex && e.zone === ex.zone,
                )
                const value = ex.timed ? s.seconds + ' s' : '× ' + s.reps
                return editing ? (
                  <button
                    key={s.slot}
                    className="line"
                    disabled={!canSwap}
                    onClick={() => {
                      select(s.slot)
                      window.scrollTo(0, 0)
                    }}
                  >
                    {ex.name[l]}
                    <span>
                      {canSwap ? (
                        <ChevronRight />
                      ) : (
                        t('Seul choix', 'Only option')
                      )}
                    </span>
                  </button>
                ) : (
                  <div className="line" key={s.slot}>
                    <strong>{ex.name[l]}</strong>
                    <span>{value}</span>
                  </div>
                )
              })}
            {steps.some((s) => s.kind === 'rest') && (
              <p>
                {t('Repos entre exercices', 'Rest between exercises')} ·{' '}
                {steps.find((s) => s.kind === 'rest')?.seconds} s
              </p>
            )}
          </section>
          {steps.at(-1)?.kind === 'stretch' && (
            <p>
              {t('Étirements', 'Stretch')} · {steps.at(-1)?.ex?.name[l]} ·{' '}
              {steps.at(-1)?.seconds} s
            </p>
          )}
          {!editing && (
            <button
              className="primary"
              onClick={() => {
                enableSound()
                start({
                  steps,
                  options: o,
                  date: '',
                  elapsed: 0,
                  inStep: 0,
                  index: 0,
                  paused: false,
                  skipped: [],
                  early: false,
                  countdown: 3,
                })
              }}
            >
              {t('Commencer', 'Start')}
            </button>
          )}
        </>
      ) : (
        <p>
          {t(
            'Aucune séance compatible. Vérifie le lieu et les zones.',
            'No compatible workout. Check location and areas.',
          )}
        </p>
      )}
      {stage > 0 && !item && (
        <button className="ghost" onClick={() => go(stage - 1)}>
          {t('Étape précédente', 'Previous step')}
        </button>
      )}
    </>
  )
}
