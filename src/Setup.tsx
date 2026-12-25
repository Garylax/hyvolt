import { useBack } from './navigation'
import { Injuries } from './Injuries'
import { useState } from 'react'
import {
  ArrowRight,
  Layers,
  Dumbbell,
  Activity,
  HeartPulse,
  Check,
  Mars,
  Venus,
  Trash2,
  CalendarDays,
  Repeat2,
  SlidersHorizontal,
  Plus,
} from 'lucide-react'
import {
  type Context,
  goals,
  Equipment,
  clock,
  Duration,
  Back,
  Modal,
  Wheel,
  Segments,
  Select,
} from './ui'
import { ReminderFields } from './Settings'
import { type Reminder } from './native'
import { gear } from './catalog'
import { modes, rhythmNames, Rhythm } from './Planning'
import { dateKey } from './schedule'

function Locations({ p, patch, t, l }: Context) {
  const [index, choose] = useState(0)
  const [deleting, ask] = useState<boolean>()
  const multiple = p.places.length > 1
  const current = p.places[index]
  const update = (v: Partial<typeof current>) =>
    patch({
      places: p.places.map((x, i) => (index === i ? { ...x, ...v } : x)),
    })
  function add() {
    choose(p.places.length)
    patch({ places: [...p.places, { name: '', items: [] }] })
  }
  function remove(single = false) {
    const place = (n: number) =>
      single || n === index ? 0 : n > index ? n - 1 : n
    const s = p.schedule
    patch({
      places: single
        ? p.places.slice(0, 1)
        : p.places.filter((_, i) => i !== index),
      schedule: {
        ...s,
        days: s.days.map((d) => ({ ...d, place: place(d.place) })),
        place: place(s.place),
        overrides: Object.fromEntries(
          Object.entries(s.overrides ?? {}).map(([day, d]) => [
            day,
            { ...d, place: place(d.place) },
          ]),
        ),
      },
    })
    choose(0)
    ask(undefined)
  }
  const all = current.items.length === gear.length
  return (
    <>
      <Segments
        items={[
          t('Toujours au même endroit', 'Always in one place'),
          t('À différents endroits', 'In different places'),
        ]}
        value={Number(multiple)}
        set={(i) => {
          if (!!i !== multiple) i ? add() : ask(true)
        }}
      />
      {deleting != null && (
        <Modal
          title={t('Confirmer la suppression ?', 'Confirm deletion?')}
          close={() => ask(undefined)}
        >
          <p>
            {deleting
              ? t(
                  'Seul le premier lieu sera conservé.',
                  'Only the first location will be kept.',
                )
              : t(
                  'Supprimer ce lieu et son matériel',
                  'Remove this location and its equipment',
                ) +
                ' · ' +
                current.name}
          </p>
          <button onClick={() => ask(undefined)}>
            {t('Annuler', 'Cancel')}
          </button>
          <button className="danger" onClick={() => remove(deleting)}>
            {t('Supprimer', 'Delete')}
          </button>
        </Modal>
      )}
      {multiple && (
        <>
          <div className="chips">
            {p.places.map((x, i) => (
              <button
                key={i}
                aria-pressed={index === i}
                onClick={() => choose(i)}
              >
                {x.name.trim() || t('Lieu ', 'Place ') + (i + 1)}
              </button>
            ))}
            <button onClick={add}>
              <Plus />
              {t('Ajouter', 'Add')}
            </button>
          </div>
          <button className="remove" onClick={() => ask(false)}>
            <Trash2 size={18} />
            {t('Supprimer ce lieu', 'Remove this location')}
          </button>
        </>
      )}
      <label>
        {t('Nom du lieu', 'Location name')}
        <input
          required
          maxLength={40}
          value={current.name}
          placeholder={t('Ex. Maison', 'E.g. Home')}
          onChange={(e) => update({ name: e.target.value })}
        />
      </label>
      <h2>{t('Matériel à disposition', 'Available equipment')}</h2>
      <label className="check compact">
        <input
          type="checkbox"
          checked={all}
          onChange={() => update({ items: all ? [] : gear.map((_, i) => i) })}
        />
        {all
          ? t('Tout décocher', 'Uncheck all')
          : t('Tout cocher', 'Check all')}
      </label>
      <Equipment
        items={current.items}
        l={l}
        set={(items) => update({ items })}
      />
    </>
  )
}

function Personal({ p, patch, t }: Context) {
  return (
    <>
      <p>
        {t(
          'Facultatif · sur cet appareil uniquement.',
          'Optional · stored on this device only.',
        )}
      </p>
      <section className="personal">
        {[
          t('Âge', 'Age'),
          t('Taille (cm)', 'Height (cm)'),
          t('Poids (kg)', 'Weight (kg)'),
        ].map((label, i) => {
          const start = [30, 170, 70][i]
          const value = p.personal[i]
          function change(n: number | null) {
            patch({
              personal: p.personal.map((v, j) =>
                i === j ? (n === null ? '' : String(n)) : v,
              ),
            })
          }
          return (
            <div key={i}>
              <div className="row between">
                <strong>{label}</strong>
                <button
                  className="ghost"
                  aria-pressed={!!value}
                  onClick={() => change(value ? null : start)}
                >
                  {value ? t('Effacer', 'Clear') : t('Choisir', 'Set')}
                </button>
              </div>
              <Wheel
                min={[1, 50, 10][i]}
                max={[120, 250, 350][i]}
                jumps={[1, 5]}
                label={label}
                value={value ? Number(value) : start}
                set={change}
              />
            </div>
          )
        })}
      </section>
      <strong>{t('Sexe', 'Sex')}</strong>
      <div className="segments">
        {[Mars, Venus].map((Icon, i) => (
          <button
            key={i}
            aria-pressed={p.sex === i}
            onClick={() => patch({ sex: p.sex === i ? -1 : i })}
          >
            <Icon />
            {i ? t('Femme', 'Female') : t('Homme', 'Male')}
          </button>
        ))}
      </div>
    </>
  )
}

function Calibration({
  p,
  patch,
  t,
  skip,
  beginner,
}: Context & { skip: () => void; beginner: boolean }) {
  const [baseline] = useState(p.maxima)
  const [disabled, disable] = useState<number[]>([])
  const [previous, remember] = useState(p.maxima)
  return (
    <>
      <p>
        {t(
          'Après échauffement, indique le maximum de répétitions d’affilée pour chaque exercice et le temps maximal tenu en gainage. Chaque test est facultatif.',
          'Warm up, then enter your maximum consecutive reps and longest plank hold. Every test is optional.',
        )}
      </p>
      <p>
        {t(
          'Refais le point chaque mois pour suivre tes progrès et ajuster tes programmes.',
          'Retest monthly to track progress and update your plans.',
        )}
      </p>
      <button className="skip-test" aria-pressed={beginner} onClick={skip}>
        {beginner
          ? t('Rétablir mes valeurs', 'Restore my results')
          : t(
              'Je débute · passer la calibration',
              'I’m new · skip calibration',
            )}
      </button>
      {beginner ? (
        <p>
          {t(
            'Sauvegarde pour repartir sans test.',
            'Save to start without a test.',
          )}
        </p>
      ) : (
        <>
          {[
            t('Pompes', 'Push-ups'),
            t('Tractions', 'Pull-ups'),
            t('Squats', 'Squats'),
            t('Gainage', 'Plank'),
          ].map((label, i) => {
            if (i === 1 && !p.places.some((x) => x.items.includes(2)))
              return null
            const unknown = disabled.includes(i)
            function change(n: number | null) {
              patch({ maxima: p.maxima.map((m, j) => (i === j ? n : m)) })
            }
            const unit = i === 3 ? 'mm:ss' : t('rép.', 'reps')
            return (
              <section className="calibration" key={i}>
                <div className="row between">
                  <strong>
                    {label} <small>{unit}</small>
                  </strong>
                  <button
                    aria-pressed={unknown}
                    onClick={() => {
                      disable(
                        unknown
                          ? disabled.filter((j) => j !== i)
                          : [...disabled, i],
                      )
                      if (!unknown)
                        remember(
                          previous.map((v, j) => (j === i ? p.maxima[i] : v)),
                        )
                      change(unknown ? previous[i] : null)
                    }}
                  >
                    {t('Je ne sais pas', 'I don’t know')}
                  </button>
                </div>
                {baseline[i] != null && (
                  <p>
                    {t('Dernier maximum', 'Previous best')} ·{' '}
                    {i === 3 ? clock(baseline[i]) : baseline[i]}
                  </p>
                )}
                <Wheel
                  min={-1}
                  max={i === 3 ? 600 : 200}
                  label={label + ' · ' + unit}
                  jumps={i === 3 ? [30] : [1, 5]}
                  unit={i === 3 ? 's' : ''}
                  disabled={unknown}
                  format={i === 3 ? clock : String}
                  value={(unknown ? previous[i] : p.maxima[i]) ?? -1}
                  set={(n) => change(n === -1 ? null : n)}
                />
              </section>
            )
          })}
        </>
      )}
      {(beginner || p.maxima.every((m) => m === null)) && (
        <p>
          {t(
            'Départ prudent selon ton objectif et ton rythme actuel. Tes bilans guideront la suite.',
            'Start gently based on your goal and routine. Reviews will guide adjustments.',
          )}
        </p>
      )}
    </>
  )
}

export type Editor = 'profile' | 'locations' | 'week' | 'calibration'
export function Setup(
  props: Context & {
    reminder: Reminder
    finish: (beginner: boolean, reminder: Reminder) => void
    editor?: Editor
  },
) {
  const { p, patch, t, l, editor, finish } = props
  const [i, move] = useState(-1)
  const [beginner, skip] = useState(false)
  const [reminder, setReminder] = useState(props.reminder)
  const questions = [
    t('Quel est ton objectif ?', 'What is your goal?'),
    t(
      'Combien de séances fais-tu par semaine ?',
      'How often do you train each week?',
    ),
    t(
      'Combien de temps dure une séance habituelle ?',
      'How long do you usually train?',
    ),
    t('Où t’entraînes-tu ?', 'Where do you train?'),
    t('Quel rythme vises-tu ?', 'What’s your target schedule?'),
    t('Mon rythme', 'My schedule'),
    t('Mes blessures', 'My injuries'),
    t('Mes informations', 'My details'),
    t('Tes maximums', 'Your maximums'),
    t('Un rappel pour tes séances ?', 'Workout reminders?'),
  ]
  const descriptions = [
    t('Combiner muscle et endurance', 'Balance strength and stamina'),
    t('Développer ta force', 'Build your strength'),
    t('Tenir plus longtemps', 'Keep going for longer'),
    t('Reprendre en douceur', 'Ease back into training'),
  ]
  const titles = {
    profile: t('Mon profil', 'My profile'),
    locations: t('Mes lieux', 'My locations'),
    week: questions[5],
    calibration: questions[8],
  }
  const sections = editor
    ? {
        profile: [0, 6, 7],
        locations: [3],
        week: [4, 5],
        calibration: [8],
      }[editor]
    : [i]
  const validPlaces = p.places.every((x) => x.name.trim())
  const validSchedule =
    p.schedule.mode === 'regular' || p.schedule.days.some((d) => d.minutes)
  const total = questions.length - Number(!p.frequency)
  const step = i + 1 - Number(!p.frequency && i > 2)
  const last = i === questions.length - 1
  function go(n: number) {
    if (n === 8) skip(false)
    move(n === 2 && !p.frequency ? (i === 3 ? 1 : 3) : n)
    window.scrollTo(0, 0)
  }
  useBack(() => go(i - 1), 1, !editor && i >= 0)
  if (!editor && i < 0)
    return (
      <div className="setup welcome">
        <div className="brand">
          HY<span>V</span>OLT
        </div>
        <h1>
          {t(
            'Muscle et endurance, sans compromis.',
            'Strength and stamina without compromise.',
          )}
        </h1>
        <footer>
          <button className="primary" onClick={() => go(0)}>
            {t('Commencer', 'Start')}
            <ArrowRight />
          </button>
        </footer>
      </div>
    )
  return (
    <div className="setup" key={editor ?? i}>
      {editor ? (
        <h1>{titles[editor]}</h1>
      ) : (
        <>
          <progress value={step} max={total} />
          <small>
            {t('Mon profil', 'My profile')} · {step} / {total}
          </small>
        </>
      )}
      {sections.map((n) => (
        <div className="stack" key={n}>
          {!editor ? (
            <h1>{questions[n]}</h1>
          ) : editor === 'profile' ? (
            <h2>{questions[n]}</h2>
          ) : null}
          {n === 0 &&
            (editor ? (
              <Select
                label={t('Objectif', 'Goal')}
                items={goals.map((g) => g[l])}
                value={p.goal}
                set={(goal) => patch({ goal })}
              />
            ) : (
              goals.map((x, j) => {
                const Icon = [Layers, Dumbbell, Activity, HeartPulse][j],
                  selected = p.goal === j
                return (
                  <button
                    key={j}
                    className="choice"
                    aria-pressed={selected}
                    onClick={() => patch({ goal: j })}
                  >
                    <span className="symbol">
                      <Icon />
                    </span>
                    <span>
                      <strong>{x[l]}</strong>
                      <em>{descriptions[j]}</em>
                    </span>
                    <i>{selected && <Check size={16} />}</i>
                  </button>
                )
              })
            ))}
          {n === 1 && (
            <div className="grid">
              {Array.from({ length: 8 }, (_, frequency) => (
                <button
                  key={frequency}
                  aria-pressed={frequency === p.frequency}
                  onClick={() => patch({ frequency })}
                >
                  {frequency}
                </button>
              ))}
            </div>
          )}
          {n === 2 && (
            <Duration
              value={p.usual}
              set={(usual) =>
                patch({
                  usual,
                  schedule: {
                    ...p.schedule,
                    duration: usual,
                    days: p.schedule.days.map((d) => ({
                      ...d,
                      minutes: d.minutes ? usual : 0,
                    })),
                  },
                })
              }
            />
          )}
          {n === 3 && <Locations {...props} />}
          {n === 4 &&
            rhythmNames(t).map((label, j) => {
              const Icon = [CalendarDays, Repeat2, SlidersHorizontal][j]
              const selected = p.schedule.mode === modes[j]
              return (
                <button
                  key={j}
                  className="choice"
                  aria-label={label}
                  aria-pressed={selected}
                  onClick={() =>
                    patch({
                      schedule: {
                        ...p.schedule,
                        mode: modes[j],
                        anchor:
                          p.schedule.mode === 'regular'
                            ? p.schedule.anchor
                            : dateKey(),
                      },
                    })
                  }
                >
                  <span className="symbol">
                    <Icon />
                  </span>
                  <span>
                    <strong>{label}</strong>
                    <em>
                      {
                        [
                          t(
                            'Les mêmes jours chaque semaine, une durée commune.',
                            'Same weekdays and duration every week.',
                          ),
                          t(
                            'Un intervalle en jours, toujours la même durée.',
                            'A set number of days apart, always the same duration.',
                          ),
                          t(
                            'Une durée et un lieu pour chaque jour choisi.',
                            'Choose a duration and place for each weekday.',
                          ),
                        ][j]
                      }
                    </em>
                  </span>
                  <i>{selected && <Check size={16} />}</i>
                </button>
              )
            })}
          {n === 5 && <Rhythm {...props} />}
          {n === 6 && <Injuries {...props} />}
          {n === 7 && <Personal {...props} />}
          {n === 8 && (
            <Calibration
              {...props}
              beginner={beginner}
              skip={() => {
                skip(!beginner)
                if (!editor) go(9)
              }}
            />
          )}
          {n === 9 && (
            <ReminderFields value={reminder} set={setReminder} t={t} />
          )}
        </div>
      ))}
      {sections.includes(3) && !validPlaces && (
        <p>{t('Donne un nom à chaque lieu.', 'Name each location.')}</p>
      )}
      <footer>
        {!editor && <Back t={t} onClick={() => go(i - 1)} footer />}
        <button
          className="primary"
          disabled={
            (sections.includes(3) && !validPlaces) ||
            (sections.includes(5) && !validSchedule) ||
            (last &&
              reminder.enabled &&
              new Set(reminder.delays).size !== reminder.delays.length)
          }
          onClick={() => {
            if (
              i === 3 &&
              !p.places.some((x) => x.items.includes(2)) &&
              p.maxima[1] !== null
            )
              patch({ maxima: p.maxima.map((m, j) => (j === 1 ? null : m)) })
            if (editor || last) finish(beginner, reminder)
            else go(i + 1)
          }}
        >
          {editor
            ? t('Sauvegarder', 'Save')
            : last
              ? t('Créer mon programme', 'Create my plan')
              : t('Continuer', 'Continue')}
          <ArrowRight size={20} />
        </button>
      </footer>
    </div>
  )
}
