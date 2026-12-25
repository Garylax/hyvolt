import { useLayoutEffect, useRef, useState, useId, useMemo } from 'react'
import {
  Check,
  ChevronDown,
  Dumbbell,
  Table2,
  Minus,
  Armchair,
  Cable,
  Weight,
  Bike,
  Infinity,
  Triangle,
} from 'lucide-react'
import { gear, zones, type Pair } from './catalog'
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
  const [open, show] = useState(false)
  const id = useId()
  return (
    <div
      className="dropdown"
      onKeyDown={(e) => {
        if (e.key === 'Escape') show(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
    >
      <div className="row between">
        <span>{label}</span>
        <button
          aria-expanded={open}
          aria-controls={id}
          aria-label={label + ' · ' + items[value]}
          onClick={() => show(!open)}
        >
          {items[value]} <ChevronDown size={18} />
        </button>
      </div>
      {open && (
        <div className="options" id={id}>
          {items.map((s, i) => (
            <button
              key={i}
              aria-pressed={value === i}
              onClick={() => {
                set(i)
                show(false)
              }}
            >
              {s}
              {i === value && <Check size={18} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const gearIcons = [
  Dumbbell,
  Table2,
  Minus,
  Armchair,
  Cable,
  Weight,
  Bike,
  Infinity,
]
export function Equipment({
  l,
  items,
  set,
}: {
  l: number
  items: number[]
  set: (v: number[]) => void
}) {
  return (
    <section className="equipment">
      {gear
        .map((g, i) => ({ i, name: g[l] }))
        .sort((a, b) => a.name.localeCompare(b.name, l ? 'en' : 'fr'))
        .map(({ name, i }) => {
          const Icon = gearIcons[i]
          return (
            <label key={i}>
              <input
                type="checkbox"
                checked={items.includes(i)}
                onChange={() => set(toggle(items, i))}
              />
              <Icon size={20} />
              {name}
            </label>
          )
        })}
    </section>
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
export const two = (n: number) => String(n).padStart(2, '0')
export function clock(n: number) {
  return two(Math.floor(n / 60)) + ':' + two(Math.floor(n % 60))
}
type WheelProps = {
  value: number
  set: (n: number) => void
  min?: number
  max?: number
  label?: string
  disabled?: boolean
  horizontal?: boolean
  format?: (n: number) => string
}
export function Wheel({
  value,
  set,
  min = 0,
  max = 100,
  label = 'min',
  disabled = false,
  horizontal = false,
  format = String,
}: WheelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const axis = horizontal ? 'scrollLeft' : 'scrollTop'
  const size = horizontal && format === clock ? 80 : 48
  // Keep the scroll track stable during touch scrolling, even for large ranges.
  const ticks = useMemo(
    () =>
      Array.from({ length: max - min + 1 }, (_, i) => (
        <span key={i} aria-hidden data-value={min + i}>
          {min + i === -1 ? '—' : format(min + i)}
        </span>
      )),
    [min, max, format],
  )
  useLayoutEffect(() => {
    const el = ref.current!
    const current = el.children.item(value - min)
    current?.classList.add('picked')
    if (Math.round(el[axis] / size) !== value - min)
      el[axis] = (value - min) * size
    return () => current?.classList.remove('picked')
  }, [value, min, axis, size, ticks])
  const choose = (n: number) => {
    if (!disabled) set(Math.max(min, Math.min(max, n)))
  }
  const display = (n: number) => (n === -1 ? '—' : format(n))
  return (
    <div className={horizontal ? 'scale' : 'counter'}>
      {horizontal && <Triangle size={14} aria-hidden />}
      <div
        className={'wheel' + (size === 80 ? ' wide' : '')}
        ref={ref}
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label={label}
        aria-valuenow={value}
        aria-valuetext={display(value)}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowLeft: -1,
            ArrowDown: -1,
            PageUp: 10,
            PageDown: -10,
            Home: min - value,
            End: max - value,
          }
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault()
            choose(value + keys[e.key])
          }
        }}
        onClick={(e) => {
          const n = (e.target as HTMLElement).dataset.value
          if (n !== undefined) choose(+n)
        }}
        onScroll={(e) => {
          const n = min + Math.round(e.currentTarget[axis] / size)
          if (n !== value) choose(n)
        }}
      >
        {ticks}
      </div>
      {!horizontal && <span>{label}</span>}
    </div>
  )
}

export function Duration({
  value,
  set,
  min = 1,
  max = 180,
  label = 'min',
}: WheelProps) {
  const button = (delta: number) => (
    <button
      aria-label={(delta > 0 ? '+' : '−') + Math.abs(delta) + ' ' + label}
      disabled={delta < 0 ? value <= min : value >= max}
      onClick={() => set(Math.min(max, Math.max(min, value + delta)))}
    >
      {delta > 0 ? '+' : '−'}
      {Math.abs(delta)}
    </button>
  )
  return (
    <div className="duration">
      {button(-5)}
      {button(-1)}
      <Wheel {...{ value, set, min, max, label }} />
      {button(1)}
      {button(5)}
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
