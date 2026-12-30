import { useBack } from './navigation'
import { useState } from 'react'
import {
  Bell,
  UserRound,
  SlidersHorizontal,
  CalendarDays,
  Download,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react'
import {
  type Context,
  Segments,
  Switch,
  Select,
  Duration,
  Wheel,
  two,
  Modal,
} from './ui'
import { type Reminder, native, allowReminders } from './native'
import { version, checkUpdates, type Update } from './releases'

function DownloadLink({ t, update }: Pick<Context, 't'> & { update: Update }) {
  return (
    <a className="download" href={update.url} target="_blank" rel="noreferrer">
      <Download size={18} />
      {t('Télécharger Hyvolt ', 'Download Hyvolt ')}
      {update.version}
    </a>
  )
}

function Updates({
  t,
  install,
}: Pick<Context, 't'> & { install: (update: Update) => void }) {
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
            const update = await checkUpdates()
            if (native && update) {
              set('idle')
              install(update)
            } else set(update)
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
          typeof state === 'object' && <DownloadLink update={state} t={t} />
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
  sounds,
  setSounds,
  appearance,
  open,
  reminder,
  save,
  reset,
  install,
}: Context & {
  install: (update: Update) => void
  reset: () => void
  theme: number
  language: (l: number) => void
  sounds: boolean
  setSounds: (on: boolean) => void
  appearance: (theme: number) => void
  open: (page: string) => void
  reminder: Reminder
  save: (r: Reminder) => void
}) {
  const [confirm, ask] = useState(false)
  const [failed, fail] = useState(false)
  const close = () => ask(false)
  return (
    <>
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
        <div className="stack">
          <small>{t('Thème', 'Theme')}</small>
          <Segments
            label={t('Thème', 'Theme')}
            items={[
              t('Clair', 'Light'),
              t('Sombre', 'Dark'),
              t('Système', 'System'),
            ]}
            value={theme}
            set={appearance}
          />
        </div>
        <Switch
          label={t('Bips de séance', 'Workout sounds')}
          on={sounds}
          set={setSounds}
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
        <ReminderSwitch value={reminder} set={save} t={t} />
        <button onClick={() => open('reminders')}>
          {t('Modifier mes rappels', 'Edit reminders')}
        </button>
        <Availability t={t} />
      </section>
      <Updates t={t} install={install} />
      <button
        className="danger"
        onClick={() => {
          fail(false)
          ask(true)
        }}
      >
        <Trash2 size={18} />
        {t('Réinitialiser complètement', 'Reset everything')}
      </button>
      {confirm && (
        <Modal
          title={t('Effacer toutes tes données ?', 'Erase all your data?')}
          close={close}
        >
          <p>
            {t(
              'Ton profil, tes programmes, tes exercices, tes rappels et ton historique seront définitivement supprimés de cet appareil.',
              'Your profile, programs, exercises, reminders and history will be permanently deleted from this device.',
            )}
          </p>
          {failed && (
            <p role="alert">
              {t(
                'Impossible d’effacer le stockage local.',
                'Could not clear local storage.',
              )}
            </p>
          )}
          <button onClick={close}>{t('Annuler', 'Cancel')}</button>
          <button
            className="danger"
            onClick={() => {
              try {
                reset()
              } catch {
                fail(true)
              }
            }}
          >
            {t('Tout effacer', 'Erase everything')}
          </button>
        </Modal>
      )}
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
function ReminderSwitch({ value, set, t }: Fields) {
  const [denied, report] = useState(false)
  const [approximate, warn] = useState(false)
  const [busy, wait] = useState(false)
  return (
    <>
      <Switch
        label={t('Me rappeler mes séances', 'Remind me about workouts')}
        on={value.enabled}
        set={async (enabled) => {
          if (busy) return
          report(false)
          warn(false)
          if (enabled && native) {
            wait(true)
            const granted = await allowReminders()
            wait(false)
            warn(granted === 'approximate')
            if (!granted) {
              report(true)
              return
            }
          }
          set({ ...value, enabled })
        }}
      />
      {approximate && (
        <p role="status">
          {t(
            'Sans autorisation des alarmes exactes, les rappels peuvent être décalés.',
            'Without exact alarms, reminders may be delayed.',
          )}
        </p>
      )}
      {denied && (
        <p role="alert">
          {t(
            'Autorise les notifications dans les réglages Android puis réessaie.',
            'Enable notifications in Android settings and retry.',
          )}
        </p>
      )}
    </>
  )
}
export function ReminderFields({ value: r, set, t }: Fields) {
  const [hour, minute] = r.time.split(':').map(Number)
  const change = (v: Partial<Reminder>) => set({ ...r, ...v })
  const [active, show] = useState(-1)
  useBack(() => show(-1), 2, active >= 0)
  const duplicate = new Set(r.delays).size !== r.delays.length
  return (
    <>
      <ReminderSwitch value={r} set={set} t={t} />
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
            <div className="time-wheels">
              <Wheel
                vertical
                label={t('Heures', 'Hours')}
                max={23}
                format={two}
                value={hour}
                set={(n) => change({ time: two(n) + ':' + two(minute) })}
              />
              <b aria-hidden>:</b>
              <Wheel
                vertical
                label="Minutes"
                max={59}
                format={two}
                value={minute}
                set={(n) => change({ time: two(hour) + ':' + two(n) })}
              />
            </div>
          </section>
          <strong>
            {t('Minutes avant la séance', 'Minutes before workout')}
          </strong>
          {r.delays.map((delay, i) => (
            <div key={i} className="reminder-delay">
              <div className="row">
                <button
                  aria-expanded={active === i}
                  onClick={() => show(active === i ? -1 : i)}
                >
                  {delay + ' min'} <Pencil size={18} />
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
                <Duration
                  min={0}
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
