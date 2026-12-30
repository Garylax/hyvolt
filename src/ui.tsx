import { useBack } from './navigation'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useId,
  useMemo,
} from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Dumbbell,
  Table2,
  Minus,
  Armchair,
  Cable,
  Weight,
  Infinity,
  Triangle,
} from 'lucide-react'
import { gear, gearIds, zones } from './catalog'
import type { Profile } from './engine'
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
  const root = useRef<HTMLDivElement>(null)
  const [menu, position] = useState({ above: false, height: 300 })
  useBack(() => show(false), 7, open)
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) show(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  return (
    <div
      className="dropdown"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') show(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
    >
      <span>{label}</span>
      <div className="anchor">
        <button
          aria-expanded={open}
          aria-controls={id}
          aria-label={label + ' · ' + items[value]}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const dialog = e.currentTarget
              .closest('dialog')
              ?.getBoundingClientRect()
            const top =
              dialog?.top ??
              document.querySelector('.masthead')?.getBoundingClientRect()
                .bottom ??
              0
            const above = rect.top - top
            const below = (dialog?.bottom ?? window.innerHeight) - rect.bottom
            position({
              above: above > below,
              height: Math.max(48, Math.max(above, below) - 12),
            })
            show(!open)
          }}
        >
          <span>{items[value]}</span> <ChevronDown size={18} />
        </button>
        {open && (
          <div
            className={menu.above ? 'options above' : 'options'}
            style={{ maxHeight: Math.min(menu.height, 300) }}
            id={id}
          >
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
    </div>
  )
}

const gearIcons: Record<number, typeof Dumbbell> = {
  0: Dumbbell,
  1: Table2,
  2: Minus,
  3: Armchair,
  4: Cable,
  5: Weight,
  7: Infinity,
  8: Minus,
  9: Weight,
}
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
      {gearIds
        .map((i) => ({ i, name: gear[i][l] }))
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
export function loadChange(t: Context['t'], change: number) {
  const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)
  return t(
    `${signed(change)} rép. ou ${signed(3 * change)} s par série, ${signed(-2 * change)} s de repos.`,
    `${signed(change)} reps or ${signed(3 * change)} s per set, ${signed(-2 * change)} s rest.`,
  )
}
export function maximumLabels(t: Context['t']) {
  return [
    t('Pompes', 'Push-ups'),
    t('Tractions', 'Pull-ups'),
    t('Squats', 'Squats'),
    t('Gainage', 'Plank'),
  ]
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
  emptyValue?: number
  vertical?: boolean
  jumps?: number[]
  unit?: string
  format?: (n: number) => string
}
export function Wheel({
  value,
  set,
  min = 0,
  max = 100,
  label = 'min',
  disabled = false,
  emptyValue = -1,
  vertical = false,
  jumps,
  unit = '',
  format = String,
}: WheelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const axis = vertical ? 'scrollTop' : 'scrollLeft'
  const size = vertical ? 44 : format === clock ? 80 : max >= 1000 ? 64 : 48
  // Keep the scroll track stable during touch scrolling, even for large ranges.
  const ticks = useMemo(
    () =>
      Array.from({ length: max - min + 1 }, (_, i) => (
        <span key={i} aria-hidden data-value={min + i}>
          {min + i === emptyValue ? '—' : format(min + i)}
        </span>
      )),
    [min, max, format, emptyValue],
  )
  useLayoutEffect(() => {
    const el = ref.current!
    const current = el.children.item(value - min)
    current?.classList.add('picked')
    if (Math.round(el[axis] / size) !== value - min)
      el[axis] = (value - min) * size
    return () => current?.classList.remove('picked')
  }, [value, min, size, ticks, axis])
  const choose = (n: number) => {
    if (!disabled) set(Math.max(min, Math.min(max, n)))
  }
  const display = (n: number) => (n === emptyValue ? '—' : format(n))
  return (
    <div className={jumps ? 'duration' : undefined}>
      <div className={vertical ? 'scale vertical' : 'scale'}>
        <Triangle size={14} aria-hidden />
        <div
          className={size === 80 ? 'wheel wide' : 'wheel'}
          style={{ '--tick': size + 'px' } as React.CSSProperties}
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
      </div>
      {jumps && (
        <div className="nudges">
          {[...jumps.map((n) => -n).reverse(), ...jumps].map((delta) => {
            const text =
              (delta > 0 ? '+' : '−') +
              Math.abs(delta) +
              (unit ? ' ' + unit : '')
            return (
              <button
                key={delta}
                disabled={
                  disabled ||
                  (delta < 0 ? value <= Math.max(0, min) : value >= max)
                }
                onClick={() => choose(Math.max(0, Math.max(0, value) + delta))}
              >
                {text}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function Duration({
  min = 1,
  max = 180,
  label = 'min',
  ...props
}: WheelProps) {
  return (
    <Wheel
      min={min}
      max={max}
      label={label}
      unit={label}
      jumps={[1, 5]}
      {...props}
    />
  )
}

export function PageHeader({
  title,
  t,
  back,
  children,
}: Pick<Context, 't'> & {
  title: string
  back: () => void
  children?: React.ReactNode
}) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      <div className="row between">
        <button className="back ghost" onClick={back}>
          <ArrowLeft size={20} />
          {t('Retour', 'Back')}
        </button>
        {children}
      </div>
    </header>
  )
}

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [visible, show] = useState(false)
  useBack(close, 6)
  useLayoutEffect(() => {
    const dialog = ref.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.open = true
    // Wheels need a visible scroll track when they mount.
    show(true)
    return () => dialog.close?.()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="stack">
        <h2>{title}</h2>
        {visible && children}
      </div>
    </dialog>
  )
}
export function Segments({
  label,
  items,
  value,
  set,
}: {
  label?: string
  items: string[]
  value: number
  set: (n: number) => void
}) {
  return (
    <div
      className="segments"
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {items.map((x, i) => (
        <button key={i} aria-pressed={i === value} onClick={() => set(i)}>
          {x}
        </button>
      ))}
    </div>
  )
}
