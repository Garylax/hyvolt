import { ProgramSessions } from './ProgramSessions'
import type { Program } from './circuit'
import type { Slot } from './schedule'
import type { Entry } from './storage'
import { trackLabel, tracks, workoutFor, type Track } from './programs'
import { useBack } from './navigation'
import { useState } from 'react'
import {
  Trash2,
  Plus,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Search,
  ChevronRight,
} from 'lucide-react'
import { catalog, gear, gearIds, zones, type Exercise } from './catalog'
import { ExerciseAnimation } from './animations'
import {
  type Context,
  toggle,
  PageHeader,
  Modal,
  Segments,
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
type Category = {
  id: number
  title: string
  count: number
  content: React.ReactNode
}

function Categories({
  groups,
  t,
}: Pick<Text, 't'> & {
  groups: Category[]
}) {
  const [closed, setClosed] = useState<number[]>([])
  if (!groups.length) return null
  const allClosed = groups.every(({ id }) => closed.includes(id))
  return (
    <>
      <button
        className="collapse-all"
        onClick={() => {
          setClosed(allClosed ? [] : groups.map(({ id }) => id))
        }}
      >
        {allClosed
          ? t('Tout déplier', 'Expand all')
          : t('Tout replier', 'Collapse all')}
      </button>
      {groups.map(({ id, title, count, content }) => {
        const expanded = !closed.includes(id)
        return (
          <div key={id} className="stack category">
            <h2>
              <button
                className="ghost between"
                aria-label={title}
                aria-describedby={`zone-count-${id}`}
                aria-expanded={expanded}
                onClick={() => {
                  setClosed(toggle(closed, id))
                }}
              >
                <span>{title}</span>
                <span className="count" id={`zone-count-${id}`}>
                  {count}
                </span>
                <ChevronRight size={20} />
              </button>
            </h2>
            {expanded && content}
          </div>
        )
      })}
    </>
  )
}

export function ExerciseList({
  list,
  choose,
  grid = false,
  controls,
  filters,
  grouped = false,
  ...ctx
}: Text & {
  list: Exercise[]
  choose: (e: Exercise) => void
  grid?: boolean
  filters?: React.ReactNode
  grouped?: boolean
  controls?: React.ReactNode
}) {
  const { l, t } = ctx
  const [query, search] = useState('')
  const results = list.filter((e) =>
    normalize(e.name[l]).includes(normalize(query.trim())),
  )
  const cards = (exercises: Exercise[]) => (
    <div className={grid ? 'tiles' : 'stack library'}>
      {exercises.map((e, i) => (
        <button className="exercise" key={i} onClick={() => choose(e)}>
          <ExerciseAnimation ex={e} thumbnail />
          <span>
            <strong>{e.name[l]}</strong>
            <span>{equipment(e, ctx)}</span>
          </span>
          {!grid && <ChevronRight size={18} />}
        </button>
      ))}
    </div>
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
      {grouped ? (
        <Categories
          key={query}
          t={t}
          groups={zones.flatMap((zone, id) => {
            const matches = results.filter((ex) => ex.zone === id)
            return matches.length
              ? [
                  {
                    id,
                    title: zone[l],
                    count: matches.length,
                    content: cards(matches),
                  },
                ]
              : []
          })}
        />
      ) : (
        cards(results)
      )}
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
type ProgramProps = Context & {
  programs: Program[]
  history: Entry[]
  save: (programs: Program[]) => void
  launch?: (slot: Slot, rotation?: number) => void
}

export function FreeWorkout(props: ProgramProps) {
  const { t, launch } = props
  const [browse, show] = useState(false)
  useBack(() => show(false), 1, browse)
  return (
    <>
      <button
        className="primary"
        onClick={() => launch?.({ place: 0, minutes: 15 })}
      >
        <Plus size={18} />
        {t('Créer ma séance', 'Create my workout')}
      </button>
      <button
        className="between"
        aria-expanded={browse}
        onClick={() => show(!browse)}
      >
        {t('Lancer un programme existant', 'Start an existing program')}
        <ChevronRight />
      </button>
      {browse && <ProgramList {...props} />}
    </>
  )
}

function TrackDetails({
  track,
  history,
  launch,
  p,
  l,
  t,
}: Pick<ProgramProps, 'p' | 'l' | 't' | 'history' | 'launch'> & {
  track: Track
}) {
  const [variant, choose] = useState<number>()
  const completed = history.filter(
    (e) => e.free && e.trackId === track.id && e.sets.length,
  ).length
  const size = track.sessions.length
  const rotation =
    variant != null ? completed - (completed % size) + variant : completed
  const { session, index } = workoutFor(p, undefined, {
    trackId: track.id,
    rotation,
  })
  return (
    <div className="stack track-details">
      <p>{track.description[l]}</p>
      <ProgramSessions
        p={p}
        l={l}
        t={t}
        track={track}
        selected={index % size}
        choose={choose}
      />
      <p>{session.cue[l]}</p>
      <button
        className="primary"
        disabled={!launch}
        onClick={() =>
          launch?.(
            {
              trackId: track.id,
              place: 0,
              minutes: track.minutes,
            },
            rotation,
          )
        }
      >
        {t('Préparer', 'Prepare')} · {track.minutes} min
      </button>
    </div>
  )
}

function ProgramList({
  p,
  l,
  t,
  programs,
  history,
  save,
  launch,
}: ProgramProps) {
  const [deleting, ask] = useState<Program>()
  const [open, expand] = useState<number[]>([])
  useBack(() => expand([]), 2, !!open.length)
  const personal = programs.map((program) => (
    <div className="row" key={program.name}>
      <button
        className="between"
        disabled={!launch}
        onClick={() =>
          launch?.({
            program,
            minutes: program.minutes,
            place: Math.max(
              0,
              p.places.findIndex((x) => x.name === program.location),
            ),
          })
        }
      >
        {program.name} · {program.minutes} min <ChevronRight size={18} />
      </button>
      <button
        className="icon remove"
        aria-label={t('Supprimer ', 'Delete ') + program.name}
        onClick={() => ask(program)}
      >
        <Trash2 size={18} />
      </button>
    </div>
  ))
  return (
    <>
      {!launch && (
        <p>
          {t(
            'Termine ou abandonne la séance en pause avant d’en lancer une autre.',
            'Finish or discard the paused workout before starting another.',
          )}
        </p>
      )}
      {deleting && (
        <Modal
          close={() => ask(undefined)}
          title={t('Supprimer ce programme ?', 'Delete program?')}
        >
          <strong>{deleting.name}</strong>
          <p>
            {t(
              'Les séances déjà planifiées et ton historique seront conservés.',
              'Scheduled workouts and your history will be kept.',
            )}
          </p>
          <button onClick={() => ask(undefined)}>
            {t('Annuler', 'Cancel')}
          </button>
          <button
            className="danger"
            onClick={() => {
              save(programs.filter((x) => x !== deleting))
              ask(undefined)
            }}
          >
            {t('Supprimer', 'Delete')}
          </button>
        </Modal>
      )}
      {!!programs.length && (
        <>
          <h2>{t('Mes programmes', 'My programs')}</h2>
          {personal}
        </>
      )}
      <div className="stack track-list">
        <button
          className="collapse-all"
          onClick={() => expand(open.length ? [] : tracks.map((_, i) => i))}
        >
          {open.length
            ? t('Tout replier', 'Collapse all')
            : t('Tout déplier', 'Expand all')}
        </button>
        {tracks.map((track, i) => (
          <section key={track.id}>
            <button
              className="ghost between"
              aria-expanded={open.includes(i)}
              aria-label={track.name[l]}
              onClick={() => expand(toggle(open, i))}
            >
              <span>
                <span className="track-label">{trackLabel(track, l)}</span>
                <strong>{track.name[l]}</strong>
                {track.theme[l]}
              </span>
              <ChevronRight size={20} />
            </button>
            {open.includes(i) && (
              <TrackDetails
                track={track}
                history={history}
                launch={launch}
                p={p}
                l={l}
                t={t}
              />
            )}
          </section>
        ))}
      </div>
    </>
  )
}

export function Library(props: ProgramProps) {
  const { p, patch, l, t } = props
  const [view, switchView] = useState(0)
  const [place, choose] = useState(0),
    [zone, filter] = useState(0),
    [equipmentId, material] = useState(0)
  const [visible, show] = useState(false),
    [grid, layout] = useState(false)
  const [page, open] = useState<Exercise | 'new'>()
  useBack(() => go(), 1, !!page)
  useBack(() => show(false), 1, !view && visible && !page)
  const all = t('Tous', 'All')
  const list = [...p.custom, ...catalog].filter(
    (e) =>
      (!place || e.gear.every((g) => p.places[place - 1].items.includes(g))) &&
      (!equipmentId ||
        (equipmentId === 1
          ? !e.gear.length
          : e.gear.includes(gearIds[equipmentId - 2]))) &&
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
          <PageHeader
            t={t}
            back={() => go()}
            title={
              page === 'new'
                ? t('Nouvel exercice', 'New exercise')
                : page.name[l]
            }
          />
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
              <ExerciseAnimation ex={page} />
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
      <div className="stack catalog" hidden={!!page}>
        <h1 className="tab-title">{t('Bibliothèque', 'Library')}</h1>
        <Segments
          items={[t('Exercices', 'Exercises'), t('Programmes', 'Programs')]}
          value={view}
          set={switchView}
        />
        {view === 1 ? (
          <ProgramList {...props} />
        ) : (
          <>
            <ExerciseList
              grouped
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
                        ...gearIds.map((id) => gear[id][l]),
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
            <footer className="library-actions">
              <button className="new-exercise" onClick={() => go('new')}>
                <Plus size={18} />
                {t('Nouvel exercice', 'New exercise')}
              </button>
            </footer>
          </>
        )}
      </div>
    </>
  )
}
