import { useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { catalog, gear, zones, type Exercise } from './catalog'
import { generate, pool, type Options, type Run } from './engine'
import {
  type Context,
  places,
  Select,
  Switch,
  Multi,
  Pose,
  Avoid,
  Duration,
  weekdays,
} from './ui'
import { enableSound, native, remind } from './native'
import { clock } from './Player'
export function Library({ p, patch, l, t }: Context) {
  const [place, choose] = useState(0),
    [zone, filter] = useState(0),
    [add, create] = useState(false)
  const [name, title] = useState(''),
    [tip, advise] = useState(''),
    [category, assign] = useState(0),
    [items, equip] = useState<number[]>([]),
    [timed, time] = useState(false)
  const all = t('Tous', 'All')
  const list = [...p.custom, ...catalog].filter(
    (e) =>
      (!place || e.gear.every((g) => p.places[place - 1].includes(g))) &&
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
              pose: 'stand',
            }
            patch({ custom: [ex, ...p.custom] })
            title('')
            advise('')
            equip([])
            choose(0)
            filter(0)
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
        <h1>{t('Exercices', 'Exercises')}</h1>
        <button aria-label={t('Créer', 'Create')} onClick={() => create(true)}>
          <Plus />
        </button>
      </div>
      <div className="row">
        <Select
          items={[all, ...places(p).map((x) => x[l])]}
          value={place}
          set={choose}
          label={t('Matériel du lieu', 'Equipment')}
        />
        <Select
          label="Zone"
          items={[all, ...zones.map((x) => x[l])]}
          value={zone}
          set={filter}
        />
      </div>
      {!list.length && (
        <p>
          {t(
            'Aucun exercice. Change de filtre.',
            'No exercises. Change filters.',
          )}
        </p>
      )}
      {list.map((e, i) => (
        <section className="exercise" key={i}>
          <Pose ex={e} />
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
  const steps = generate(p, o).map((s, i) =>
    swaps[i] ? { ...s, ex: swaps[i] } : s,
  )
  const available = pool(p, o)
  const label = t('Remplacer', 'Replace')
  return (
    <>
      <h1>
        {o.free
          ? t('Séance libre', 'Free workout')
          : t('Ta séance', 'Your workout')}
      </h1>
      <section className="stack">
        <small>{t('Plus ou moins de temps ?', 'More or less time?')}</small>
        <Duration value={o.minutes} set={(minutes) => edit({ minutes })} />
        <Select
          label={t('Lieu', 'Location')}
          items={places(p).map((x) => x[l])}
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
      <h3>{t('Une douleur aujourd’hui ?', 'Any pain today?')}</h3>
      <p>
        {t(
          'Coche les zones à éviter aujourd’hui. Si tout va bien, continue.',
          'Select areas to avoid today. Otherwise continue.',
        )}
      </p>
      <Avoid l={l} value={o.avoid} set={(avoid) => edit({ avoid })} />
      {steps.length ? (
        <>
          <details>
            <summary>
              {t('Aperçu', 'Preview')} ·{' '}
              {clock(steps.reduce((n, s) => n + s.seconds, 0))}
            </summary>
            {steps.map((s, i) => {
              const e = s.ex
              if (!e)
                return (
                  <p key={i}>
                    {t('Repos', 'Rest')} · {s.seconds} s
                  </p>
                )
              const group = available.filter(
                (a) => a.zone === e.zone && a.timed === e.timed,
              )
              return (
                <div className="row between" key={i}>
                  <span>
                    {e.name[l]} · {e.timed ? s.seconds + ' s' : '× ' + s.reps}
                  </span>
                  {group.length > 1 && (
                    <button
                      aria-label={label + ' ' + e.name[l]}
                      onClick={() =>
                        replace({
                          ...swaps,
                          [i]: group[(group.indexOf(e) + 1) % group.length],
                        })
                      }
                    >
                      <RefreshCw size={18} />
                    </button>
                  )}
                </div>
              )
            })}
          </details>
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
                actual: steps.map((s) => s.reps),
                early: false,
              })
            }}
          >
            {t('Commencer', 'Start')}
          </button>
        </>
      ) : (
        <p>
          {t(
            'Aucune séance compatible. Vérifie la durée, le lieu et les zones.',
            'No workout available. Check duration, location and areas.',
          )}
        </p>
      )}
    </>
  )
}
export type Reminder = { days: number[]; time: string }
export function Reminders({
  value,
  save,
  l,
  t,
}: Context & { value: Reminder; save: (r: Reminder) => void }) {
  const [days, set] = useState(value.days),
    [time, change] = useState(value.time),
    [message, show] = useState('')
  return (
    <section className="stack">
      <strong>{t('Rappels de séance', 'Workout reminders')}</strong>
      {!native && (
        <p>
          {t(
            'Sur le web, les préférences sont enregistrées sans notification. Rappels disponibles sur Android.',
            'Web saves preferences only. Notifications are available on Android.',
          )}
        </p>
      )}
      <Multi
        items={weekdays[l].split(' ').map((d) => d.slice(0, 3))}
        value={days}
        set={set}
      />
      <input
        aria-label={t('Heure', 'Time')}
        type="time"
        value={time}
        onChange={(e) => change(e.target.value)}
      />
      <button
        disabled={!time}
        onClick={async () => {
          try {
            await remind(days, time, l)
            save({ time, days })
            show(t('Préférences enregistrées.', 'Preferences saved.'))
          } catch {
            show(
              t(
                'Vérifie les autorisations de notification puis réessaie.',
                'Check notification permissions and retry.',
              ),
            )
          }
        }}
      >
        {days.length ? t('Enregistrer', 'Save') : t('Désactiver', 'Disable')}
      </button>
      {message && <p role="status">{message}</p>}
    </section>
  )
}
