// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { key, read } from './storage'
import { LocalNotifications } from '@capacitor/local-notifications'

vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  SystemBars: { setStyle: async () => {} },
  SystemBarsStyle: { Light: 'LIGHT', Dark: 'DARK' },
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
  expect(
    Array.from(
      document.querySelectorAll('.segments button'),
      (b) => b.textContent,
    ),
  ).toEqual(['Semaine', 'Calendrier'])
  tap('Détails du programme')
  tap('Modifier mon rythme')
  expect(document.querySelector('h1')?.textContent).toBe('Mon rythme')
  tap('+5 min')
  tap('Sauvegarder')
  expect(read().profile.schedule.duration).toBe(25)
  tap('Détails du programme')
  tap('Modifier mon rythme')
  tap('−5 min')
  tap('Sauvegarder')
  click('.week .today-info')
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
  tap('Calendrier')
  expect(document.querySelector('.totals')).toBeNull()
  expect(document.querySelector('.calendar')).toBeTruthy()
  expect(document.querySelector('.calendar .current.planned')).toBeTruthy()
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
  expect(document.querySelector('.day-workout .primary')).toBeNull()
  back()
  expect(document.querySelector('.calendar')).toBeTruthy()
  tap('Semaine')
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
  tap('Calendrier')
  click('.calendar .current')
  click('.day-workout .workout-row > button')
  expect(document.querySelector('.day-workout .primary')).toBeNull()
  back()
  back()
  tap('Mon profil')
  expect(document.querySelector('.totals')).toBeTruthy()
  tap('Graphe')
  expect(document.querySelector('.totals, .records, .line-chart')).toBeNull()
  expect(document.body.textContent).toContain(
    'Aucune séance sur cette période.',
  )
  tap('Résumé')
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
  tap('Bips de séance')
  expect(read().sounds).toBe(false)
  tap('Bips de séance')
  expect(read().sounds).toBe(true)
  const toggle = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[role="switch"]'),
  ).find((button) => button.textContent === 'Me rappeler mes séances')!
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
  tap('Calendrier')
  click('.complete')
  expect(document.querySelector('dl')).toBeNull()
  click('.day-workout > .workout-row > button')
  tap('Supprimer de l’historique')
  expect(document.querySelector('dialog')?.textContent).toContain('Matin')
  back()
  expect(read().history).toHaveLength(2)
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history.map((e) => e.name)).toEqual(['Soir'])
  click('.day-workout > .workout-row > button')
  expect(document.querySelector('dl')?.textContent).toContain('18:00')
  expect(document.querySelector('.workout-row')?.textContent).toContain('Soir')
  back()
  tap('Aujourd’hui')
  tap('Mon profil')
  expect(
    [...document.querySelectorAll('.totals b')].map((e) => e.textContent),
  ).toEqual(['10:00', '1'])
  back()
  tap('Programme')
  tap('Historique')
  click('.entry')
  click('.day-workout > .workout-row > button')
  tap('Supprimer de l’historique')
  tap('Supprimer')
  expect(read().history).toHaveLength(0)
  expect(document.querySelector('.entry')).toBeNull()
  tap('Retour')
  tap('Aujourd’hui')
  expect(document.querySelector('.streak')?.textContent).toBe('Série · 0 jour')
})

it('revient au mois de la prochaine séance même au changement d’année', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 31, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const data = read()
  data.ready = true
  data.profile.schedule.overrides = {
    '2026-12-31': { minutes: 0, place: 0 },
    '2027-01-01': { minutes: 35, place: 0 },
  }
  localStorage.setItem(key, JSON.stringify(data))
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
  click('.next-workout')
  expect(document.querySelector('.day-workout')?.textContent).toContain(
    '35 min',
  )
  tap('Retour')
  expect(document.querySelector('.pager')?.textContent).toContain(
    'janvier 2027',
  )
  click('.calendar .planned[aria-label^="2027-01-01"]')
  expect(document.querySelector('.day-workout')?.textContent).toContain(
    '35 min',
  )
})

async function startWithPrograms(l = 0) {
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

it('résume le premier créneau du lundi suivant sur l’accueil du samedi', async () => {
  await startWithPrograms()
  tap('Programme')
  click('.range')
  tap('Semaine suivante')
  click('.week-row')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Tempo')
  tap('Sauvegarder')
  back()
  tap('Aujourd’hui')
  act(() => {
    vi.setSystemTime(new Date(2026, 11, 26, 9))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const card = document.querySelector('.next-workout')!
  expect(card.querySelector('time')?.textContent).toBe('lundi 28 décembre')
  expect(card.textContent).toContain('Cardio-training')
  expect(card.textContent).not.toMatch(/Tempo|Demain|Polyvalence/)
})

it('ouvre le prochain créneau depuis un jour actif et actualise la carte après sa suppression', async () => {
  await startWithPrograms()
  expect(document.querySelector('.scheduled .track-label')?.textContent).toBe(
    'Polyvalence',
  )
  expect(
    document.querySelector('.next-workout time')?.getAttribute('datetime'),
  ).toBe('2026-12-28')
  click('.next-workout')
  expect(document.querySelector('h1')?.textContent).toContain(
    '28 décembre 2026',
  )
  click('.day-workout .workout-row > button')
  tap('Supprimer la séance')
  click('dialog .danger')
  tap('Retour')
  tap('Aujourd’hui')
  expect(
    document.querySelector('.next-workout time')?.getAttribute('datetime'),
  ).toBe('2026-12-30')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    'Cardio-training',
  )
})

it('prépare depuis le calendrier le créneau choisi du jour et conserve son identité', async () => {
  await startWithPrograms()
  tap('Programme')
  click('.week .today-info')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Tempo')
  tap('Sauvegarder')
  const slot = read().profile.schedule.overrides!['2026-12-25'].extra![0]
  back()
  tap('Calendrier')
  click('.calendar .current')
  click('.day-workout .workout-row:first-child > button')
  click('.day-workout .workout-row:nth-child(2) > button')
  expect(document.querySelectorAll('.day-workout .primary')).toHaveLength(2)
  click('.day-workout .workout-row:nth-child(2) .primary')
  expect(document.querySelector('h1')?.textContent).toBe('Durée de la séance')
  expect(document.querySelector('h2')?.textContent).toBe('Tempo')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  expect(read().run?.options).toMatchObject({
    free: false,
    id: slot.id,
    name: 'Tempo',
    minutes: 10,
    date: '2026-12-25',
  })
})

it('ajoute et replie les séances, enregistre le test Intensité maximale et garde la séance initiale disponible', async () => {
  await startWithPrograms()
  tap('Programme')
  click('.week .today-info')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Intensité maximale')
  tap('Sauvegarder')
  const extra = read().profile.schedule.overrides?.['2026-12-25'].extra
  expect(extra).toMatchObject([{ minutes: 5, trackId: 'ragnarok' }])
  expect(
    document.querySelectorAll('.day-workout [aria-expanded=false]'),
  ).toHaveLength(2)
  tap('Retour')
  tap('Aujourd’hui')
  expect(
    document.querySelectorAll('.scheduled [aria-expanded=false]'),
  ).toHaveLength(2)
  expect(
    Array.from(
      document.querySelectorAll('.scheduled .track-label'),
      (el) => el.textContent,
    ),
  ).toEqual(['Polyvalent', 'Polyvalent'])
  expect(document.querySelector('.workout-body')).toBeNull()
  click('.workout-row:last-child > button')
  expect(document.querySelectorAll('.workout-body')).toHaveLength(1)
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  act(() => vi.advanceTimersByTime(3000))
  expect(
    document.querySelector('img.player-animation')?.getAttribute('src'),
  ).toBe('/animations/knee-push-ups.webp')
  act(() => vi.advanceTimersByTime(30000))
  const score = document.querySelector('input[inputmode=numeric]')!
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(score, '14')
    score.dispatchEvent(new Event('input', { bubbles: true }))
  })
  tap('Valider')
  expect(read().history[0]).toMatchObject({
    free: false,
    trackId: 'ragnarok',
    slot: extra![0].id,
    record: { seconds: 30, reps: 14 },
  })
  expect(
    document.querySelectorAll('.calendar .complete.planned svg'),
  ).toHaveLength(2)
  click('.calendar .complete')
  expect(document.querySelectorAll('.workout-row')).toHaveLength(2)
  click('.day-workout .workout-row:nth-child(2) > button')
  expect(document.querySelectorAll('.day-workout .primary')).toHaveLength(1)
  expect(document.querySelector('.day-workout .primary')?.textContent).toBe(
    'Préparer ma séance',
  )
  back()
  tap('Semaine')
  expect(document.querySelector('.week .today-plan')?.textContent).toContain(
    'Corps entier et cardio',
  )
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    'Cardio-training',
  )
})

it('planifie une copie du circuit, supprime le modèle et joue encore la copie après suppression de la première séance', async () => {
  await startWithPrograms()
  tap('Programme')
  click('.week .today-info')
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Tempo')
  tap('Sauvegarder')
  click('.workout-row > button')
  tap('Supprimer la séance')
  click('dialog .danger')
  back()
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

it('ouvre les programmes bilingues depuis Library et lance un programme sans remplacer le programme principal', async () => {
  await startWithPrograms(1)
  tap('Library')
  expect(document.querySelectorAll('.exercise img')).toHaveLength(14)
  click('.exercise:has(img[src="/animations/plank.webp"])')
  expect(document.querySelector('.subpage img')?.getAttribute('src')).toBe(
    '/animations/plank.webp',
  )
  tap('Back')
  tap('Programs')
  expect(document.querySelector('.track-list h2')).toBeNull()
  expect(document.querySelectorAll('.track-list .track-label')).toHaveLength(10)
  expect(document.querySelectorAll('.track-list section')).toHaveLength(10)
  tap('HIIT')
  expect(document.querySelector('.track-details')?.textContent).not.toMatch(
    /Discovery|1\/12/,
  )
  const choices = document.querySelectorAll('.program-sessions button')
  expect(
    Array.from(choices, (x) => x.querySelector('strong')?.textContent),
  ).toEqual(['Jump intervals', 'High knees and jumps', 'Jumps and footwork'])
  expect(
    Array.from(choices, (x) => x.querySelector('span')?.textContent),
  ).toEqual([
    'High knees · Jumping jacks',
    'Side steps · High knees · Jumping jacks',
    'Jumping jacks · High knees · Side steps',
  ])
  expect(choices[0].getAttribute('aria-pressed')).toBe('true')
  click('.program-sessions button:nth-child(2)')
  expect(choices[1].getAttribute('aria-pressed')).toBe('true')
  tap('Prepare · 12 min')
  tap('Next')
  tap('Next')
  tap('Start')
  expect(read().run?.options).toMatchObject({
    free: true,
    trackId: 'loki',
    name: 'HIIT · High knees and jumps',
    sessionIndex: 1,
    rotation: 1,
  })
  expect(read().profile.trackId).toBeUndefined()
})

it('sépare la progression libre du programme principal et protège la séance en pause', async () => {
  await startWithPrograms()
  tap('Programme')
  tap('Détails du programme')
  click('dialog .dropdown .anchor button')
  expect(document.querySelectorAll('.options button')).toHaveLength(10)
  tap('Récupération active')
  expect(read().profile).toMatchObject({ goal: 0, trackId: 'valkyrie' })
  tap('Fermer')
  expect(document.querySelector('.track .track-label')?.textContent).toContain(
    'Remise en forme',
  )
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled .track-label')?.textContent).toBe(
    'Remise en forme',
  )
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    'Récupération active',
  )
  tap('Séance libre')
  tap('Lancer un programme existant')
  tap('Intensité maximale')
  tap('Préparer · 5 min')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  act(() => {
    vi.advanceTimersByTime(33000)
  })
  tap('Valider')
  expect(read().history[0]).toMatchObject({ free: true, trackId: 'ragnarok' })
  tap('Aujourd’hui')
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    'Récupération active',
  )
  tap('Bibliothèque')
  tap('Programmes')
  tap('Intensité maximale')
  expect(
    document.querySelector('.program-sessions [aria-pressed=true] strong')
      ?.textContent,
  ).toBe('Test de squats')
  tap('Aujourd’hui')
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  back()
  back()
  expect(document.body.textContent).toContain(
    'Récupération active · Mobilité debout',
  )
  tap('Bibliothèque')
  tap('Programmes')
  tap('Intensité maximale')
  expect(
    document.querySelector<HTMLButtonElement>('.track-details .primary')
      ?.disabled,
  ).toBe(true)
  expect(read().run?.options.trackId).toBe('valkyrie')
})

it('déplie et replie les catégories d’exercices et les programmes sans niveau de thème', async () => {
  await startWithPrograms()
  tap('Bibliothèque')
  expect(
    document.querySelectorAll('.category h2 [aria-expanded=true]'),
  ).toHaveLength(6)
  tap('Tout replier')
  expect(document.querySelector('.exercise')).toBeNull()
  tap('Cardio · souffle')
  expect(document.querySelectorAll('.exercise')).toHaveLength(4)
  expect(
    document.querySelector('.category [aria-expanded=true] .count')
      ?.textContent,
  ).toBe('4')
  expect(document.querySelector('.collapse-all')?.textContent).toBe(
    'Tout replier',
  )
  tap('Cardio · souffle')
  tap('Tout déplier')
  expect(
    document.querySelectorAll('.category h2 [aria-expanded=true]'),
  ).toHaveLength(6)
  tap('Programmes')
  tap('Cardio-training')
  expect(document.querySelectorAll('.program-sessions button')).toHaveLength(3)
  tap('Cardio-training')
  expect(document.querySelector('.track-details')).toBeNull()
  tap('Tout déplier')
  expect(document.querySelectorAll('.track-details')).toHaveLength(10)
  tap('Tout replier')
  expect(document.querySelectorAll('.track-details')).toHaveLength(0)
  expect(document.querySelectorAll('.track-list section')).toHaveLength(10)
  expect(document.body.textContent).toContain('Tempo')
})

it('conserve les quatre groupes de réglages et leurs actions en anglais', async () => {
  await startWithPrograms(1)
  tap('Settings')
  expect(
    Array.from(
      document.querySelectorAll('.settings section h2'),
      (el) => el.textContent,
    ),
  ).toEqual(['My profile', 'My preferences', 'My plan', 'My notifications'])
  tap('System')
  expect(read().theme).toBe(2)
  tap('Reset everything')
  tap('Cancel')
  expect(read().ready).toBe(true)
  tap('Back')
  expect(document.querySelector('.brand')).toBeTruthy()
})

it('montre le bilan écourté et garde l’intensité sans perdre le ressenti ni la fatigue', async () => {
  await startWithPrograms()
  tap('Préparer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  act(() => vi.advanceTimersByTime(3000))
  click('.focus')
  tap('Pause')
  tap('Arrêter et faire le bilan')
  expect(document.querySelector('h1')?.textContent).toBe('Séance écourtée')
  expect(
    Array.from(document.querySelectorAll('.stats b'), (el) => el.textContent),
  ).toEqual(['00:00', '0', '1'])
  tap('Très dur')
  tap('Forte')
  expect(document.querySelector('.adaptation')?.textContent).toContain(
    'Fatigue forte',
  )
  expect(document.querySelector('.adaptation')?.textContent).toContain(
    '−3 rép.',
  )
  tap('Garder l’intensité')
  expect(read().history[0]).toMatchObject({
    early: true,
    adjust: 0,
    difficulty: 5,
    fatigue: 1,
  })
  expect(read().profile.progress).toBe(0)
})

it('annule immédiatement la création ou les modifications sans écrire le brouillon', async () => {
  await startWithPrograms()
  const before = read()
  tap('Séance libre')
  tap('Créer ma séance')
  click('.phases input')
  tap('Suivant')
  tap('Suivant')
  tap('Ajouter un exercice')
  click('.exercise')
  tap('Sauvegarder')
  tap('Annuler')
  expect(document.querySelector('dialog')).toBeNull()
  expect(document.querySelector('h1')?.textContent).toBe('Séance libre')
  expect(read()).toEqual(before)
  tap('Lancer un programme existant')
  tap('Tempo · 10 min')
  tap('+5 min')
  tap('Suivant')
  tap('Suivant')
  tap('Supprimer')
  expect(document.querySelector('.slot')).toBeNull()
  click('header .cancel')
  expect(read()).toEqual(before)
  expect(document.querySelector('h1')?.textContent).toBe('Séance libre')
})

it('ouvre le même historique depuis le calendrier et la semaine en anglais', async () => {
  await startWithPrograms(1)
  expect(
    Array.from(document.querySelectorAll('nav button'), (b) => b.textContent),
  ).toEqual(['Today', 'Plan', 'Library'])
  tap('Plan')
  for (const selector of ['.week', '.calendar']) {
    const previous = document.querySelector(selector)!
    const button = document.querySelector('.history-toggle')!
    expect(
      button.compareDocumentPosition(previous) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(button.classList.contains('primary')).toBe(false)
    tap('History')
    expect(document.body.textContent).toContain('No workouts yet.')
    back()
    expect(document.querySelector('.subpage')).toBeNull()
    if (selector === '.week') tap('Calendar')
  }
  tap('Library')
  tap('Programs')
  tap('Expand all')
  tap('Collapse all')
  tap('Tempo · 10 min')
  tap('Cancel')
  expect(read().programs[0].name).toBe('Tempo')
})

it('filtre le matériel par identifiant après le retrait du vélo', async () => {
  await startWithPrograms()
  tap('Bibliothèque')
  tap('Filtres')
  click('.filters .anchor button')
  expect(document.querySelector('.options')?.textContent).not.toContain('Vélo')
  tap('Élastique')
  expect(
    Array.from(
      document.querySelectorAll('.exercise strong'),
      (el) => el.textContent,
    ),
  ).toEqual(['Rowing élastique'])
  click('.filters .anchor button')
  tap('Gilet lesté')
  expect(
    Array.from(
      document.querySelectorAll('.exercise strong'),
      (el) => el.textContent,
    ),
  ).toEqual(['Dips lestés', 'Tractions lestées'])
})

it('lance le deuxième créneau depuis Semaine et bloque tout double départ pendant la pause', async () => {
  await startWithPrograms()
  expect(document.querySelector('.masthead .brand')).toBeTruthy()
  tap('Programme')
  expect(document.querySelector('.brand, .back')).toBeNull()
  expect(document.querySelector('.week-progress')?.children).toHaveLength(4)
  expect(document.querySelector('.track')?.textContent).toContain(
    'Semaine 1 sur 4, 0 séance faite sur 1',
  )
  click('.today-info')
  tap('Ajouter une séance')
  tap('Retour')
  expect(document.querySelector('.day-workout .dropdown')).toBeNull()
  tap('Ajouter une séance')
  click('.day-workout .anchor button')
  tap('Tempo')
  tap('Sauvegarder')
  tap('Retour')
  expect(document.querySelectorAll('.start-workout')).toHaveLength(2)
  expect(document.querySelector('.today-plan')?.textContent).toContain('Tempo')
  click('.today-slot:last-child .start-workout')
  expect(document.querySelector('.page-header h1')?.textContent).toBe(
    'Durée de la séance',
  )
  expect(document.querySelector('.brand')).toBeNull()
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  expect(read().run?.options).toMatchObject({
    name: 'Tempo',
    minutes: 10,
    free: false,
    id: read().profile.schedule.overrides!['2026-12-25'].extra![0].id,
  })
  tap('Pause')
  tap('Retour')
  tap('Programme')
  expect(document.querySelector('.start-workout')).toBeNull()
  expect(document.querySelector('.today-plan')?.textContent).toContain(
    'Aujourd’hui',
  )
})

it('donne accès aux deux jours du week-end groupé et les sépare dès qu’une séance est prévue', async () => {
  await startWithPrograms(1)
  tap('Plan')
  expect(document.querySelector('.week')?.textContent).toContain('Weekend rest')
  click('.week-row:last-child')
  tap('Sunday 27')
  tap('Add workout')
  tap('Save')
  tap('Back')
  expect(document.querySelector('.week')?.textContent).not.toContain(
    'Weekend rest',
  )
  expect(document.querySelector('.week-row:last-child')?.textContent).toContain(
    'Sun 27',
  )
  expect(document.querySelector('.track')?.textContent).toContain(
    'Week 1 of 4, 0 of 2 workouts done',
  )
  act(() => {
    vi.setSystemTime(new Date(2026, 11, 26, 9))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(document.querySelector('.today-info')?.textContent).toContain(
    'Today, Saturday 26',
  )
  expect(document.querySelector('.today-info')?.textContent).toContain(
    'Rest day',
  )
  expect(document.querySelector('.start-workout')).toBeNull()
})

it('met à jour le statut, le segment et le départ après une suppression dans l’historique', async () => {
  await startWithPrograms()
  tap('Programme')
  tap('Commencer la séance')
  tap('Suivant')
  tap('Suivant')
  expect(document.body.textContent).not.toMatch(
    /Découverte|Volume|Densité|Récupération|1\/12/,
  )
  tap('Commencer')
  act(() => vi.advanceTimersByTime(3000))
  click('.focus')
  tap('Pause')
  tap('Arrêter et faire le bilan')
  tap('Valider l’adaptation')
  tap('Semaine')
  expect(document.querySelector('.today-plan .finished')).toBeTruthy()
  expect(document.querySelector('.start-workout')).toBeNull()
  const segment = () =>
    document.querySelector<HTMLElement>('.week-progress i')?.style.width
  expect(segment()).toBe('100%')
  tap('Historique')
  click('.entry')
  click('.workout-row > button')
  tap('Supprimer de l’historique')
  click('dialog .danger')
  expect(document.querySelector('.page-header h1')?.textContent).toBe(
    'Historique',
  )
  tap('Retour')
  expect(segment()).toBe('0%')
  expect(document.querySelector('.start-workout')).toBeTruthy()
})
