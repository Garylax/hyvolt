import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Zap,
  CalendarDays,
  Dumbbell,
  Settings,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
} from 'lucide-react'
import { Setup, type Editor } from './Setup'
import { Library, Prepare } from './Extras'
import {
  initial,
  intensity,
  done,
  type Profile,
  type Run,
  type Options,
} from './engine'
import { Player, clock, type Result } from './Player'
import { goals } from './ui'
import { dateKey, offset, planned, type Day } from './schedule'
import { WeekView, Calendar, Streak } from './Planning'
import { SettingsMenu, Reminders } from './Settings'
import { zones } from './catalog'
import { enableSound, type Reminder, remind } from './native'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
type Entry = Result & {
  date: string
  elapsed: number
  free: boolean
  early: boolean
  sets: { name: string[] }[]
}
type Data = {
  version: 2
  profile: Profile
  ready: boolean
  l: number
  theme: number
  past: Record<string, Day>
  since: string
  run?: Run
  history: Entry[]
  reminder: Reminder
}
const key = 'hyvolt.v2'
function read(): Data {
  try {
    const d: Data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      d?.version === 2 &&
      d.profile?.schedule?.days.length === 7 &&
      d.profile.places.length &&
      Array.isArray(d.history) &&
      d.reminder &&
      d.past &&
      Number.isFinite(Date.parse(d.since))
    ) {
      if (d.run?.date !== dateKey()) delete d.run
      if (d.run && !done(d.run)) d.run.paused = true
      return d
    }
  } catch {
    /* Start fresh if storage is unavailable or unreadable. */
  }
  return {
    version: 2,
    profile: initial,
    ready: false,
    l: 0,
    theme: 1,
    history: [],
    past: {},
    since: dateKey(),
    reminder: { enabled: false, days: [], time: '08:00', delay: 15, count: 1 },
  }
}
function App() {
  const [data, set] = useState(read)
  const { profile: p, l, theme, ready, run, history } = data
  const [tab, select] = useState(0),
    [page, open] = useState(''),
    [draft, edit] = useState(p)
  const [options, prepare] = useState<Options>()
  const [today, date] = useState(dateKey()),
    [error, fail] = useState(false)
  const day = (new Date().getDay() + 6) % 7,
    d = planned(p.schedule, today)
  const [parent, back] = useState('')
  const [reminderError, report] = useState(false)
  const light = theme === 0
  const dates = new Set(history.filter((e) => e.sets.length).map((e) => e.date))
  const editor = ['profile', 'locations', 'week', 'calibration'].includes(page)
    ? (page as Editor)
    : undefined
  function configure(name: string) {
    edit(p)
    back(page)
    go(name)
  }

  function change(v: Partial<Data>) {
    set((old) => ({ ...old, ...v }))
  }
  function go(s = '') {
    open(s)
    window.scrollTo(0, 0)
  }
  function t(fr: string, en: string) {
    return l ? en : fr
  }
  const ctx = {
    l,
    t,
    p,
    patch: (v: Partial<Profile>) => change({ profile: { ...p, ...v } }),
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      fail(false)
    } catch {
      fail(true)
    }
  }, [data])
  useEffect(() => {
    document.documentElement.lang = l ? 'en' : 'fr'
    const media = window.matchMedia?.('(prefers-color-scheme: light)')
    const apply = () =>
      document.body.classList.toggle(
        'light',
        light || (theme === 2 && !!media?.matches),
      )
    apply()
    media?.addEventListener('change', apply)
    return () => media?.removeEventListener('change', apply)
  }, [l, theme])
  useEffect(() => {
    if (!ready || data.since >= today) return
    const past = { ...data.past }
    for (let key = data.since; key < today; key = dateKey(offset(key, 1))) {
      const day = planned(p.schedule, key)
      if (day.minutes) past[key] = day
    }
    change({ past, since: today })
  }, [today, ready])
  useEffect(() => {
    let active = true
    remind(data.reminder, p.schedule, l)
      .then(() => {
        if (active && data.reminder.enabled) report(false)
      })
      .catch(() => {
        if (active) {
          report(true)
          if (data.reminder.enabled)
            change({ reminder: { ...data.reminder, enabled: false } })
        }
      })
    return () => {
      active = false
    }
  }, [data.reminder, p.schedule, l, today])
  useEffect(() => {
    function refresh() {
      date(dateKey())
    }
    const id = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  useEffect(() => {
    if (run && today !== run.date) {
      change({ run: undefined })
      go()
    }
  }, [today])
  const tabs = [
    t('Aujourd’hui', 'Today'),
    t('Mon programme', 'My plan'),
    t('Mes exercices', 'My exercises'),
  ]

  const setup = !ready || !!editor
  const playing = page === 'play' && run
  const trained = dates.has(today)
  const scheduled = d.minutes > 0 && !trained
  function launch(free: boolean) {
    prepare({
      day,
      free,
      place: free ? 0 : d.place,
      minutes: free ? 15 : d.minutes,
      zone: -1,
      intensity: intensity(p),
      avoid: [],
    })
    go('prepare')
  }
  function save(result: Result) {
    if (!run) return
    const entry: Entry = {
      ...result,
      date: run.date,
      elapsed: run.elapsed,
      early: run.early,
      free: run.options.free,
      sets: run.steps
        .slice(0, run.completed)
        .flatMap((s, i) =>
          s.kind === 'work' && s.ex && !run.skipped.includes(i)
            ? [{ name: s.ex.name }]
            : [],
        ),
    }
    change({
      history: [entry, ...history],
      profile: {
        ...p,
        progress: p.progress + result.adjust,
        avoid: [...new Set([...p.avoid, ...result.pain])],
      },
      run: undefined,
    })
    go('history')
  }
  const historyTitle = t('Mon historique', 'My history')
  const settings = t('Réglages', 'Settings')
  const brand = (
    <div className="brand">
      HY<span>V</span>OLT
    </div>
  )
  return (
    <main>
      {error && (
        <p role="alert">
          {t(
            'Stockage plein ou indisponible. Données non sauvegardées.',
            'Storage full or unavailable. Changes unsaved.',
          )}
        </p>
      )}
      {playing ? (
        <Player
          {...ctx}
          run={run}
          update={(fn) =>
            set((old) => (old.run ? { ...old, run: fn(old.run) } : old))
          }
          abandon={() => {
            change({ run: undefined })
            select(0)
            go()
          }}
          leave={() => {
            select(0)
            go()
          }}
          save={save}
        />
      ) : (
        <>
          <header>
            {page ? (
              <button
                className="ghost"
                aria-label={t('Retour', 'Back')}
                onClick={() => go(editor || page === 'reminders' ? parent : '')}
              >
                <ArrowLeft />
              </button>
            ) : (
              brand
            )}
            {!ready ? (
              <div className="row">
                <button
                  className="ghost"
                  aria-label={t('Thème', 'Theme')}
                  onClick={() => change({ theme: light ? 1 : 0 })}
                >
                  {light ? <Moon /> : <Sun />}
                </button>
                <button className="lang" onClick={() => change({ l: 1 - l })}>
                  {l ? 'FR' : 'EN'}
                </button>
              </div>
            ) : page ? (
              brand
            ) : (
              <button
                className="ghost"
                aria-label={settings}
                onClick={() => go('settings')}
              >
                <Settings />
              </button>
            )}
          </header>
          {setup ? (
            <Setup
              {...ctx}
              p={draft}
              patch={(v) => edit({ ...draft, ...v })}
              editor={editor}
              finish={(beginner) => {
                const maxima = draft.maxima.map((v, i) =>
                  beginner ||
                  (i === 1 && !draft.places.some((x) => x.items.includes(2)))
                    ? null
                    : v,
                )
                change({
                  profile: {
                    ...draft,
                    maxima,
                    places: draft.places.map((x) => ({
                      ...x,
                      name: x.name.trim(),
                    })),
                  },
                  ready: true,
                  ...(!ready ? { since: dateKey() } : {}),
                })
                if (!ready) select(0)
                go(ready ? parent : '')
              }}
            />
          ) : (
            <div className="stack content" key={page + tab}>
              {reminderError && (
                <p role="alert">
                  {t(
                    'Rappels indisponibles. Vérifie les autorisations puis réessaie.',
                    'Reminders unavailable. Check permissions and retry.',
                  )}
                </p>
              )}
              {page === 'settings' ? (
                <SettingsMenu
                  {...ctx}
                  theme={theme}
                  language={(l) => change({ l })}
                  appearance={(theme) => change({ theme })}
                  open={configure}
                  reminder={data.reminder}
                  save={(reminder) => change({ reminder })}
                />
              ) : page === 'reminders' ? (
                <Reminders
                  {...ctx}
                  value={data.reminder}
                  save={(reminder) => {
                    change({ reminder })
                    go('settings')
                  }}
                />
              ) : page === 'history' ? (
                <>
                  <h1>{historyTitle}</h1>
                  <Calendar l={l} t={t} dates={dates} past={data.past}>
                    {(month) => {
                      const entries = history.filter((e) =>
                        e.date.startsWith(month),
                      )
                      return !entries.length ? (
                        <p>
                          {t(
                            'Aucune séance ce mois-ci.',
                            'No workouts this month.',
                          )}
                        </p>
                      ) : (
                        entries.map((e, i) => {
                          const counts = new Map<string, number>()
                          for (const { name } of e.sets)
                            counts.set(name[l], (counts.get(name[l]) ?? 0) + 1)
                          return (
                            <details key={month + i}>
                              <summary>
                                {offset(e.date).toLocaleDateString(
                                  l ? 'en-GB' : 'fr-FR',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  },
                                )}{' '}
                                · {clock(e.elapsed)} ·{' '}
                                {e.free ? t('Libre', 'Free') : tabs[1]}
                              </summary>
                              <p>
                                {e.early
                                  ? t('Écourtée · ', 'Shortened · ')
                                  : ''}
                                {
                                  [
                                    t('Facile', 'Easy'),
                                    t('Juste', 'Right'),
                                    t('Dur', 'Hard'),
                                  ][e.difficulty]
                                }{' '}
                                ·{' '}
                                {e.fatigue
                                  ? t('Forte fatigue', 'High fatigue')
                                  : t('Fatigue normale', 'Normal fatigue')}
                              </p>
                              {e.pain.map((z) => (
                                <p key={z}>
                                  {t('Douleur', 'Pain')} · {zones[z][l]}
                                </p>
                              ))}
                              <p>
                                {t('Variation d’intensité', 'Intensity change')}{' '}
                                {e.adjust > 0 ? '+' : ''}
                                {e.adjust}
                              </p>
                              {Array.from(counts, ([name, n]) => (
                                <p key={name}>
                                  {name} · ×{n}
                                </p>
                              ))}
                              {!counts.size && (
                                <p>
                                  {t(
                                    'Aucun exercice validé',
                                    'No completed exercises',
                                  )}
                                </p>
                              )}
                            </details>
                          )
                        })
                      )
                    }}
                  </Calendar>
                  <button
                    className="primary"
                    onClick={() => {
                      select(0)
                      go()
                    }}
                  >
                    {tabs[0]}
                  </button>
                </>
              ) : page === 'prepare' && options ? (
                <Prepare
                  {...ctx}
                  options={options}
                  start={(r) => {
                    change({ run: { ...r, date: dateKey() } })
                    go('play')
                  }}
                />
              ) : tab === 2 ? (
                <Library {...ctx} />
              ) : tab === 1 ? (
                <>
                  <h1>{t('Ma semaine', 'My week')}</h1>
                  <WeekView {...ctx} completed={dates} past={data.past} />
                  <button className="primary" onClick={() => select(0)}>
                    {tabs[0]}
                    <ArrowRight />
                  </button>
                  <button onClick={() => configure('week')}>
                    {t('Modifier mon rythme', 'Edit schedule')}
                  </button>
                  <button className="ghost" onClick={() => go('history')}>
                    {historyTitle}
                  </button>
                </>
              ) : (
                <>
                  <small>
                    {new Date().toLocaleDateString(l ? 'en-GB' : 'fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    })}
                  </small>
                  <div className="row between">
                    <h1>{tabs[0]}</h1>
                    <Streak dates={dates} t={t} />
                  </div>
                  {run ? (
                    <section className="stack">
                      <small>
                        {done(run)
                          ? t('Bilan à compléter', 'Review pending')
                          : 'Pause'}{' '}
                        · {clock(run.elapsed)}
                      </small>
                      <h2>
                        {done(run)
                          ? t('Mon bilan', 'My review')
                          : run.steps[run.index]?.ex?.name[l] ||
                            t('Repos', 'Rest')}
                      </h2>
                      <button
                        className="primary"
                        onClick={() => {
                          enableSound()
                          if (!done(run))
                            change({ run: { ...run, paused: false } })
                          go('play')
                        }}
                      >
                        {done(run)
                          ? t('Faire le bilan', 'Review workout')
                          : t('Reprendre', 'Resume')}
                      </button>
                    </section>
                  ) : (
                    <>
                      <section className="hero">
                        {trained ? (
                          <>
                            <CheckCircle2 />
                            <h2>{t('Séance terminée', 'Workout complete')}</h2>
                          </>
                        ) : d.minutes ? (
                          <>
                            <small>{p.places[d.place].name}</small>
                            <h2>{goals[p.goal][l]}</h2>
                            <b>{d.minutes} min</b>
                          </>
                        ) : (
                          <h2>{t('Jour de repos', 'Rest day')}</h2>
                        )}
                        {scheduled && (
                          <>
                            <button
                              className="primary"
                              onClick={() => launch(false)}
                            >
                              {t('Préparer ma séance', 'Prepare workout')}
                              <ArrowRight />
                            </button>
                          </>
                        )}
                      </section>
                      <button
                        className={scheduled ? '' : 'primary'}
                        onClick={() => launch(true)}
                      >
                        {t('Séance libre', 'Free workout')}
                      </button>
                    </>
                  )}
                  <button className="ghost" onClick={() => go('history')}>
                    {historyTitle}
                  </button>
                </>
              )}
            </div>
          )}
          {!setup && !page && (
            <nav>
              {tabs.map((name, i) => {
                const Icon = [Zap, CalendarDays, Dumbbell][i]
                return (
                  <button
                    key={i}
                    aria-current={tab === i ? 'page' : undefined}
                    onClick={() => {
                      select(i)
                      go()
                    }}
                  >
                    <Icon />
                    {name}
                  </button>
                )
              })}
            </nav>
          )}
        </>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
