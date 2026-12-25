import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Layers,
  Dumbbell,
  Activity,
  HeartPulse,
  Check,
  Mars,
  Venus,
  UserRound,
  Plus,
} from 'lucide-react'
import {
  type Context,
  goals,
  Duration,
  Avoid,
  Wheel,
  Segments,
  Select,
} from './ui'
import { gear } from './catalog'
import { modes, rhythmNames, Rhythm } from './Planning'
import { dateKey } from './schedule'

function Locations({ p, patch, t, l }: Context) {
  const [index, choose] = useState(0)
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
        overrides: Object.fromEntries(
          Object.entries(s.overrides).map(([key, d]) => [
            key,
            { ...d, place: place(d.place) },
          ]),
        ),
      },
    })
    choose(0)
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
          if (!!i !== multiple) i ? add() : remove(true)
        }}
      />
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
          <button className="ghost" onClick={() => remove()}>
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
      <button
        onClick={() => update({ items: all ? [] : gear.map((_, i) => i) })}
      >
        {all
          ? t('Tout décocher', 'Uncheck all')
          : t('Tout cocher', 'Check all')}
      </button>
      <section className="equipment">
        {gear.map((x, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={current.items.includes(i)}
              onChange={(e) =>
                update({
                  items: e.target.checked
                    ? [...current.items, i]
                    : current.items.filter((g) => g !== i),
                })
              }
            />
            {x[l]}
          </label>
        ))}
      </section>
    </>
  )
}

function Personal({ p, patch, t }: Context) {
  const Icon = [Mars, UserRound, Venus][p.sex]
  return (
    <>
      <p>
        {t(
          'Facultatif · sur cet appareil uniquement.',
          'Optional · stored on this device only.',
        )}
      </p>
      {[
        t('Âge', 'Age'),
        t('Taille (cm)', 'Height (cm)'),
        t('Poids (kg)', 'Weight (kg)'),
      ].map((label, i) => (
        <label key={i}>
          {label}
          <input
            type="number"
            min="0"
            value={p.personal[i]}
            onChange={(e) =>
              patch({
                personal: p.personal.map((x, j) =>
                  j === i ? e.target.value : x,
                ),
              })
            }
          />
        </label>
      ))}
      <strong className="row">
        <Icon key={p.sex} />
        {t('Sexe', 'Sex')}
      </strong>
      <Segments
        items={[
          t('Homme', 'Male'),
          t('Neutre', 'Neutral'),
          t('Femme', 'Female'),
        ]}
        value={p.sex}
        set={(sex) => patch({ sex })}
      />
    </>
  )
}

function Calibration({ p, patch, t, skip }: Context & { skip: () => void }) {
  const [disabled, disable] = useState<number[]>([])
  const [previous, remember] = useState(p.maxima.map((m) => m ?? -1))
  return (
    <>
      <button onClick={skip}>{t('Je débute', 'I’m just starting')}</button>
      <p>
        {t(
          'Échauffe-toi avant de tester tes maximums. Chaque test est facultatif.',
          'Warm up before testing your limits. Every test is optional.',
        )}
      </p>
      {[
        t('Pompes', 'Push-ups'),
        t('Tractions', 'Pull-ups'),
        t('Squats', 'Squats'),
        t('Gainage', 'Plank'),
      ].map((label, i) => {
        if (i === 1 && !p.places.some((x) => x.items.includes(2))) return null
        const unknown = disabled.includes(i)
        function set(n: number | null) {
          patch({
            maxima: p.maxima.map((m, j) =>
              j === i ? (n === -1 ? null : n) : m,
            ),
          })
          if (n !== null) remember(previous.map((m, j) => (j === i ? n : m)))
        }
        return (
          <section key={i}>
            <div className="row between">
              <strong>{label}</strong>
              <button
                aria-pressed={unknown}
                onClick={() => {
                  disable(
                    unknown
                      ? disabled.filter((j) => j !== i)
                      : [...disabled, i],
                  )
                  set(unknown ? previous[i] : null)
                }}
              >
                {t('Je ne sais pas', 'I don’t know')}
              </button>
            </div>
            <Wheel
              min={-1}
              disabled={unknown}
              label={i === 3 ? 's' : t('répétitions', 'reps')}
              value={previous[i]}
              max={i === 3 ? 600 : 200}
              set={set}
            />
          </section>
        )
      })}
      {p.maxima.every((m) => m === null) && (
        <p>
          {t(
            'Départ prudent selon ton objectif et ton rythme actuel. Tes bilans guideront la suite.',
            'Start gently based on your goal and current routine. Workout reviews will guide adjustments.',
          )}
        </p>
      )}
    </>
  )
}

export type Editor = 'profile' | 'locations' | 'week' | 'calibration'
export function Setup(
  props: Context & { finish: (beginner?: boolean) => void; editor?: Editor },
) {
  const { p, patch, t, l, editor, finish } = props
  const [i, move] = useState(-1)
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
    t('Des zones à éviter ?', 'Any areas to avoid?'),
    t('Mes informations', 'My details'),
    t('Calibration de mon niveau', 'My fitness calibration'),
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
        profile: [0, 1, 2, 6, 7],
        locations: [3],
        week: [4, 5],
        calibration: [8],
      }[editor]
    : [i]
  const validPlaces = p.places.every((x) => x.name.trim())
  const validSchedule =
    p.schedule.mode === 'regular' || p.schedule.days.some((d) => d.minutes)
  const last = i === questions.length - 1
  function go(n: number) {
    move(n)
    window.scrollTo(0, 0)
  }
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
        <button className="primary" onClick={() => go(0)}>
          {t('Commencer', 'Start')}
          <ArrowRight />
        </button>
      </div>
    )
  return (
    <div className="setup">
      {editor ? (
        <h1>{titles[editor]}</h1>
      ) : (
        <>
          <progress value={i + 1} max={questions.length} />
          <small>
            {t('Mon profil', 'My profile')} · {i + 1} / {questions.length}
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
                patch(
                  editor
                    ? { usual }
                    : {
                        usual,
                        schedule: {
                          ...p.schedule,
                          duration: usual,
                          days: p.schedule.days.map((d) => ({
                            ...d,
                            minutes: d.minutes ? usual : 0,
                          })),
                        },
                      },
                )
              }
            />
          )}
          {n === 3 && <Locations {...props} />}
          {n === 4 &&
            rhythmNames(t).map((label, j) => (
              <button
                key={j}
                aria-pressed={p.schedule.mode === modes[j]}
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
                {label}
              </button>
            ))}
          {n === 5 && <Rhythm {...props} />}
          {n === 6 && (
            <Avoid l={l} value={p.avoid} set={(avoid) => patch({ avoid })} />
          )}
          {n === 7 && <Personal {...props} />}
          {n === 8 && <Calibration {...props} skip={() => finish(true)} />}
        </div>
      ))}
      {sections.includes(3) && !validPlaces && (
        <p>{t('Donne un nom à chaque lieu.', 'Name each location.')}</p>
      )}
      <footer>
        {!editor && (
          <button aria-label={t('Retour', 'Back')} onClick={() => go(i - 1)}>
            <ArrowLeft />
          </button>
        )}
        <button
          className="primary"
          disabled={
            (sections.includes(3) && !validPlaces) ||
            (sections.includes(5) && !validSchedule)
          }
          onClick={() => {
            if (
              i === 3 &&
              !p.places.some((x) => x.items.includes(2)) &&
              p.maxima[1] !== null
            )
              patch({ maxima: p.maxima.map((m, j) => (j === 1 ? null : m)) })
            if (editor || last) finish()
            else go(i + 1)
          }}
        >
          {editor
            ? t('Enregistrer', 'Save')
            : last
              ? t('Créer mon programme', 'Create my plan')
              : t('Continuer', 'Continue')}
          <ArrowRight size={20} />
        </button>
      </footer>
    </div>
  )
}
