import { useState } from 'react'
import {
  Bell,
  UserRound,
  SlidersHorizontal,
  CalendarDays,
  Download,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react'
import { type Context, Segments, Switch, Select, Wheel, two } from './ui'
import { type Reminder, native } from './native'
import { version, checkUpdates, type Update } from './releases'

function Updates({ t }: Pick<Context, 't'>) {
  const [state, set] = useState<'idle' | 'busy' | 'error' | null | Update>(
    'idle',
  )
  return (
    <>
      <button
        disabled={state === 'busy'}
        onClick={async () => {
          set('busy')
          try {
            set(await checkUpdates())
          } catch {
            set('error')
          }
        }}
      >
        <RefreshCw size={20} />
        {state === 'busy'
          ? t('Vérification…', 'Checking…')
          : t('Vérifier les mises à jour', 'Check for updates')}
      </button>
      <div role="status" className="version">
        {state === null ? (
          <p>{t('Hyvolt est à jour.', 'Hyvolt is up to date.')}</p>
        ) : state === 'error' ? (
          <p>
            {t(
              'Vérification impossible. Vérifie ta connexion et réessaie plus tard.',
              'Couldn’t check for updates. Check your connection and try again later.',
            )}
          </p>
        ) : (
          typeof state === 'object' && (
            <a href={state.url} target="_blank" rel="noreferrer">
              <Download size={18} />
              {t('Télécharger Hyvolt ', 'Download Hyvolt ')}
              {state.version}
            </a>
          )
        )}
        <small>HYVOLT · {version}</small>
      </div>
    </>
  )
}
export function SettingsMenu({
  l,
  t,
  theme,
  language,
  appearance,
  open,
  reminder,
  save,
}: Context & {
  theme: number
  language: (l: number) => void
  appearance: (theme: number) => void
  open: (page: string) => void
  reminder: Reminder
  save: (r: Reminder) => void
}) {
  return (
    <>
      <h1>{t('Réglages', 'Settings')}</h1>
      <section className="stack">
        <h2>
          <UserRound />
          {t('Mon profil', 'My profile')}
        </h2>
        <button onClick={() => open('profile')}>
          {t('Modifier mon profil', 'Edit my profile')}
        </button>
      </section>
      <section className="stack">
        <h2>
          <SlidersHorizontal />
          {t('Mes préférences', 'My preferences')}
        </h2>
        <Select
          label={t('Langue', 'Language')}
          items={['Français', 'English']}
          value={l}
          set={language}
        />
        <small>{t('Thème', 'Theme')}</small>
        <Segments
          items={[
            t('Clair', 'Light'),
            t('Sombre', 'Dark'),
            t('Système', 'System'),
          ]}
          value={theme}
          set={appearance}
        />
      </section>
      <section className="stack">
        <h2>
          <CalendarDays />
          {t('Mon programme', 'My plan')}
        </h2>
        <button onClick={() => open('locations')}>
          {t('Mes lieux et mon matériel', 'Locations and equipment')}
        </button>
        <button onClick={() => open('week')}>
          {t('Mon rythme', 'My schedule')}
        </button>
        <button onClick={() => open('calibration')}>
          {t('Calibration de mon niveau', 'My fitness calibration')}
        </button>
      </section>
      <section className="stack">
        <h2>
          <Bell />
          {t('Mes notifications', 'My notifications')}
        </h2>
        <Switch
          label={t('Me rappeler mes séances', 'Remind me about workouts')}
          on={reminder.enabled}
          set={(enabled) => save({ ...reminder, enabled })}
        />
        <button onClick={() => open('reminders')}>
          {t('Modifier mes rappels', 'Edit reminders')}
        </button>
        <Availability t={t} />
      </section>
      <Updates t={t} />
    </>
  )
}

function Availability({ t }: Pick<Context, 't'>) {
  return native ? null : (
    <p>
      {t(
        'Notifications disponibles sur Android uniquement.',
        'Notifications are only available on Android.',
      )}
    </p>
  )
}

type Fields = { value: Reminder; set: (r: Reminder) => void; t: Context['t'] }
export function ReminderFields({ value: r, set, t }: Fields) {
  const [hour, minute] = r.time.split(':').map(Number)
  const change = (v: Partial<Reminder>) => set({ ...r, ...v })
  const [active, show] = useState(0)
  const duplicate = new Set(r.delays).size !== r.delays.length
  return (
    <>
      <Switch
        label={t('Me rappeler mes séances', 'Remind me about workouts')}
        on={r.enabled}
        set={(enabled) => change({ enabled })}
      />
      <Availability t={t} />
      {r.enabled && (
        <>
          <section className="stack">
            <strong>{t('Heure de séance', 'Workout time')}</strong>
            <p>
              {t(
                'La même heure pour tous les jours prévus.',
                'Same time on every scheduled day.',
              )}
            </p>
            <div className="clock">
              <Wheel
                label="h"
                value={hour}
                max={23}
                format={two}
                set={(h) => change({ time: two(h) + ':' + two(minute) })}
              />
              :
              <Wheel
                label="min"
                value={minute}
                max={59}
                format={two}
                set={(m) => change({ time: two(hour) + ':' + two(m) })}
              />
            </div>
          </section>
          <strong>
            {t('Minutes avant la séance', 'Minutes before workout')}
          </strong>
          {r.delays.map((delay, i) => (
            <div key={i}>
              <div className="row">
                <button
                  aria-expanded={active === i}
                  onClick={() => show(active === i ? -1 : i)}
                >
                  {delay + ' min'}
                </button>
                <button
                  className="icon"
                  disabled={r.delays.length === 1}
                  aria-label={
                    t('Supprimer le rappel', 'Remove reminder') + ' ' + (i + 1)
                  }
                  onClick={() => {
                    change({ delays: r.delays.filter((_, j) => j !== i) })
                    show(-1)
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              {active === i && (
                <Wheel
                  value={delay}
                  max={1440}
                  label="min"
                  set={(n) =>
                    change({
                      delays: r.delays.map((v, j) => (i === j ? n : v)),
                    })
                  }
                />
              )}
            </div>
          ))}
          {duplicate && (
            <p role="alert">
              {t('Choisis des délais différents.', 'Choose different times.')}
            </p>
          )}
          <button
            className="dashed"
            disabled={r.delays.length >= 1441}
            onClick={() => {
              let n = 5
              while (r.delays.includes(n)) n = (n + 1) % 1441
              show(r.delays.length)
              change({ delays: [...r.delays, n] })
            }}
          >
            <Plus />
            {t('Ajouter un rappel', 'Add reminder')}
          </button>
        </>
      )}
    </>
  )
}
export function Reminders({
  value,
  save,
  t,
}: Context & { value: Reminder; save: (r: Reminder) => void }) {
  const [r, set] = useState(value)
  return (
    <>
      <h1>{t('Modifier mes rappels', 'Edit reminders')}</h1>
      <ReminderFields value={r} set={set} t={t} />
      <footer>
        <button
          disabled={r.enabled && new Set(r.delays).size !== r.delays.length}
          className="primary"
          onClick={() => save(r)}
        >
          {t('Sauvegarder', 'Save')}
        </button>
      </footer>
    </>
  )
}
