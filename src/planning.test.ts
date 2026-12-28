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
  expect(document.querySelector('.day-workout .line')).toBeNull()
  click('.day-workout .workout-row > button')
  expect(document.querySelector('.day-workout .line')).toBeTruthy()
  expect(document.body.textContent).not.toContain('Maison')
  tap('Modifier la séance')
  tap('+5 min')
  tap('Sauvegarder')
  const today = () => read().profile.schedule.overrides?.['2026-12-25']
  expect(today()?.minutes).toBe(25)
  click('.day-workout .workout-row > button')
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
  expect(document.querySelector('.day-workout .line')).toBeNull()
  click('.day-workout .workout-row > button')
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
  expect(document.querySelector('dl')).toBeNull()
  click('.content > .workout-row > button')
  tap('Supprimer de l’historique')
  expect(document.querySelector('dialog')?.textContent).toContain('Matin')
  back()
  expect(read().history).toHaveLength(2)
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history.map((e) => e.name)).toEqual(['Soir'])
  click('.content > .workout-row > button')
  expect(document.querySelector('dl')?.textContent).toContain('Soir')
  back()
  tap('Mon profil')
  expect(
    [...document.querySelectorAll('.totals b')].map((e) => e.textContent),
  ).toEqual(['10:00', '1'])
  back()
  tap('Liste')
  click('.entry:not(.upcoming-workout)')
  click('.content > .workout-row > button')
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history).toHaveLength(0)
  expect(document.querySelector('.entry:not(.upcoming-workout)')).toBeNull()
  tap('Aujourd’hui')
  expect(document.querySelector('.streak')?.textContent).toContain('0 jours')
})

async function startAlpha7(l = 0) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const data = read()
  data.l = l
  data.ready = true
  data.profile.warm = false
  data.profile.stretch = false
  data.programs = [
    {
      name: 'Tempo',
      minutes: 10,
      zone: -1,
      location: '',
      intensity: 1,
      cycles: 2,
      rest: 10,
      between: 15,
      warm: false,
      stretch: false,
      items: [{ key: 'Squats', amount: 6 }],
    },
  ]
  localStorage.setItem(key, JSON.stringify(data))
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
}

it('ajoute et replie les séances, enregistre le test Soleil et garde la séance initiale disponible', async () => {
  await startAlpha7()
  tap('Programme')
  click('.week .current')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Soleil')
  tap('Sauvegarder')
  const extra = read().profile.schedule.overrides?.['2026-12-25'].extra
  expect(extra).toMatchObject([{ minutes: 5, planet: 'sun' }])
  expect(
    document.querySelectorAll('.day-workout [aria-expanded=false]'),
  ).toHaveLength(2)
  tap('Aujourd’hui')
  expect(
    document.querySelectorAll('.scheduled [aria-expanded=false]'),
  ).toHaveLength(2)
  expect(document.querySelector('.workout-body')).toBeNull()
  click('.workout-row:last-child > button')
  expect(document.querySelectorAll('.workout-body')).toHaveLength(1)
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  act(() => {
    vi.advanceTimersByTime(33000)
  })
  const score = document.querySelector('input[inputmode=numeric]')!
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(score, '14')
    score.dispatchEvent(new Event('input', { bubbles: true }))
  })
  tap('Terminer')
  expect(read().history[0]).toMatchObject({
    free: false,
    planet: 'sun',
    slot: extra![0].id,
    record: { seconds: 30, reps: 14 },
  })
  expect(
    document.querySelectorAll('.calendar .complete.planned svg'),
  ).toHaveLength(2)
  click('.calendar .complete')
  expect(document.querySelectorAll('.workout-row')).toHaveLength(2)
  back()
  tap('Liste')
  expect(document.querySelector('.upcoming-workout')?.textContent).toContain(
    'Terre',
  )
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe('Terre')
})

it('planifie une copie du circuit, supprime le modèle et joue encore la copie après suppression de la première séance', async () => {
  await startAlpha7()
  tap('Programme')
  click('.week .current')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Tempo')
  tap('Sauvegarder')
  click('.workout-row > button')
  tap('Supprimer la séance')
  click('dialog .danger')
  tap('Bibliothèque')
  tap('Programmes')
  tap('Supprimer Tempo')
  tap('Annuler')
  expect(read().programs).toHaveLength(1)
  tap('Supprimer Tempo')
  click('dialog .danger')
  expect(read().programs).toEqual([])
  expect(read().profile.schedule.overrides?.['2026-12-25'].program?.name).toBe(
    'Tempo',
  )
  tap('Aujourd’hui')
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  expect(read().run?.options).toMatchObject({
    free: false,
    name: 'Tempo',
    minutes: 10,
  })
  expect(read().run?.steps.map((s) => s.reps)).toEqual([6, 0, 6])
})

it('ouvre les programmes bilingues depuis Library et lance une planète sans remplacer le programme principal', async () => {
  await startAlpha7(1)
  tap('Library')
  expect(document.querySelector('.exercise')).toBeTruthy()
  tap('Programs')
  expect(document.querySelectorAll('.planets')).toHaveLength(4)
  expect(document.querySelectorAll('.planets section')).toHaveLength(10)
  tap('Mercury')
  expect(document.querySelector('.planet-details')?.textContent).toContain(
    'Flash start',
  )
  click('.planet-details .anchor button')
  tap('Fast feet')
  tap('Prepare · 12 min')
  tap('Next')
  tap('Next')
  tap('Start')
  expect(read().run?.options).toMatchObject({
    free: true,
    planet: 'mercury',
    name: 'Mercury · Fast feet',
  })
  expect(read().profile.planet).toBeUndefined()
})

it('sépare la progression libre du programme principal et protège la séance en pause', async () => {
  await startAlpha7()
  tap('Programme')
  click('.content > .dropdown .anchor button')
  tap('Lune')
  expect(read().profile.planet).toBe('moon')
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe('Lune')
  tap('Séance libre')
  tap('Lancer un programme existant')
  tap('Soleil')
  tap('Préparer · 5 min')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  act(() => {
    vi.advanceTimersByTime(33000)
  })
  tap('Terminer')
  expect(read().history[0]).toMatchObject({ free: true, planet: 'sun' })
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe('Lune')
  tap('Bibliothèque')
  tap('Programmes')
  tap('Soleil')
  expect(document.querySelector('.planet-details')?.textContent).toContain(
    'Zénith',
  )
  tap('Aujourd’hui')
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  back()
  back()
  tap('Bibliothèque')
  tap('Programmes')
  tap('Soleil')
  expect(
    document.querySelector<HTMLButtonElement>('.planet-details .primary')
      ?.disabled,
  ).toBe(true)
  expect(read().run?.options.planet).toBe('moon')
})
