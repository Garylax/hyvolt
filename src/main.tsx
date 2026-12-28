import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Zap,
  CalendarDays,
  LibraryBig,
  Settings,
  CalendarClock,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
} from 'lucide-react'
import { Setup, type Editor } from './Setup'
import { Prepare } from './Extras'
import { Library, FreeWorkout } from './Library'
import { History } from './History'
import { Avatar, Account } from './Account'
import { useBack } from './navigation'
import {
  read,
  pending,
  readPhoto,
  resetData,
  key,
  type Data,
  type Entry,
} from './storage'
import { optionsFor, done, resting, type Profile, type Options } from './engine'
import { Player, type Result } from './Player'
import { Back, clock, two } from './ui'
import { goals, savedName, trackById, workoutFor } from './programs'
import {
  dateKey,
  nextMonth,
  offset,
  planned,
  slotId,
  type Slot,
} from './schedule'
import { ScheduledRows, WeekView, Streak, RestDay } from './Planning'
import { useAndroidUpdate } from './Update'
import { SettingsMenu, Reminders } from './Settings'
import { enableSound, remind } from './native'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
function App() {
  const [photo, setPhoto] = useState(readPhoto)
  const [data, set] = useState(read)
  const { profile: p, l, theme, ready, run, history } = data
  const [trail, navigate] = useState([0]),
    [page, open] = useState(''),
    [draft, edit] = useState(p)
  const tab = trail.at(-1)!
  const [options, prepare] = useState<Options>()
  const [today, date] = useState(dateKey()),
    [error, fail] = useState(false)
  const day = planned(p.schedule, today)
  const todo = pending(day, today, history)
  const d = todo[0]
  const [detail, showDay] = useState('')
  const [parent, setParent] = useState('')
  const [reminderError, report] = useState(false)
  const light = theme === 0
  const dates = new Set(history.filter((e) => e.sets.length).map((e) => e.date))
  const editor = ['profile', 'locations', 'week', 'calibration'].includes(page)
    ? (page as Editor)
    : undefined
  function configure(name: string) {
    edit(p)
    setParent(page)
    go(name)
  }

  function change(v: Partial<Data>) {
    set((old) => ({ ...old, ...v }))
  }
  function reset() {
    const fresh = resetData()
    setPhoto('')
    set(fresh)
    edit(fresh.profile)
    prepare(undefined)
    report(false)
    setParent('')
    select(0)
  }
  function go(s = '') {
    showDay('')
    open(s)
    window.scrollTo(0, 0)
  }
  function select(i: number) {
    const previous = trail.indexOf(i)
    navigate(previous < 0 ? [...trail, i] : trail.slice(0, previous + 1))
    go()
  }
  function back() {
    if (detail) go(page)
    else if (page) go(editor || page === 'reminders' ? parent : '')
    else if (trail.length > 1) select(trail.at(-2)!)
  }
  const { screen, notice, install } = useAndroidUpdate(t)
  useBack(back, 0, ready && !screen)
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
    t('Programme', 'Plan'),
    t('Séances', 'Workouts'),
    t('Bibliothèque', 'Library'),
  ]

  const setup = !ready || !!editor
  const activeTrack = run?.options.trackId
    ? trackById.get(run.options.trackId)
    : undefined
  const playing = page === 'play' && run
  const trained = dates.has(today)
  const scheduled = !!d
  const single =
    todo.length === 1 && !d.program ? workoutFor(p, today, d) : undefined
  // An injury may have been added after this workout was paused.
  const blocked =
    !!run?.paused &&
    run.steps.some(
      (step, i) =>
        i >= (run.completed ?? run.index) &&
        step.ex &&
        resting(p, step.ex.zone, today),
    )
  function launch(slot: Slot, free = false, rotation?: number) {
    if (run) return
    prepare({ ...optionsFor(p, today, slot, free), rotation })
    go('prepare')
  }
  const programs = {
    programs: data.programs,
    history,
    save: (programs: Data['programs']) => change({ programs }),
    launch: run
      ? undefined
      : (slot: Slot, rotation?: number) => launch(slot, true, rotation),
  }
  function prepareButton(slot: Slot) {
    return (
      <button className="primary" onClick={() => launch(slot)}>
        {t('Préparer ma séance', 'Prepare workout')}
        <ArrowRight />
      </button>
    )
  }
  function save(result: Result) {
    if (!run) return
    const entry: Entry = {
      ...result,
      date: run.date,
      time: run.time ?? '—',
      name: savedName(run.options, l) || t('Séance libre', 'Free workout'),
      elapsed: run.elapsed,
      early: run.early,
      incomplete: run.skipped.some((i) => run.steps[i]?.kind === 'work'),
      free: run.options.free,
      slot: run.options.free ? undefined : slotId(run.options),
      trackId: run.options.trackId,
      sessionIndex: run.options.sessionIndex,
      sets: run.steps
        .slice(0, run.completed)
        .flatMap((s, i) =>
          s.kind === 'work' && s.ex && !run.skipped.includes(i)
            ? [{ name: s.ex.name }]
            : [],
        ),
    }
    const injuries = { ...p.injuries }
    if (result.restDays) {
      const end = dateKey(offset(today, result.restDays))
      for (const zone of result.pain)
        if (!injuries[zone] || injuries[zone] < end) injuries[zone] = end
    }
    change({
      history: [entry, ...history],
      profile: {
        ...p,
        progress: p.progress + result.adjust,
        injuries,
        avoid: p.avoid.filter((zone) => !result.pain.includes(zone)),
      },
      run: undefined,
    })
    select(2)
  }
  const settings = t('Réglages', 'Settings')
  const profileTitle = t('Mon profil', 'My profile')
  const brand = (
    <div className="brand">
      HY<span>V</span>OLT
    </div>
  )
  if (screen) return screen
  return (
    <main>
      {notice}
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
          sounds={data.sounds ?? true}
          run={run}
          blocked={blocked}
          history={history}
          update={(fn) =>
            set((old) => (old.run ? { ...old, run: fn(old.run) } : old))
          }
          abandon={() => {
            change({ run: undefined })
            select(0)
          }}
          leave={() => select(0)}
          save={save}
        />
      ) : page === 'prepare' && options ? (
        <Prepare
          {...ctx}
          options={options}
          leave={() => go(options.free && tab === 0 ? 'free' : '')}
          programs={data.programs}
          save={(programs) => change({ programs })}
          start={(r) => {
            if (data.sounds !== false) enableSound()
            const now = new Date()
            change({
              run: {
                ...r,
                date: dateKey(now),
                time: two(now.getHours()) + ':' + two(now.getMinutes()),
              },
            })
            go('play')
          }}
        />
      ) : (
        <>
          <header>
            {page || detail ? <Back t={t} onClick={back} /> : brand}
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
            ) : page || detail ? (
              brand
            ) : (
              <div className="row">
                <button
                  className="ghost"
                  aria-label={profileTitle}
                  onClick={() => go('account')}
                >
                  <Avatar photo={photo} />
                </button>
                <button
                  className="ghost"
                  aria-label={settings}
                  onClick={() => go('settings')}
                >
                  <Settings />
                </button>
              </div>
            )}
          </header>
          {setup ? (
            <Setup
              {...ctx}
              p={draft}
              patch={(v) => edit({ ...draft, ...v })}
              editor={editor}
              reminder={data.reminder}
              finish={(beginner, reminder) => {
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
                  reminder,
                  ...(!ready || editor === 'calibration'
                    ? { calibrationDue: nextMonth(dateKey()) }
                    : {}),
                  ...(!ready ? { since: dateKey() } : {}),
                })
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
              {page === 'free' ? (
                <FreeWorkout {...ctx} {...programs} />
              ) : page === 'account' ? (
                <Account
                  {...ctx}
                  history={history}
                  calibrate={() => configure('calibration')}
                  photo={photo}
                  setPhoto={setPhoto}
                />
              ) : page === 'settings' ? (
                <SettingsMenu
                  {...ctx}
                  reset={reset}
                  install={install}
                  theme={theme}
                  language={(l) => change({ l })}
                  sounds={data.sounds ?? true}
                  setSounds={(sounds) => change({ sounds })}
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
              ) : tab === 2 ? (
                <History
                  {...ctx}
                  dates={dates}
                  launch={run ? undefined : launch}
                  past={data.past}
                  history={history}
                  remove={(entry) =>
                    change({ history: history.filter((e) => e !== entry) })
                  }
                  day={detail}
                  detail={(day) => {
                    showDay(day)
                    window.scrollTo(0, 0)
                  }}
                />
              ) : tab === 3 ? (
                <Library {...ctx} {...programs} />
              ) : tab === 1 ? (
                <>
                  <h1>{tabs[1]}</h1>
                  <WeekView
                    {...ctx}
                    completed={dates}
                    programs={data.programs}
                    launch={run ? undefined : launch}
                    past={data.past}
                    history={history}
                    savePast={(past) => change({ past })}
                  />
                  <button onClick={() => configure('week')}>
                    {t('Modifier mon rythme', 'Edit schedule')}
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
                    <Streak dates={dates} t={t} open={() => select(2)} />
                  </div>
                  {today >= data.calibrationDue && (
                    <section className="stack">
                      <h2>
                        {t('Tes maximums du mois', 'Your monthly check-in')}
                      </h2>
                      <p>
                        {t(
                          'Refais la calibration pour mesurer tes progrès et adapter tes programmes à ton niveau actuel.',
                          'Retest your maximums to see your progress and update your plans for your current level.',
                        )}
                      </p>
                      <button onClick={() => configure('calibration')}>
                        {t('Recalibrer mon niveau', 'Recalibrate')}
                      </button>
                    </section>
                  )}
                  {run ? (
                    <section className="stack">
                      <small>
                        {done(run)
                          ? t('Bilan à compléter', 'Review pending')
                          : 'Pause'}{' '}
                        · {clock(run.elapsed)}
                      </small>
                      {activeTrack && (
                        <div>
                          <small>{goals[activeTrack.goal].name[l]}</small>
                          <p>
                            {savedName(run.options, l) || activeTrack.name[l]}
                          </p>
                        </div>
                      )}
                      <h2>
                        {done(run)
                          ? t('Mon bilan', 'My review')
                          : run.steps[run.index]?.ex?.name[l] ||
                            t('Repos', 'Rest')}
                      </h2>
                      <button
                        className="primary"
                        onClick={() => {
                          if (data.sounds !== false) enableSound()
                          if (!done(run) && !blocked)
                            change({ run: { ...run, paused: false } })
                          go('play')
                        }}
                      >
                        {done(run)
                          ? t('Faire le bilan', 'Review workout')
                          : blocked
                            ? t('Voir la séance', 'View workout')
                            : t('Reprendre', 'Resume')}
                      </button>
                    </section>
                  ) : (
                    <>
                      {todo.length > 1 ? (
                        <section className="stack day-workout scheduled">
                          <ScheduledRows
                            {...ctx}
                            date={today}
                            slots={todo}
                            prepare={prepareButton}
                          />
                        </section>
                      ) : scheduled ? (
                        <section className="hero scheduled">
                          {p.places.length > 1 && (
                            <small>{p.places[d.place].name}</small>
                          )}
                          {single && (
                            <small>{goals[single.track.goal].name[l]}</small>
                          )}
                          <h2>{d.program?.name ?? single?.track.name[l]}</h2>
                          {single && <span>{single.session.name[l]}</span>}
                          <b>{d.minutes} min</b>
                          {prepareButton(d)}
                        </section>
                      ) : trained ? (
                        <section className="hero">
                          <CheckCircle2 />
                          <h2>{t('Séance terminée', 'Workout complete')}</h2>
                        </section>
                      ) : (
                        <RestDay {...ctx} today={today} />
                      )}
                      <button
                        className={scheduled ? '' : 'primary'}
                        onClick={() => go('free')}
                      >
                        {t('Séance libre', 'Free workout')}
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          )}
          {!setup && !page && !detail && (
            <nav>
              {tabs.map((name, i) => {
                const Icon = [Zap, CalendarDays, CalendarClock, LibraryBig][i]
                return (
                  <button
                    key={i}
                    aria-current={tab === i ? 'page' : undefined}
                    onClick={() => select(i)}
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
