// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { key, read } from './storage'
import { LocalNotifications } from '@capacitor/local-notifications'

vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  registerPlugin: () => ({ keep: async () => {} }),
}))
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    getPending: vi.fn(async () => ({ notifications: [] })),
    requestPermissions: vi.fn(),
    checkExactNotificationSetting: vi.fn(async () => ({
      exact_alarm: 'denied',
    })),
    changeExactNotificationSetting: vi.fn(async () => ({
      exact_alarm: 'denied',
    })),
    checkPermissions: vi.fn(async () => ({ display: 'granted' })),
    schedule: vi.fn(),
  },
}))

function tap(label: string) {
  const button = Array.from(document.querySelectorAll('button')).find(
    (b) =>
      !b.closest('[hidden]') &&
      (b.textContent?.trim() === label ||
        b.getAttribute('aria-label') === label),
  )
  expect(button, label).toBeTruthy()
  act(() => button!.click())
}
function click(selector: string) {
  const el = document.querySelector<HTMLElement>(selector)
  expect(el, selector).toBeTruthy()
  act(() => el!.click())
}
function back() {
  act(() => {
    window.dispatchEvent(new Event('hyvolt-back'))
  })
}
afterEach(() => {
  localStorage.clear()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
it('modifie la semaine, revient par niveaux et affiche le rappel de calibration puis les statistiques du profil', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const initial = read()
  localStorage.setItem(
    key,
    JSON.stringify({
      ...initial,
      ready: true,
      calibrationDue: '2026-12-25',
      profile: { ...initial.profile, places: [{ name: 'Maison', items: [] }] },
    }),
  )
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
  tap('Recalibrer mon niveau')
  tap('+30 s')
  tap('Sauvegarder')
  expect(read().profile.maxima[3]).toBe(30)
  expect(read().calibrationDue).toBe('2027-01-25')
  expect(document.body.textContent).not.toContain('Recalibrer mon niveau')
  tap('Programme')
  click('.week .current')
  expect(document.querySelector('.day-workout .line')).toBeTruthy()
  expect(document.body.textContent).not.toContain('Maison')
  tap('Modifier la séance')
  tap('+5 min')
  tap('Sauvegarder')
  const today = () => read().profile.schedule.overrides?.['2026-12-25']
  expect(today()?.minutes).toBe(25)
  tap('Supprimer la séance')
  back()
  expect(today()?.minutes).toBe(25)
  tap('Supprimer la séance')
  click('dialog .danger')
  expect(today()?.minutes).toBe(0)
  tap('Ajouter une séance')
  tap('+1 min')
  tap('Sauvegarder')
  expect(today()?.minutes).toBe(21)
  back()
  expect(document.querySelector('.day-workout')).toBeNull()
  tap('Séances')
  expect(document.querySelector('.totals')).toBeNull()
  expect(document.querySelector('.calendar')).toBeTruthy()
  tap('Liste')
  expect(document.querySelector('.upcoming-workout')?.textContent).toContain(
    '21 min',
  )
  tap('Calendrier')
  click('.calendar .current')
  expect(document.querySelector('.day-workout')?.textContent).toContain(
    '21 min',
  )
  back()
  tap('Mois suivant')
  click('.calendar .planned')
  expect(document.querySelector('.day-workout .line')).toBeTruthy()
  back()
  expect(document.querySelector('.calendar')).toBeTruthy()
  tap('Liste')
  back()
  expect(document.querySelector('.week')).toBeTruthy()
  back()
  expect(document.querySelector('.hero b')?.textContent).toBe('21 min')
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  back()
  back()
  expect(read().run?.paused).toBe(true)
  tap('Mon profil')
  expect(document.querySelector('.totals')).toBeTruthy()
  expect(document.querySelector('.maximum:last-child')?.textContent).toContain(
    '00:30',
  )
  expect(document.querySelector('[type=file]')).toBeTruthy()
  expect(document.body.textContent).not.toContain('Modifier mon profil')
  tap('Recalibrer mon niveau')
  tap('+30 s')
  tap('Sauvegarder')
  expect(document.querySelector('.maximum:last-child')?.textContent).toContain(
    '01:00',
  )
  back()
  tap('Réglages')
  tap('Modifier mon profil')
  tap('Ajouter une blessure')
  click('dialog .anchor > button')
  back()
  expect(document.querySelector('.options')).toBeNull()
  tap('+5 j')
  tap('Valider')
  tap('Sauvegarder')
  expect(read().profile.injuries).toEqual({ 0: '2027-01-06' })
  expect(document.body.textContent).toContain('Modifier mon profil')
  back()
  tap('Voir la séance')
  expect(document.querySelector('.paused [role="alert"]')).toBeTruthy()
  tap('Arrêter et faire le bilan')
  expect(document.body.textContent).not.toContain('Reprendre la séance')
  back()
  tap('Réglages')
  expect(LocalNotifications.requestPermissions).not.toHaveBeenCalled()
  vi.mocked(LocalNotifications.requestPermissions)
    .mockResolvedValueOnce({ display: 'denied' })
    .mockResolvedValueOnce({ display: 'granted' })
  const toggle = document.querySelector<HTMLButtonElement>('[role="switch"]')!
  await act(async () => toggle.click())
  expect(read().reminder.enabled).toBe(false)
  expect(document.querySelector('[role="alert"]')).toBeTruthy()
  await act(async () => toggle.click())
  expect(read().reminder.enabled).toBe(true)
  expect(LocalNotifications.requestPermissions).toHaveBeenCalledTimes(2)
  expect(LocalNotifications.checkPermissions).toHaveBeenCalledTimes(1)
  expect(LocalNotifications.schedule).toHaveBeenCalledTimes(1)
  expect(
    LocalNotifications.changeExactNotificationSetting,
  ).toHaveBeenCalledTimes(1)
  expect(
    LocalNotifications.changeExactNotificationSetting,
  ).toHaveBeenCalledBefore(vi.mocked(LocalNotifications.schedule))
  expect(
    vi
      .mocked(LocalNotifications.schedule)
      .mock.calls[0][0].notifications.every(
        (n) => n.isExactNotification === false,
      ),
  ).toBe(true)
})

it('supprime uniquement la séance confirmée et recalcule la série et les statistiques', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const data = read()
  const entry = {
    time: '07:30',
    date: '2026-12-25',
    name: 'Matin',
    elapsed: 420,
    free: true,
    early: false,
    adjust: 0,
    difficulty: 3,
    fatigue: 0,
    pain: [],
    sets: [{ name: ['Squats', 'Squats'] }],
  }
  localStorage.setItem(
    key,
    JSON.stringify({
      ...data,
      ready: true,
      history: [entry, { ...entry, name: 'Soir', time: '18:00', elapsed: 600 }],
    }),
  )
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
  tap('Séances')
  click('.complete')
  tap('Supprimer de l’historique')
  expect(document.querySelector('dialog')?.textContent).toContain('Matin')
  back()
  expect(read().history).toHaveLength(2)
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history.map((e) => e.name)).toEqual(['Soir'])
  expect(document.querySelector('dl')?.textContent).toContain('Soir')
  back()
  tap('Mon profil')
  expect(
    [...document.querySelectorAll('.totals b')].map((e) => e.textContent),
  ).toEqual(['10:00', '1'])
  back()
  tap('Liste')
  click('.entry:not(.upcoming-workout)')
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history).toHaveLength(0)
  expect(document.querySelector('.entry:not(.upcoming-workout)')).toBeNull()
  tap('Aujourd’hui')
  expect(document.querySelector('.streak')?.textContent).toContain('0 jours')
})
