import { useLayoutEffect, useRef } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { zones, type Pair } from './catalog'
import type { Profile } from './engine'
export const goals: Pair[] = [
  ['Polyvalence', 'All-round fitness'],
  ['Muscle', 'Build muscle'],
  ['Endurance', 'Endurance'],
  ['Remise en forme', 'Get back in shape'],
]
export const weekdays = [
  'Lundi Mardi Mercredi Jeudi Vendredi Samedi Dimanche',
  'Monday Tuesday Wednesday Thursday Friday Saturday Sunday',
]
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
type WheelProps = {
  value: number
  set: (n: number) => void
  min?: number
  max?: number
  label?: string
  disabled?: boolean
}
export function Wheel({
  value,
  set,
  min = 0,
  max = 100,
  label = 'min',
  disabled = false,
}: WheelProps) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    if (Math.round(el.scrollTop / 48) !== value - min)
      el.scrollTop = (value - min) * 48
  }, [value, min])
  const choose = (n: number) => set(Math.max(min, Math.min(max, n)))
  return (
    <div className="counter">
      <div
        ref={ref}
        className="wheel"
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={(e) => {
          if (!disabled && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault()
            choose(value + (e.key === 'ArrowUp' ? 1 : -1))
          }
        }}
        onScroll={(e) => {
          const n = min + Math.round(e.currentTarget.scrollTop / 48)
          if (!disabled && n !== value) choose(n)
        }}
      >
        {Array.from({ length: max - min + 1 }, (_, i) => (
          <button
            key={i}
            disabled={disabled}
            tabIndex={-1}
            aria-pressed={value === min + i}
            onClick={() => choose(min + i)}
          >
            {min + i === -1 ? '—' : min + i}
          </button>
        ))}
      </div>
      <span>{label}</span>
    </div>
  )
}
export function Duration({ value, set }: WheelProps) {
  return (
    <div className="duration">
      <button
        aria-label="−5 min"
        disabled={value === 1}
        onClick={() => set(Math.max(1, value - 5))}
      >
        <Minus />
      </button>
      <Wheel min={1} max={180} value={value} set={set} />
      <button
        aria-label="+5 min"
        disabled={value === 180}
        onClick={() => set(Math.min(180, value + 5))}
      >
        <Plus />
      </button>
    </div>
  )
}
export function Segments({
  items,
  value,
  set,
}: {
  items: string[]
  value: number
  set: (n: number) => void
}) {
  return (
    <div className="segments">
      {items.map((x, i) => (
        <button key={i} aria-pressed={i === value} onClick={() => set(i)}>
          {x}
        </button>
      ))}
    </div>
  )
}
