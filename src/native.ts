import { Capacitor, registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
export const native = Capacitor.getPlatform() === 'android'
export async function remind(days: number[], time: string, l: number) {
  if (!native) return
  if (
    days.length &&
    (await LocalNotifications.requestPermissions()).display !== 'granted'
  )
    throw Error()
  const [hour, minute] = time.split(':').map(Number)
  const { notifications } = await LocalNotifications.getPending()
  if (notifications.length) await LocalNotifications.cancel({ notifications })
  if (days.length)
    await LocalNotifications.schedule({
      notifications: days.map((i) => ({
        id: i + 1,
        title: 'HYVOLT',
        body: l ? 'Time for your workout.' : 'C’est l’heure de ta séance.',
        schedule: {
          on: { weekday: ((i + 1) % 7) + 1, hour, minute, second: 0 },
          repeats: true,
        },
      })),
    })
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
let audio: AudioContext | undefined
export function enableSound() {
  try {
    audio ??= new AudioContext()
    void audio.resume()
  } catch {
    /* silent fallback */
  }
}
export function signal() {
  navigator.vibrate?.(140)
  if (!audio) return
  const tone = audio.createOscillator(),
    gain = audio.createGain()
  tone.frequency.value = 880
  gain.gain.setValueAtTime(0.15, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.23)
}
