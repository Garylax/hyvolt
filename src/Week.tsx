import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { defaultTrackId, savedName, slotName } from './programs'
import {
  dateKey,
  offset,
  weekday,
  planned,
  sessions,
  slotId,
  type Day,
  type Slot,
} from './schedule'
import { pending, type Entry } from './storage'
import { clock, Modal, weekdays, type Context } from './ui'

type Agenda = Pick<Context, 'p' | 'l' | 't'> & {
  past: Record<string, Day>
  history: Entry[]
}

function startOfWeek(date: string, weeks = 0) {
  return dateKey(offset(date, 7 * weeks - weekday(offset(date))))
}

export function weekSummary(
  { p, history, past, l, t }: Agenda,
  today: string,
  week: number,
) {
  const monday = startOfWeek(today, week)
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = offset(monday, i)
    const key = dateKey(date)
    const day =
      key < today
        ? (past[key] ?? { minutes: 0, place: 0 })
        : planned(p.schedule, key)
    const entries = history.filter((e) => e.date === key && e.sets.length)
    const slots = sessions(day)
    const todo = pending(day, key, entries)
    return { key, date, entries, slots, todo }
  })
  // Calendar weeks stay aligned to Monday across DST and year boundaries.
  const anchor = startOfWeek(p.schedule.anchor)
  const weekMs = 7 * 24 * 60 * 60 * 1000
  const elapsed = Math.max(
    0,
    (Date.parse(monday) - Date.parse(anchor)) / weekMs,
  )
  const index = elapsed % 4
  const total = days.reduce((n, d) => n + d.slots.length, 0)
  const done = total - days.reduce((n, d) => n + d.todo.length, 0)
  const progress = Array.from({ length: 4 }, (_, i) =>
    i < index ? 1 : i === index && total ? done / total : 0,
  )
  const count = total
    ? t(
        done > 1
          ? done + ' séances faites sur ' + total
          : done + ' séance faite sur ' + total,
        done +
          ' of ' +
          total +
          (total === 1 ? ' workout done' : ' workouts done'),
      )
    : t('aucune séance prévue', 'no scheduled workouts')
  const description =
    (l
      ? 'Week ' + (index + 1) + ' of 4, '
      : 'Semaine ' + (index + 1) + ' sur 4, ') + count
  return { days, progress, description }
}

type WeekDay = ReturnType<typeof weekSummary>['days'][number]

export function WeekView({
  p,
  l,
  t,
  days,
  today,
  detail,
  launch,
  runNotice,
  week,
  move,
}: Pick<Context, 'p' | 'l' | 't'> & {
  detail: (date: string) => void
  days: WeekDay[]
  today: string
  week: number
  move: (week: number) => void
  launch?: (slot: Slot) => void
  runNotice?: string
}) {
  const [chooser, choose] = useState<'week' | 'weekend'>()
  const locale = l ? 'en-GB' : 'fr-FR'
  const format = (d: WeekDay) =>
    d.date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: week ? 'numeric' : undefined,
    })
  const range = format(days[0]) + t(' au ', ' – ') + format(days[6])
  const weekend = days.slice(5)
  const group = weekend.every((d) => !d.todo.length && !d.entries.length)
  const weekendToday = weekend.find((d) => d.key === today)
  const rest = t('Repos', 'Rest')
  const track = defaultTrackId(p)
  const status = (
    <span className="finished">
      <Check size={18} /> {t('Faite', 'Done')}
    </span>
  )
  const names = weekdays[l].split(' ')
  const longDate = (day: WeekDay) =>
    names[weekday(day.date)] + ' ' + day.date.getDate()
  const todayTitle = (day: WeekDay) =>
    l
      ? 'Today, ' + longDate(day)
      : 'Aujourd’hui, ' + longDate(day).toLowerCase()
  function changeWeek(n: number) {
    move(n)
    choose(undefined)
    window.scrollTo(0, 0)
  }
  return (
    <div className="week">
      <button
        className="range"
        aria-haspopup="dialog"
        onClick={() => choose('week')}
      >
        {range}
      </button>
      {days.map((day, i) => {
        const { key, date, todo, entries, slots } = day
        const current = key === today
        const open = () => detail(key)
        const label = names[i].slice(0, 3) + (l ? ' ' : '. ') + date.getDate()
        const empty = !entries.length && !todo.length
        if (group && i >= 5) {
          if (i === 6) return null
          const dates =
            date.getDate() + t(' et ', ' and ') + days[6].date.getDate()
          const text = t('Repos le week-end', 'Weekend rest')
          if (weekendToday)
            return (
              <div className="today-plan" aria-current="date" key={key}>
                <button
                  className="today-info"
                  aria-haspopup="dialog"
                  onClick={() => choose('weekend')}
                >
                  <span>{todayTitle(weekendToday)}</span>
                  <strong>
                    {dates} · {text}
                  </strong>
                </button>
              </div>
            )
          return (
            <button
              key={key}
              className="week-row resting"
              aria-haspopup="dialog"
              onClick={() => choose('weekend')}
            >
              <strong>{dates}</strong>
              <span>{text}</span>
            </button>
          )
        }
        const finished = entries.map((entry, j) => {
          const name = savedName(entry, l)
          const slot =
            !entry.free &&
            slots.find((s) => slotId(s) === (entry.slot ?? 'base'))
          return (
            <span key={j} className="week-session">
              <span>
                {entry.trackId === track ? name.split(' · ').at(-1) : name},{' '}
                {slot ? slot.minutes + '\u00a0min' : clock(entry.elapsed)}
              </span>
              {status}
            </span>
          )
        })
        if (current)
          return (
            <div className="today-plan" aria-current="date" key={key}>
              <button className="today-info" onClick={open}>
                <span>{todayTitle(day)}</span>
                {empty && <strong>{t('Jour de repos', 'Rest day')}</strong>}
                {finished}
              </button>
              {todo.map((slot) => (
                <div className="today-slot" key={slotId(slot)}>
                  <button onClick={open} id={'workout-' + slotId(slot)}>
                    <strong>{slotName(p, key, slot, l, track)}</strong>
                    <span>{slot.minutes}&nbsp;min</span>
                  </button>
                  {launch && (
                    <button
                      className="start-workout"
                      aria-describedby={'workout-' + slotId(slot)}
                      onClick={() => launch(slot)}
                    >
                      {t('Commencer la séance', 'Start workout')}
                    </button>
                  )}
                </div>
              ))}
              {runNotice && !!todo.length && <p>{runNotice}</p>}
            </div>
          )
        return (
          <button
            key={key}
            onClick={open}
            className={'week-row' + (empty ? ' resting' : '')}
          >
            <strong>{label}</strong>
            <span className="week-content">
              {empty && rest}
              {finished}
              {todo.map((slot) => (
                <span className="week-session" key={slotId(slot)}>
                  <span>
                    {slotName(p, key, slot, l, track)}, {slot.minutes}&nbsp;min
                  </span>
                  {key < today && (
                    <span className="missed-label">
                      {t('Manquée', 'Missed')}
                    </span>
                  )}
                </span>
              ))}
            </span>
          </button>
        )
      })}
      {chooser && (
        <Modal
          title={chooser === 'week' ? range : t('Week-end', 'Weekend')}
          close={() => choose(undefined)}
        >
          {chooser === 'week' ? (
            <>
              <button onClick={() => changeWeek(week - 1)}>
                <ChevronLeft />
                {t('Semaine précédente', 'Previous week')}
              </button>
              {!!week && (
                <button onClick={() => changeWeek(0)}>
                  {t('Cette semaine', 'This week')}
                </button>
              )}
              <button onClick={() => changeWeek(week + 1)}>
                {t('Semaine suivante', 'Next week')}
                <ChevronRight />
              </button>
            </>
          ) : (
            weekend.map((day) => (
              <button
                key={day.key}
                onClick={() => {
                  choose(undefined)
                  detail(day.key)
                }}
              >
                {longDate(day)}
              </button>
            ))
          )}
          <button onClick={() => choose(undefined)}>
            {t('Fermer', 'Close')}
          </button>
        </Modal>
      )}
    </div>
  )
}
