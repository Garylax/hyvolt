import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Layers,
  Dumbbell,
  Activity,
  HeartPulse,
  Check,
} from 'lucide-react'
import {
  type Context,
  goals,
  levels,
  Locations,
  Week,
  Duration,
  Avoid,
} from './ui'
export function Setup(
  props: Context & { finish: () => void; cancel?: () => void },
) {
  const { p, patch, l, t, finish, cancel } = props
  const [i, go] = useState(0),
    [warm, start] = useState(-1)
  useEffect(() => {
    if (warm > 0) {
      const id = setTimeout(() => start(warm - 1), 1000)
      return () => clearTimeout(id)
    }
  }, [warm])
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
    t('Où peux-tu t’entraîner ?', 'Where can you train?'),
    t('Quel rythme vises-tu ?', 'What’s your target schedule?'),
    t('Quel est ton niveau ?', 'What’s your level?'),
    t('Envie de tester tes pompes ?', 'Try the push-up test?'),
    t('Des zones à éviter ?', 'Any areas to avoid?'),
    t('Tes données personnelles ?', 'Your personal details?'),
  ]
  const descriptions = [
    t('Combiner muscle et endurance', 'Balance strength and stamina'),
    t('Développer ta force', 'Build your strength'),
    t('Tenir plus longtemps', 'Keep going for longer'),
    t('Reprendre en douceur', 'Ease back into training'),
  ]
  const last = i === questions.length - 1
  const [suggested, suggest] = useState(false)
  function move(step: number) {
    if (step === 4 && !cancel && !suggested) {
      const count = Math.min(7, Math.max(2, p.frequency + 1))
      const sequence = [0, 4, 2, 6, 1, 3, 5].slice(0, count)
      patch({
        days: p.days.map((d, i) => ({
          ...d,
          minutes: sequence.includes(i) ? p.usual : 0,
        })),
      })
      suggest(true)
    }
    go(step)
    window.scrollTo(0, 0)
  }
  return (
    <div className="setup">
      <progress value={i + 1} max={questions.length} />
      <div className="row between">
        <small>{t('Ton profil', 'Your profile')}</small>
        <small>
          0{i + 1} / 0{questions.length}
        </small>
      </div>
      <h1>{questions[i]}</h1>
      <div className="stack" key={i}>
        {(i === 0 || i === 5) &&
          (i ? levels : goals).map((x, j) => {
            const Icon = [Layers, Dumbbell, Activity, HeartPulse][j]
            const selected = (i ? p.level : p.goal) === j
            return (
              <button
                key={j}
                className="choice"
                aria-pressed={selected}
                onClick={() => patch(i ? { level: j, max: null } : { goal: j })}
              >
                {!i && (
                  <span className="symbol">
                    <Icon />
                  </span>
                )}
                <span>
                  <strong>{x[l]}</strong>
                  {!i && <em>{descriptions[j]}</em>}
                </span>
                <i>{selected && <Check size={16} strokeWidth={3} />}</i>
              </button>
            )
          })}
        {i === 1 && (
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
        {i === 2 && (
          <Duration value={p.usual} set={(usual) => patch({ usual })} />
        )}
        {i === 3 && (
          <>
            <p>
              {t(
                'Personnalise chaque lieu. Tu choisiras ensuite le lieu de chaque séance.',
                'Customize each location. Next, assign one to each workout.',
              )}
            </p>
            <Locations {...props} />
          </>
        )}
        {i === 4 && (
          <>
            <p>
              {t(
                'Adapte les jours proposés. Chaque durée est un maximum. Un autre sport remplace la séance du jour.',
                'Adjust suggested days. Each duration is a limit. Other sports replace that day’s workout.',
              )}
            </p>
            <Week {...props} />
          </>
        )}
        {i === 6 && (
          <>
            <p>
              {t(
                'Test facultatif. En cas de douleur, passe cette étape.',
                'Optional test. Skip if you feel any pain.',
              )}
            </p>
            {warm < 0 ? (
              <button onClick={() => start(30)}>
                {t('Échauffement · 30 s', 'Warm-up · 30 s')}
              </button>
            ) : warm > 0 ? (
              <section>
                {t(
                  'Marche sur place et fais des cercles de bras.',
                  'March in place and circle your arms.',
                )}
                <h1>{warm} s</h1>
              </section>
            ) : (
              <p>
                {t(
                  'Enchaîne les pompes avec moins de 2 s entre chaque. Arrête dès que tu ne peux plus faire une répétition propre.',
                  'Do push-ups less than 2 s apart. Stop when you can’t complete another clean rep.',
                )}
              </p>
            )}
            {(warm === 0 || p.max !== null) && (
              <label>
                {t('Maximum de pompes', 'Max push-ups')}
                <input
                  type="number"
                  min="0"
                  value={p.max ?? ''}
                  onChange={(e) =>
                    patch({
                      max: e.target.value
                        ? Math.max(0, Math.floor(+e.target.value))
                        : null,
                    })
                  }
                />
              </label>
            )}
          </>
        )}
        {i === 7 && (
          <>
            <p>
              {t(
                'Douleur ou blessure ? Exclus ces catégories du programme. Sinon, continue.',
                'Pain or injury? Exclude these categories or continue.',
              )}
            </p>
            <Avoid l={l} value={p.avoid} set={(avoid) => patch({ avoid })} />
          </>
        )}
        {i === 8 && (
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
              t('Sexe', 'Sex'),
            ].map((label, j) => {
              const attrs = {
                value: p.personal[j],
                onChange: (
                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                ) =>
                  patch({
                    personal: p.personal.map((x, k) =>
                      k === j ? e.target.value : x,
                    ),
                  }),
              }
              return (
                <label key={j}>
                  {label}
                  {j < 3 ? (
                    <input type="number" min="0" {...attrs} />
                  ) : (
                    <select {...attrs}>
                      <option value="">—</option>
                      <option value="f">{t('Femme', 'Female')}</option>
                      <option value="m">{t('Homme', 'Male')}</option>
                      <option value="x">{t('Autre', 'Other')}</option>
                    </select>
                  )}
                </label>
              )
            })}
          </>
        )}
      </div>
      <footer>
        {(i > 0 || cancel) && (
          <button
            aria-label={t('Retour', 'Back')}
            onClick={() => (i ? move(i - 1) : cancel?.())}
          >
            <ArrowLeft />
          </button>
        )}
        <button
          className="primary"
          disabled={
            (i === 4 && !p.days.some((d) => d.minutes > 0)) ||
            (i === 2 && !p.usual)
          }
          onClick={() => (last ? finish() : move(i + 1))}
        >
          {last
            ? t('Créer mon programme', 'Create my plan')
            : i === 6 && p.max === null
              ? t('Ignorer le test', 'Skip test')
              : t('Continuer', 'Continue')}
          <ArrowRight size={20} />
        </button>
      </footer>
    </div>
  )
}
