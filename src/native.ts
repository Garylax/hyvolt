import { Capacitor, registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { dateKey, offset, planned, type Schedule } from './schedule'
export const native = Capacitor.getPlatform() === 'android'
export type Reminder = {
  enabled: boolean
  delays: number[]
  time: string
}
export function reminderDates(r: Reminder, s: Schedule, now = new Date()) {
  const dates: Date[] = []
  const [hours, minutes] = r.time.split(':').map(Number)
  if (!r.enabled) return dates
  for (let i = 0; i <= 90; i++) {
    const day = offset(dateKey(now), i)
    if (!planned(s, dateKey(day)).minutes) continue
    day.setHours(hours, minutes, 0, 0)
    for (const delay of new Set(r.delays)) {
      const at = new Date(day.getTime() - delay * 60000)
      if (at > now) dates.push(at)
    }
  }
  return dates.sort((a, b) => +a - +b)
}
// Keep rapid changes in order while Android is handling a permission prompt.
let pending = Promise.resolve()
export function remind(r: Reminder, s: Schedule, l: number) {
  const scheduled = pending.then(() => reschedule(r, s, l))
  pending = scheduled.catch(() => {})
  return scheduled
}
async function exactAlarms() {
  try {
    return (
      (await LocalNotifications.checkExactNotificationSetting()).exact_alarm ===
      'granted'
    )
  } catch {
    return false
  }
}
export async function allowReminders() {
  try {
    if ((await LocalNotifications.requestPermissions()).display !== 'granted')
      return false
  } catch {
    return false
  }
  if (await exactAlarms()) return 'exact'
  try {
    const result = await LocalNotifications.changeExactNotificationSetting()
    if (result.exact_alarm === 'granted') return 'exact'
  } catch {
    // Some devices do not expose the exact alarm settings screen.
  }
  return 'approximate'
}
async function reschedule(r: Reminder, s: Schedule, l: number) {
  if (!native) return
  if (
    r.enabled &&
    (await LocalNotifications.checkPermissions()).display !== 'granted'
  )
    throw Error()
  const { notifications } = await LocalNotifications.getPending()
  if (notifications.length) await LocalNotifications.cancel({ notifications })
  // Keep a rolling queue even for dense schedules with many alerts per day.
  const dates = reminderDates(r, s).slice(0, 400)
  if (dates.length) {
    // Capacitor opens system settings on schedule() unless explicitly opted out.
    const isExactNotification = await exactAlarms()
    await LocalNotifications.schedule({
      notifications: dates.map((at, i) => ({
        id: i + 1,
        isExactNotification,
        title: 'HYVOLT',
        body: l
          ? 'Your workout starts at ' + r.time
          : 'Ta séance commence à ' + r.time,
        schedule: { at },
      })),
    })
  }
}
const Screen = registerPlugin<{ keep(o: { on: boolean }): Promise<void> }>(
  'ScreenOn',
)
export function awake() {
  let lock: WakeLockSentinel | undefined,
    closed = false
  if (native) void Screen.keep({ on: true }).catch(() => {})
  else
    navigator.wakeLock
      ?.request('screen')
      .then((s) => (closed ? s.release() : void (lock = s)))
      .catch(() => {})
  return () => {
    closed = true
    void lock?.release()
    if (native) void Screen.keep({ on: false }).catch(() => {})
  }
}
const WorkoutAudio = registerPlugin<{
  status(): Promise<{ audible: boolean }>
}>('WorkoutAudio')
let audio: AudioContext | undefined
let ready: Promise<void> | undefined
export function enableSound() {
  try {
    audio ??= new AudioContext()
    ready = audio.resume().catch(() => {})
  } catch {
    /* silent fallback */
  }
}

export function signal(cue: 'count' | 'start' | 'transition', sounds: boolean) {
  if (cue !== 'count') navigator.vibrate?.(140)
  const ctx = audio
  if (!sounds || !ctx) return
  let cancelled = false
  async function play(context: AudioContext) {
    if (context.state !== 'running') await ready
    if (native && !(await WorkoutAudio.status()).audible) return
    if (cancelled || document.hidden || context.state !== 'running') return
    const tone = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    const duration = cue === 'count' ? 0.1 : cue === 'start' ? 0.32 : 0.22
    tone.frequency.value = cue === 'count' ? 660 : cue === 'start' ? 1100 : 880
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.15, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    tone.connect(gain).connect(context.destination)
    tone.start(now)
    tone.stop(now + duration)
  }
  void play(ctx).catch(() => {})
  return () => {
    cancelled = true
  }
}
