import { useState } from 'react'
import { type Context, Segments, Switch, Multi, weekdays, Select } from './ui'
import { type Reminder, native } from './native'
import { ChevronDown } from 'lucide-react'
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
  const [show, toggle] = useState(false)
  return (
    <>
      <h1>{t('Réglages', 'Settings')}</h1>
      <section className="stack">
        <h2>{t('Mes préférences', 'My preferences')}</h2>
        <button
          className="between"
          aria-expanded={show}
          onClick={() => toggle(!show)}
        >
          {t('Langue', 'Language')} · {l ? 'English' : 'Français'}
          <ChevronDown />
        </button>
        {show &&
          ['Français', 'English'].map((x, i) => (
            <button
              key={i}
              aria-pressed={i === l}
              onClick={() => {
                language(i)
                toggle(false)
              }}
            >
              {x}
            </button>
          ))}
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
        <h2>{t('Mon programme', 'My plan')}</h2>
        {['profile', 'locations', 'week', 'calibration'].map((x, i) => (
          <button key={x} onClick={() => open(x)}>
            {
              [
                t('Modifier mon profil', 'Edit my profile'),
                t('Mes lieux et mon matériel', 'Locations and equipment'),
                t('Mon rythme', 'My schedule'),
                t('Calibration de mon niveau', 'My fitness calibration'),
              ][i]
            }
          </button>
        ))}
      </section>
      <section className="stack">
        <h2>Notifications</h2>
        <Switch
          label={t('Me rappeler mes séances', 'Remind me about workouts')}
          on={reminder.enabled}
          set={(enabled) => save({ ...reminder, enabled })}
        />
        <button onClick={() => open('reminders')}>
          {t('Modifier mes rappels', 'Edit reminders')}
        </button>
        {!native && (
          <p>
            {t(
              'Notifications disponibles sur Android uniquement.',
              'Notifications are only available on Android.',
            )}
          </p>
        )}
      </section>
      <small>HYVOLT · ALPHA 0.2</small>
    </>
  )
}
export function Reminders({
  value,
  save,
  l,
  t,
}: Context & { value: Reminder; save: (r: Reminder) => void }) {
  const [r, set] = useState(value)
  const delays = [15, 30, 60, 120]
  return (
    <>
      <h1>{t('Modifier mes rappels', 'Edit reminders')}</h1>
      <label>
        {t('Heure de séance', 'Workout time')}
        <input
          type="time"
          value={r.time}
          onChange={(e) => set({ ...r, time: e.target.value })}
        />
      </label>
      <p>
        {t(
          'Tous les jours prévus, sauf si tu limites les rappels aux jours suivants.',
          'All planned workouts unless you restrict reminders to these days.',
        )}
      </p>
      <Multi
        items={weekdays[l].split(' ').map((d) => d.slice(0, 3))}
        value={r.days}
        set={(days) => set({ ...r, days })}
      />
      <Select
        label={t(
          'Premier rappel avant la séance',
          'First reminder before workout',
        )}
        items={['15 min', '30 min', '1 h', '2 h']}
        value={delays.indexOf(r.delay)}
        set={(i) => set({ ...r, delay: delays[i] })}
      />
      <h3>{t('Nombre de rappels', 'Reminder count')}</h3>
      <Segments
        items={['1', '2', '3']}
        value={r.count - 1}
        set={(n) => set({ ...r, count: n + 1 })}
      />
      <p>
        {Array.from(
          { length: r.count },
          (_, i) =>
            '−' + Math.round((r.delay * (r.count - i)) / r.count) + ' min',
        ).join(' · ')}
      </p>
      <button disabled={!r.time} className="primary" onClick={() => save(r)}>
        {t('Enregistrer', 'Save')}
      </button>
    </>
  )
}
