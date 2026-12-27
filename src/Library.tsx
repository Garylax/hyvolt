import { useBack } from './navigation'
import { useState } from 'react'
import {
  Plus,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Dumbbell,
  Search,
  ChevronRight,
} from 'lucide-react'
import { catalog, gear, zones, type Exercise } from './catalog'
import { ExerciseVideo, videoFor } from './videos'
import {
  type Context,
  Back,
  Select,
  Switch,
  Equipment,
  Duration,
  clock,
} from './ui'

type Text = Pick<Context, 'l' | 't'>
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
function equipment(e: Exercise, { l, t }: Text) {
  return (
    e.gear.map((g) => gear[g][l]).join(' + ') ||
    t('Sans matériel', 'No equipment')
  )
}
export function ExerciseList({
  list,
  choose,
  grid = false,
  controls,
  filters,
  ...ctx
}: Text & {
  list: Exercise[]
  choose: (e: Exercise) => void
  grid?: boolean
  filters?: React.ReactNode
  controls?: React.ReactNode
}) {
  const { l, t } = ctx
  const [query, search] = useState('')
  const results = list.filter((e) =>
    normalize(e.name[l]).includes(normalize(query.trim())),
  )
  const label = t('Rechercher', 'Search')
  return (
    <>
      <div className="search">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.currentTarget.querySelector('input')?.blur()
          }}
        >
          <input
            type="search"
            placeholder={label}
            aria-label={label}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <button className="ghost" aria-label={label}>
            <Search size={20} />
          </button>
        </form>
        {controls}
      </div>
      {filters}
      {!results.length && (
        <p>
          {t(
            'Aucun exercice compatible. Vérifie la recherche et les filtres.',
            'No matching exercises. Check your search and filters.',
          )}
        </p>
      )}
      <div className={grid ? 'tiles' : 'stack library'}>
        {results.map((e, i) => (
          <button className="exercise" key={i} onClick={() => choose(e)}>
            <span className="placeholder">
              <Dumbbell />
            </span>
            <span>
              <strong>{e.name[l]}</strong>
              <span>{equipment(e, ctx)}</span>
            </span>
            {!grid && <ChevronRight size={18} />}
          </button>
        ))}
      </div>
    </>
  )
}

function NewExercise({ save, l, t }: Text & { save: (ex: Exercise) => void }) {
  const [name, title] = useState(''),
    [zone, assign] = useState(0),
    [items, equip] = useState<number[]>([]),
    [timed, time] = useState(false),
    [seconds, set] = useState(30)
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
      <Select
        label="Zone"
        items={zones.map((z) => z[l])}
        value={zone}
        set={assign}
      />
      <Switch
        label={t('Exercice chronométré', 'Timed exercise')}
        on={timed}
        set={time}
      />
      {timed && (
        <>
          <strong>
            {t('Durée', 'Duration')} · {clock(seconds)}
          </strong>
          <Duration max={600} label="s" value={seconds} set={set} />
        </>
      )}
      <h3>{t('Matériel nécessaire', 'Required equipment')}</h3>
      <Equipment items={items} set={equip} l={l} />
      <footer>
        <button
          className="primary"
          disabled={!name.trim()}
          onClick={() => {
            const text = name.trim()
            save({
              id: 'custom-' + Date.now(),
              name: [text, text],
              tip: ['', ''],
              zone,
              gear: items,
              timed,
              ...(timed ? { seconds } : {}),
              advanced: false,
            })
          }}
        >
          {t('Sauvegarder', 'Save')}
        </button>
      </footer>
    </>
  )
}
export function Library({ p, patch, l, t }: Context) {
  const [place, choose] = useState(0),
    [zone, filter] = useState(0),
    [equipmentId, material] = useState(0)
  const [visible, show] = useState(false),
    [grid, layout] = useState(false)
  const [page, open] = useState<Exercise | 'new'>()
  useBack(() => go(), 1, !!page)
  useBack(() => show(false), 1, visible && !page)
  const all = t('Tous', 'All')
  const list = [...p.custom, ...catalog].filter(
    (e) =>
      (!place || e.gear.every((g) => p.places[place - 1].items.includes(g))) &&
      (!equipmentId ||
        (equipmentId === 1
          ? !e.gear.length
          : e.gear.includes(equipmentId - 2))) &&
      (!zone || zone - 1 === e.zone),
  )
  const [revision, refresh] = useState(0)
  function go(e?: Exercise | 'new') {
    open(e)
    window.scrollTo(0, 0)
  }
  return (
    <>
      {page && (
        <div className="stack subpage">
          <Back t={t} onClick={() => go()} />
          {page === 'new' ? (
            <NewExercise
              l={l}
              t={t}
              save={(ex) => {
                patch({ custom: [ex, ...p.custom] })
                choose(0)
                filter(0)
                material(0)
                show(false)
                refresh(revision + 1)
                go()
              }}
            />
          ) : (
            <>
              <h1>{page.name[l]}</h1>
              {videoFor(page) ? (
                <ExerciseVideo ex={page} />
              ) : (
                <div className="placeholder media">
                  <Dumbbell size={64} />
                </div>
              )}
              <section className="stack">
                <strong>{zones[page.zone][l]}</strong>
                <p>
                  {page.timed
                    ? t('Exercice chronométré', 'Timed exercise') +
                      (page.seconds ? ' · ' + clock(page.seconds) : '')
                    : t('Exercice en répétitions', 'Repetition exercise')}
                </p>
                <p>{equipment(page, { l, t })}</p>
                {page.description && <p>{page.description[l]}</p>}
                {page.tip[l] && (
                  <>
                    <h3>{t('Conseil', 'Tip')}</h3>
                    <p>{page.tip[l]}</p>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      )}
      <div className="stack" hidden={!!page}>
        <div className="row between">
          <h1>{t('Exercices', 'Exercises')}</h1>
          <button className="new-exercise" onClick={() => go('new')}>
            <Plus size={18} />
            {t('Nouvel exercice', 'New exercise')}
          </button>
        </div>
        <ExerciseList
          key={revision}
          l={l}
          t={t}
          list={list}
          grid={grid}
          choose={go}
          filters={
            visible && (
              <section className="filters">
                <Select
                  label={t('Matériel', 'Equipment')}
                  items={[
                    all,
                    t('Sans matériel', 'Bodyweight'),
                    ...gear.map((g) => g[l]),
                  ]}
                  value={equipmentId}
                  set={material}
                />
                <Select
                  label={t('Lieu', 'Location')}
                  items={[all, ...p.places.map((x) => x.name)]}
                  value={place}
                  set={choose}
                />
                <Select
                  label="Zone"
                  items={[all, ...zones.map((x) => x[l])]}
                  value={zone}
                  set={filter}
                />
              </section>
            )
          }
          controls={
            <>
              <button
                aria-label={t('Filtres', 'Filters')}
                aria-expanded={visible}
                aria-pressed={!!(place || zone || equipmentId)}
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
            </>
          }
        />
      </div>
    </>
  )
}
