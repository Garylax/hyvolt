import { useState } from 'react'
import { Check } from 'lucide-react'
import { gear, zones, type Pair, type Exercise } from './catalog'
import type { Profile } from './engine'
export const goals: Pair[] = [
  ['Polyvalence', 'All-round fitness'],
  ['Muscle', 'Build muscle'],
  ['Endurance', 'Endurance'],
  ['Remise en forme', 'Get back in shape'],
]
export const levels: Pair[] = [
  ['Débutant', 'Beginner'],
  ['Intermédiaire', 'Intermediate'],
  ['Avancé', 'Advanced'],
]
export const weekdays = [
  'Lundi Mardi Mercredi Jeudi Vendredi Samedi Dimanche',
  'Monday Tuesday Wednesday Thursday Friday Saturday Sunday',
]
export function places(p: Profile): Pair[] {
  return [
    ['Maison', 'Home'],
    ['Salle complète', 'Full gym'],
    ['Poids du corps', 'Bodyweight'],
    [p.location || 'Lieu personnalisé', p.location || 'Custom location'],
  ]
}
export function toggle(a: number[], i: number) {
  return a.includes(i) ? a.filter((n) => n !== i) : [...a, i]
}
export function Select({
  items,
  value,
  set,
  label,
}: {
  items: string[]
  value: number
  set: (n: number) => void
  label: string
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(+e.target.value)}>
        {items.map((s, i) => (
          <option key={i} value={i}>
            {s}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Multi({
  items,
  value,
  set,
}: {
  items: string[]
  value: number[]
  set: (a: number[]) => void
}) {
  return (
    <div className="chips">
      {items.map((s, i) => (
        <button
          key={i}
          aria-pressed={value.includes(i)}
          onClick={() => set(toggle(value, i))}
        >
          {value.includes(i) && <Check size={16} />}
          {s}
        </button>
      ))}
    </div>
  )
}
export function Duration({
  value,
  set,
}: {
  value: number
  set: (n: number) => void
}) {
  const [editing, edit] = useState<string | null>(null)
  return (
    <div className="row">
      <button aria-label="−5 min" onClick={() => set(Math.max(1, value - 5))}>
        −
      </button>
      <input
        aria-label="Minutes"
        type="number"
        min="1"
        max="180"
        value={editing ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const n = e.target.value
          edit(n)
          if (+n >= 1) set(Math.min(180, Math.floor(+n)))
        }}
        onBlur={() => edit(null)}
      />{' '}
      min
      <button aria-label="+5 min" onClick={() => set(Math.min(180, value + 5))}>
        +
      </button>
    </div>
  )
}
export function Switch({
  on,
  set,
  label,
}: {
  on: boolean
  set: (v: boolean) => void
  label: string
}) {
  return (
    <button
      className="switch"
      role="switch"
      aria-checked={on}
      onClick={() => set(!on)}
    >
      {label}
      <i />
    </button>
  )
}
export type Context = {
  p: Profile
  patch: (v: Partial<Profile>) => void
  l: number
  t: (fr: string, en: string) => string
}
export function Locations({ p, patch, l, t }: Context) {
  const [i, choose] = useState(0)
  return (
    <>
      <Select
        label={t('Lieu à configurer', 'Location to edit')}
        items={places(p).map((x) => x[l])}
        value={i}
        set={choose}
      />
      {i === 3 && (
        <input
          placeholder={t('Nom du lieu', 'Location name')}
          value={p.location}
          onChange={(e) => patch({ location: e.target.value })}
        />
      )}
      {i !== 2 ? (
        <>
          <p>
            {t('Coche le matériel disponible.', 'Select available equipment.')}
          </p>
          <Multi
            items={gear.map((x) => x[l])}
            value={p.places[i]}
            set={(a) =>
              patch({ places: p.places.map((g, j) => (j === i ? a : g)) })
            }
          />
        </>
      ) : (
        <p>{t('Aucun matériel nécessaire.', 'No equipment needed.')}</p>
      )}
    </>
  )
}
export function Week({ p, patch, l, t }: Context) {
  return (
    <>
      {weekdays[l].split(' ').map((name, i) => {
        const d = p.days[i],
          update = (v: Partial<typeof d>) =>
            patch({
              days: p.days.map((x, j) => (i === j ? { ...x, ...v } : x)),
            })
        return (
          <section key={i}>
            <Switch
              label={name}
              on={!!d.minutes}
              set={(on) => update({ minutes: on ? p.usual || 20 : 0 })}
            />
            {!!d.minutes && (
              <>
                <Duration
                  value={d.minutes}
                  set={(minutes) => update({ minutes })}
                />
                {!d.sport && (
                  <Select
                    items={places(p).map((x) => x[l])}
                    label={t('Lieu', 'Location')}
                    value={d.place}
                    set={(place) => update({ place })}
                  />
                )}
                <Switch
                  label={t('Autre sport · cardio', 'Other sport · cardio')}
                  on={!!d.sport}
                  set={(on) => update({ sport: on ? 'Cardio' : '' })}
                />
                {d.sport && (
                  <input
                    aria-label="Sport"
                    defaultValue={d.sport}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) =>
                      update({ sport: e.target.value.trim() || 'Cardio' })
                    }
                  />
                )}
              </>
            )}
          </section>
        )
      })}
    </>
  )
}
export function Avoid({
  l,
  value,
  set,
}: {
  l: number
  value: number[]
  set: (a: number[]) => void
}) {
  return <Multi items={zones.map((x) => x[l])} value={value} set={set} />
}
// Head centre, then torso, limbs and equipment in side or front view.
const poses: Record<string, [number, number, string]> = {
  stand: [50, 12, 'M50 23V53L38 87M50 53L62 87M31 53L50 29L69 53'],
  reach: [50, 19, 'M50 30V55L38 88M50 55L62 88M27 8L33 32H67L73 8'],
  jack: [50, 17, 'M50 28V54L23 88M50 54L77 88M15 12L50 33L85 12'],
  squat: [61, 22, 'M55 32L35 58H68L58 83H72M52 38H88'],
  lunge: [55, 15, 'M55 26V54H82V85H94M55 54L33 80H8M55 31L68 48H83'],
  run: [
    54,
    14,
    'M51 24L44 53L30 84M44 53L73 49L66 72M24 54L31 33H51L66 44L80 30',
  ],
  push: [85, 40, 'M74 43L10 70V78M71 46V78H84'],
  plank: [85, 48, 'M74 50L10 70V78M70 52V77H89'],
  incline: [78, 18, 'M70 27L15 80H6M67 30V56H88V83'],
  knees: [85, 38, 'M74 41L36 49V76H10M70 43V76H84'],
  climb: [85, 33, 'M74 38L39 47L8 77M39 47L62 64L34 77M72 39V77'],
  prone: [74, 52, 'M63 56L8 65M61 55L49 42L92 39'],
  bridge: [13, 73, 'M24 73L59 49L73 38L85 74H94M24 74H54'],
  press: [14, 71, 'M25 73H58L70 45L86 73M31 72V34M21 34H41'],
  crunch: [18, 45, 'M27 52L55 74L72 43L88 74M28 53H57'],
  hang: [50, 24, 'M50 35V62L39 88M50 62L61 88M28 7L31 38H69L72 7M12 7H88'],
  row: [72, 31, 'M61 35L31 46L49 65L39 86H54M58 36L39 25L47 54'],
  curl: [42, 14, 'M42 25V55L32 86M42 55L52 86M44 32L50 55L72 37'],
  down: [42, 14, 'M42 25V55L32 86M42 55L52 86M44 32L51 51L59 67M59 67L85 11'],
  seat: [20, 23, 'M23 34L29 65H58L82 75M25 39L45 47H67M14 71H40M27 71V88'],
}
export function Pose({ ex }: { ex: Exercise }) {
  const [x, y, d] = poses[ex.pose] || poses.stand
  return (
    <svg className="pose" viewBox="0 0 100 100" aria-hidden>
      <path stroke="#44444a" strokeWidth="2" d="M5 94H95" />
      <circle cx={x} cy={y} r="8" fill="#f5f5f2" />
      <path
        d={d}
        fill="none"
        stroke="#d4ff3f"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
