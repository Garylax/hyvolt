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
import { Setup } from './Setup'
import { Library, Prepare, Reminders, type Reminder } from './Extras'
import {
  initial,
  dateKey,
  done,
  type Profile,
  type Run,
  type Options,
} from './engine'
import { Player, clock, type Result } from './Player'
import { Week, weekdays, goals, places, Switch } from './ui'
import { zones } from './catalog'
import { enableSound } from './native'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
type Entry = Result & {
  date: string
  elapsed: number
  free: boolean
  early: boolean
  sets: { name: string[]; actual: number }[]
}
type Data = {
  version: 1
  profile: Profile
  ready: boolean
  l: number
  light: boolean
  run?: Run
  history: Entry[]
  reminder: Reminder
}
const key = 'hyvolt.v1'
function read(): Data {
  const raw = localStorage.getItem(key)
  if (raw) {
    const data: Data = JSON.parse(raw)
    if (data.run?.date !== dateKey()) delete data.run
    if (data.run) data.run.paused = true
    return data
  }
  return {
    version: 1,
    profile: initial,
    ready: false,
    l: 0,
    light: false,
    history: [],
    reminder: { days: [], time: '08:00' },
  }
}
function App() {
  const [data, set] = useState(read)
  const { profile: p, l, light, ready, run, history } = data
  const [tab, select] = useState(0),
    [page, open] = useState(run && done(run) ? 'play' : ''),
    [draft, edit] = useState(p)
  const [options, prepare] = useState<Options>()
  const [today, date] = useState(dateKey()),
    [error, fail] = useState(false)
  const day = (new Date().getDay() + 6) % 7,
    d = p.days[day]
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
    document.body.classList.toggle('light', light)
  }, [l, light])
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
    t('Programme', 'Plan'),
    t('Exercices', 'Exercises'),
  ]
  const days = weekdays[l].split(' ')
  const setup = !ready || page === 'profile'
  const playing = page === 'play' && run
  const trained = history.some((e) => !e.free && e.date === today)
  const scheduled = d.minutes > 0 && !d.sport && !trained
  function launch(free: boolean) {
    const intensity =
      p.max === null ? p.level : p.max < 8 ? 0 : p.max < 21 ? 1 : 2
    prepare({
      day,
      free,
      place: free ? 0 : d.place,
      minutes: free ? 15 : d.minutes,
      zone: -1,
      intensity,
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
          s.ex ? [{ name: s.ex.name, actual: run.actual[i] }] : [],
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
  const historyTitle = t('Historique', 'History')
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
          leave={() => {
            select(0)
            go()
          }}
          save={save}
        />
      ) : (
        <>
          <header>
            {page && !setup ? (
              <button
                className="ghost"
                aria-label={t('Retour', 'Back')}
                onClick={() => go()}
              >
                <ArrowLeft />
              </button>
            ) : (
              brand
            )}
            {setup ? (
              <div className="row">
                <button
                  className="ghost"
                  aria-label={t('Thème', 'Theme')}
                  onClick={() => change({ light: !light })}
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
              cancel={ready ? () => go() : undefined}
              finish={() => {
                change({ profile: draft, ready: true })
                select(ready ? 0 : 1)
                go()
              }}
            />
          ) : (
            <div className="stack content" key={page + tab}>
              {page === 'settings' ? (
                <>
                  <h1>{settings}</h1>
                  <button onClick={() => change({ l: 1 - l })}>
                    {l ? 'English → Français' : 'Français → English'}
                  </button>
                  <Switch
                    label={t('Mode clair', 'Light theme')}
                    on={light}
                    set={(light) => change({ light })}
                  />
                  <button
                    onClick={() => {
                      edit(p)
                      go('profile')
                    }}
                  >
                    {t(
                      'Modifier mon profil et mes lieux',
                      'Edit profile and locations',
                    )}
                  </button>
                  <Reminders
                    {...ctx}
                    value={data.reminder}
                    save={(reminder) => change({ reminder })}
                  />
                  <small>HYVOLT · ALPHA 0.1</small>
                </>
              ) : page === 'week' ? (
                <>
                  <h1>{t('Ma semaine', 'My week')}</h1>
                  <Week {...ctx} />
                  <button className="primary" onClick={() => go()}>
                    {t('Terminer', 'Done')}
                  </button>
                </>
              ) : page === 'history' ? (
                <>
                  <h1>{historyTitle}</h1>
                  {!history.length && (
                    <p>
                      {t(
                        'Tes séances terminées apparaîtront ici.',
                        'Completed workouts will appear here.',
                      )}
                    </p>
                  )}
                  {history.map((e, i) => (
                    <details key={i}>
                      <summary>
                        {e.date} · {clock(e.elapsed)} ·{' '}
                        {e.free ? t('Libre', 'Free') : tabs[1]}
                      </summary>
                      <p>
                        {e.early ? t('Écourtée · ', 'Shortened · ') : ''}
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
                        {t('Ajustement', 'Adjustment')}{' '}
                        {e.adjust > 0 ? '+' : ''}
                        {e.adjust}
                      </p>
                      {e.sets.map((s, j) => (
                        <p key={j}>
                          {s.name[l]} {s.actual ? '× ' + s.actual : ''}
                        </p>
                      ))}
                    </details>
                  ))}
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
                  <h1>{t('Ta semaine', 'Your week')}</h1>
                  <section>
                    {p.days.map((x, i) => (
                      <div
                        className={'line ' + (i === day ? 'current' : '')}
                        key={i}
                      >
                        <strong>{days[i]}</strong>
                        <span>
                          {x.minutes
                            ? (i === day && trained
                                ? t('Terminée', 'Done')
                                : x.sport || places(p)[x.place][l]) +
                              ' · ' +
                              x.minutes +
                              ' min'
                            : t('Repos', 'Rest')}
                        </span>
                      </div>
                    ))}
                  </section>
                  <button className="primary" onClick={() => select(0)}>
                    {tabs[0]}
                    <ArrowRight />
                  </button>
                  <button onClick={() => go('week')}>
                    {t('Modifier la semaine', 'Edit schedule')}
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
                  <h1>{tabs[0]}</h1>
                  {run ? (
                    <section className="stack">
                      <small>Pause · {clock(run.elapsed)}</small>
                      <h2>
                        {run.steps[run.index]?.ex?.name[l] ||
                          t('Repos', 'Rest')}
                      </h2>
                      <button
                        className="primary"
                        onClick={() => {
                          enableSound()
                          change({ run: { ...run, paused: false } })
                          go('play')
                        }}
                      >
                        {t('Reprendre', 'Resume')}
                      </button>
                    </section>
                  ) : (
                    <>
                      <section className="hero">
                        {trained ? (
                          <>
                            <CheckCircle2 />
                            <h2>{t('Séance enregistrée', 'Workout logged')}</h2>
                          </>
                        ) : d.minutes ? (
                          <>
                            <small>
                              {d.sport ? 'Cardio' : places(p)[d.place][l]}
                            </small>
                            <h2>{d.sport || goals[p.goal][l]}</h2>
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
                            <button
                              className="ghost"
                              onClick={() => launch(false)}
                            >
                              {t(
                                'J’ai plus ou moins de temps',
                                'I have more or less time',
                              )}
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
