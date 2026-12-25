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
  tap('Mon programme')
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
  tap('Mes séances')
  expect(document.querySelectorAll('.totals b')).toHaveLength(3)
  tap('Calendrier')
  click('.calendar .current')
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
  tap('Modifier mon profil')
  tap('Ajouter une blessure')
  click('dialog .anchor > button')
  back()
  expect(document.querySelector('.options')).toBeNull()
  tap('+5 j')
  tap('Valider')
  tap('Sauvegarder')
  expect(read().profile.injuries).toEqual({ 0: '2027-01-06' })
  expect(document.querySelector('.totals')).toBeTruthy()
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
})
