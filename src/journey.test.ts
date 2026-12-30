// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { act } from 'react'
import { read } from './storage'
it('crée le programme, joue une séance du jour, adapte la suite et conserve le bilan', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
  function click(selector: string) {
    const el = document.querySelector<HTMLElement>(selector)
    expect(el, selector).toBeTruthy()
    act(() => el!.click())
  }
  function type(selector: string, value: string) {
    const el = document.querySelector<HTMLInputElement>(selector)!
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(el, value)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  function tap(label: string) {
    const b = Array.from(document.querySelectorAll('button')).find(
      (b) =>
        b.textContent?.trim() === label ||
        b.getAttribute('aria-label') === label,
    )
    if (!b)
      throw Error(
        'Bouton absent ' +
          label +
          ' / ' +
          document.body.textContent?.slice(0, 350),
      )
    act(() => b.click())
  }
  const state = () => JSON.parse(localStorage.getItem('hyvolt.v4')!)
  function back() {
    act(() => {
      window.dispatchEvent(new Event('hyvolt-back'))
    })
  }
  tap('Commencer')
  back()
  tap('Commencer')
  tap('Continuer')
  tap('0')
  tap('Continuer')
  expect(document.querySelector('h1')?.textContent).toContain('Où')
  tap('Retour')
  tap('2')
  tap('Continuer')
  tap('+1 min')
  tap('−1 min')
  tap('Continuer')
  type('input', 'Maison')
  click('.compact input')
  for (let i = 0; i < 4; i++) tap('Continuer')
  expect(document.querySelectorAll('.personal .wheel')).toHaveLength(3)
  expect(document.querySelector('.personal')?.textContent).not.toMatch(
    /Effacer|Choisir/,
  )
  expect(
    [...document.querySelectorAll('.personal .picked')].map(
      (x) => x.textContent,
    ),
  ).toEqual(['27', '175', '70'])
  click('.personal .wheel [data-value="38"]')
  click('.personal .wheel [data-value="0"]')
  tap('Continuer')
  expect(document.body.textContent).toContain('Tractions')
  expect(document.querySelector('h1')?.textContent).toBe('Tes maximums')
  tap('+10 s')
  expect(document.querySelector('.wide .picked')?.textContent).toBe('00:10')
  tap('−10 s')
  expect(document.querySelector('.wide .picked')?.textContent).toBe('00:00')
  tap('+30 s')
  expect(document.querySelector('.wide .picked')?.textContent).toBe('00:30')
  tap('Je ne sais pas')
  expect(document.querySelector('.wheel')?.getAttribute('aria-disabled')).toBe(
    'true',
  )
  expect(document.querySelector('.wide')?.textContent).toContain('01:00')
  tap('Je ne sais pas')
  click('.scale .wheel span:nth-child(12)')
  tap('Je débute · passer la calibration')
  tap('Retour')
  expect(
    document.querySelector('.scale .wheel')?.getAttribute('aria-valuenow'),
  ).toBe('10')
  tap('Je débute · passer la calibration')
  expect(document.body.textContent).toContain('Me rappeler mes séances')
  tap('Me rappeler mes séances')
  expect(document.querySelectorAll('.vertical .wheel')).toHaveLength(2)
  const minute = document.querySelector<HTMLElement>(
    '.time-wheels > :last-child .vertical .wheel',
  )!
  act(() => {
    minute.scrollTop = 59 * 44
    minute.dispatchEvent(new Event('scroll'))
  })
  expect(minute.getAttribute('aria-valuetext')).toBe('59')
  click('.time-wheels > :first-child .vertical [data-value="23"]')
  tap('Me rappeler mes séances')
  tap('Créer mon programme')
  expect(state().reminder.time).toBe('23:59')
  expect(state().profile.personal).toEqual(['', '175', '70'])
  expect(state().calibrationDue).toBe('2027-01-25')
  expect(document.querySelector('.scheduled small')?.textContent).toBe('Maison')
  expect(state().profile.maxima).toEqual([null, null, null, null])
  expect(
    [...document.querySelectorAll('nav button')].map((b) => b.textContent),
  ).toEqual(['Aujourd’hui', 'Programme', 'Bibliothèque'])
  expect(document.querySelector('.scheduled h2')?.textContent).toBe(
    'Cardio-training',
  )
  expect(document.body.textContent).not.toContain('Mon historique')
  tap('Préparer ma séance')
  tap('+5 min')
  tap('Revenir à 20 min')
  tap('Suivant')
  tap('Suivant')
  tap('Éditer le programme')
  expect(document.body.textContent).not.toContain('Échauffement')
  tap('Retour')
  expect(document.body.textContent).toContain('Commencer')
  tap('Éditer le programme')
  const swap = document.querySelector<HTMLButtonElement>(
    'button.line:not(:disabled)',
  )!
  act(() => swap.click())
  expect(document.body.textContent).toContain('Suggestions')
  const replacement = document.querySelector<HTMLButtonElement>(
    '.content > p + button',
  )!
  act(() => replacement.click())
  tap('Sauvegarder')
  expect(document.body.textContent).toContain(replacement.textContent)
  tap('Commencer')
  act(() => {
    vi.advanceTimersByTime(3000)
  })
  expect(state().run.elapsed).toBe(0)
  expect(document.querySelector('.upcoming')?.textContent).toContain('À suivre')
  expect(document.querySelector('.elapsed b')?.textContent).toBe('00:00')
  back()
  tap('Arrêter et faire le bilan')
  tap('Reprendre la séance')
  tap('Pause')
  tap('Reprendre plus tard aujourd’hui')
  expect(state().run.paused).toBe(true)
  tap('Reprendre')
  for (let i = 0; i < 100; i++) {
    const r = state().run
    const step = r.steps[r.index]
    if (!step) break
    if (r.countdown)
      act(() => {
        vi.advanceTimersByTime(3000)
      })
    if (!step.ex) tap('Passer')
    else if (step.ex.timed)
      act(() => {
        vi.advanceTimersByTime(step.seconds * 1000)
      })
    else tap('Valider cet exercice')
  }
  for (const [rating, change] of [
    ['Très dur', '−3 rép. ou −9 s par série, +6 s de repos.'],
    ['Dur', '−1 rép. ou −3 s par série, +2 s de repos.'],
    ['Juste', 'On garde la même charge.'],
    ['Facile', '+1 rép. ou +3 s par série, −2 s de repos.'],
    ['Très facile', '+3 rép. ou +9 s par série, −6 s de repos.'],
  ]) {
    tap(rating)
    expect(document.querySelector('.adaptation')?.textContent).toContain(change)
  }
  tap('Douleur ou blessure ?')
  expect(document.body.textContent).toContain('zones à exclure')
  tap('Jambes et fessiers')
  tap('+1 j')
  expect(document.querySelector('.adaptation')?.textContent).toContain(
    '−1 rép.',
  )
  tap('Dur')
  expect(document.querySelector('.adaptation')?.textContent).toContain(
    '−1 rép. ou −3 s par série, +2 s de repos.',
  )
  tap('Valider l’adaptation')
  expect(document.querySelector('.calendar .complete')).toBeTruthy()
  expect(document.querySelector('nav [aria-current]')?.textContent).toBe(
    'Programme',
  )
  expect(state().profile.progress).toBe(-1)
  expect(state().profile.injuries).toEqual({ 2: '2027-01-02' })
  expect(state().profile.avoid).toEqual([])
  expect(state().history[0].sets.length).toBeGreaterThan(0)
  expect(state().run).toBeUndefined()
  expect(state().history[0]).toMatchObject({
    time: '09:00',
    name: 'Cardio-training · Corps entier et cardio',
    difficulty: 4,
  })
  click('.calendar .complete')
  expect(document.querySelector('.page-header h1')?.textContent).toContain(
    '25 décembre 2026',
  )
  click('.workout-row > button')
  expect(document.querySelector('.workout-row')?.textContent).toContain(
    'Corps entier et cardio',
  )
  tap('Supprimer de l’historique')
  tap('Annuler')
  expect(state().history).toHaveLength(1)
  tap('Retour')
  back()
  expect(document.body.textContent).toContain('1 jour')
  tap('Mon profil')
  expect(document.body.textContent).toContain('Mes statistiques')
  expect(document.querySelector('.totals div:last-child b')?.textContent).toBe(
    '1',
  )
  expect(document.querySelector('.line-chart')).toBeNull()
  tap('Graphe')
  expect(document.querySelector('.totals, .records')).toBeNull()
  const charts = document.querySelectorAll('.line-chart svg')
  expect(charts).toHaveLength(2)
  for (const chart of charts) {
    expect(chart.querySelector('path')?.getAttribute('d')).toMatch(/V.*H/)
    const points = Array.from(chart.querySelectorAll('circle'), (point) =>
      [point.getAttribute('cx'), point.getAttribute('cy')].join(','),
    )
    expect(points).toHaveLength(7)
    expect(chart.querySelector('polyline')?.getAttribute('points')).toBe(
      points.join(' '),
    )
  }
  tap('Période · Semaine')
  tap('Depuis toujours')
  expect(document.querySelector('.line-chart')?.textContent).toContain('2026')
  expect(document.querySelectorAll('.line-chart circle')).toHaveLength(2)
  expect(document.querySelector('.line-chart')?.innerHTML).not.toMatch(
    /NaN|Infinity/,
  )
  tap('Résumé')
  expect(document.querySelector('.line-chart')).toBeNull()
  expect(document.querySelector('.totals')).toBeTruthy()
  expect(document.querySelector('.records')).toBeTruthy()
  back()
  tap('Réglages')
  tap('Langue · Français')
  tap('English')
  expect(document.documentElement.lang).toBe('en')
  tap('Language · English')
  tap('Français')
  expect(document.documentElement.lang).toBe('fr')
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            tag_name: 'v0.9.5',
            assets: [
              {
                browser_download_url:
                  'https://github.com/Garylax/hyvolt/releases/download/v0.9.5/hyvolt.apk',
              },
            ],
          },
        ],
      }),
  )
  async function check() {
    const update = Array.from(document.querySelectorAll('button')).find(
      (x) => x.textContent === 'Vérifier les mises à jour',
    )
    await act(async () => update!.click())
  }
  await check()
  expect(document.querySelector('.version')?.textContent).toContain(
    'Vérification impossible',
  )
  await check()
  expect(document.querySelector('.version a')?.getAttribute('href')).toBe(
    'https://github.com/Garylax/hyvolt/releases/download/v0.9.5/hyvolt.apk',
  )
  tap('Clair')
  expect(document.body.classList.contains('light')).toBe(true)
  tap('Modifier mon profil')
  expect(document.body.textContent).not.toContain('séance habituelle')
  expect(document.querySelector('input[type=number]')).toBeNull()
  click('.personal .wheel [data-value="35"]')
  tap('Femme')
  tap('Sauvegarder')
  expect(state().profile.sex).toBe(1)
  expect(state().profile.personal[0]).toBe('35')
  tap('Me rappeler mes séances')
  tap('Modifier mes rappels')
  tap('Ajouter un rappel')
  click('.row + .duration .wheel [data-value="7"]')
  click('.time-wheels > :first-child .vertical [data-value="8"]')
  click('.time-wheels > :last-child .vertical [data-value="5"]')
  tap('Sauvegarder')
  expect(state().reminder).toMatchObject({
    enabled: true,
    delays: [15, 7],
    time: '08:05',
  })
  tap('Mes lieux et mon matériel')
  tap('À différents endroits')
  type('input', 'Salle')
  tap('Supprimer ce lieu')
  expect(document.querySelector('dialog')?.textContent).toContain('Salle')
  back()
  expect(document.querySelector('dialog')).toBeNull()
  tap('Sauvegarder')
  expect(state().profile.places[0].items).toEqual([0, 1, 2, 3, 4, 5, 7, 8, 9])
  expect(state().profile.places[1]).toEqual({ name: 'Salle', items: [] })
  tap('Mon rythme')
  tap('Personnalisé')
  expect(document.querySelectorAll('.days .day')).toHaveLength(7)
  click('.days .day button')
  expect(
    document
      .querySelector('.day-editor + .day button')
      ?.getAttribute('aria-expanded'),
  ).toBe('true')
  tap('+1 min')
  expect(document.querySelector('.day button')?.textContent).toContain('21 min')
  tap('Rythme régulier')
  click('.interval + div button')
  expect(document.querySelectorAll('.date-wheels .wheel')).toHaveLength(3)
  expect(document.querySelector('input[type=date]')).toBeNull()
  const interval = document.querySelector<HTMLElement>('.interval .wheel')!
  act(() => {
    interval.scrollLeft = 48 * 4
    interval.dispatchEvent(new Event('scroll'))
  })
  expect(interval.getAttribute('aria-valuenow')).toBe('5')
  click('.interval .wheel [data-value="2"]')
  tap('Sauvegarder')
  tap('Retour')
  tap('Programme')
  expect(document.querySelector('.today-info')?.textContent).toContain(
    'Aujourd’hui',
  )
  expect(document.querySelector('.track')?.textContent).toContain(
    'Cardio-training',
  )
  expect(document.querySelector('summary')).toBeNull()
  tap('Détails du programme')
  expect(
    document.querySelectorAll('dialog .program-sessions > div'),
  ).toHaveLength(3)
  expect(
    document.querySelector('dialog .program-sessions')?.textContent,
  ).toContain('Montées de genoux')
  expect(document.querySelector('dialog')?.textContent).toContain(
    'Dos, hanches et fentes',
  )
  back()
  click('.range')
  tap('Semaine suivante')
  expect(document.body.textContent).toMatch(/20\smin/)
  tap('Bibliothèque')
  expect(document.querySelector('select')).toBeNull()
  tap('Filtres')
  expect(document.querySelectorAll('select')).toHaveLength(0)
  expect(document.querySelectorAll('.dropdown')).toHaveLength(3)
  tap('Grille')
  expect(document.querySelector('.tiles')).toBeTruthy()
  type('[type=search]', 'squat')
  click('.exercise')
  expect(document.querySelector('.subpage')?.textContent).toContain('Conseil')
  tap('Retour')
  tap('Nouvel exercice')
  type('.subpage input', 'Test libre')
  tap('Exercice chronométré')
  tap('+1 s')
  tap('Sauvegarder')
  expect(state().profile.custom[0].seconds).toBe(31)
  tap('Aujourd’hui')
  tap('Séance libre')
  tap('Créer ma séance')
  tap('Suivant')
  tap('Suivant')
  tap('Ajouter un exercice')
  type('[type=search]', 'test libre')
  click('.exercise')
  expect(document.querySelector('.builder .lucide-check')).toBeNull()
  tap('Sauvegarder')
  type('input', 'Circuit 1')
  tap('Sauvegarder')
  expect(
    document.querySelector('.builder .lucide-save + .lucide-check'),
  ).toBeTruthy()
  click('.phases input')
  expect(document.querySelector('.builder .lucide-check')).toBeNull()
  click('.phases input')
  expect(state().programs[0]).toMatchObject({
    name: 'Circuit 1',
    cycles: 3,
    minutes: 15,
    rest: 20,
    between: 45,
  })
  tap('Retour')
  tap('Retour')
  tap('Retour')
  tap('Retour')
  tap('Séance libre')
  tap('Lancer un programme existant')
  tap('Circuit 1 · 15 min')
  tap('Suivant')
  tap('Suivant')
  expect(document.querySelector('.builder .lucide-check')).toBeTruthy()
  tap('Commencer')
  expect(state().run.options.name).toBe('Circuit 1')
  expect(read().run?.paused).toBe(true)
  expect(read().programs[0].name).toBe('Circuit 1')
  act(() => {
    vi.advanceTimersByTime(3000)
  })
  tap('Passer')
  for (const digit of ['3', '2', '1']) {
    expect(document.querySelector('.focus b')?.textContent).toBe(digit)
    expect(state().run.inStep).toBe(0)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
  }
  expect(document.querySelector('.focus b')?.textContent).toBe('00:31')
  act(() => {
    vi.advanceTimersByTime(31000)
  })
  tap('+5 s')
  expect(document.querySelector('.focus b')?.textContent).toBe('00:50')
  expect(document.querySelector('.transition')?.textContent).toBe('Cycle 2')
  tap('Pause')
  tap('Abandonner la séance')
  tap('Confirmer l’abandon')
  expect(state().run).toBeUndefined()
  expect(state().history).toHaveLength(1)
  act(() => {
    vi.setSystemTime(new Date(2026, 11, 28, 9))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(document.querySelector('.rest-day')?.textContent).toContain(
    '4 séances prévues · 80 min',
  )
  expect(document.querySelector('.next-workout strong')?.textContent).toContain(
    'Cardio-training',
  )
  expect(document.querySelector('.next-workout small')?.textContent).toBe(
    'Demain · 20 min',
  )
  expect(
    document.querySelector('.next-workout time')?.getAttribute('datetime'),
  ).toBe('2026-12-29')
  click('.next-workout')
  expect(document.querySelector('.page-header h1')?.textContent).toContain(
    '29 décembre 2026',
  )
  expect(document.querySelector('.day-workout')?.textContent).toContain(
    'Cardio-training',
  )
  tap('Retour')
  expect(document.querySelector('nav [aria-current]')?.textContent).toBe(
    'Programme',
  )
  expect(
    document.querySelector('.segments [aria-pressed=true]')?.textContent,
  ).toBe('Calendrier')
  const nextDay = '.calendar .planned[aria-label^="2026-12-29"]'
  expect(document.querySelector(nextDay)?.textContent).toBe('29')
  tap('Historique')
  expect(document.querySelector('.entry')?.textContent).toContain('25/12/26')
  tap('Retour')
  click(nextDay)
  click('.day-workout .workout-row > button')
  expect(document.querySelector('.day-workout .line')).toBeTruthy()
  back()
  tap('Aujourd’hui')
  tap('Calendrier')
  expect(document.querySelector('nav [aria-current]')?.textContent).toBe(
    'Programme',
  )
  expect(document.querySelector('.missed')?.textContent).toBe('27')
  expect(document.querySelector('.complete')?.textContent).toBe('25')
  click('.complete')
  click('.workout-row > button')
  expect(document.querySelector('.workout-row')?.textContent).toContain(
    'Corps entier et cardio',
  )
  back()
  back()
  tap('Réglages')
  tap('Réinitialiser complètement')
  tap('Annuler')
  expect(read().history).toHaveLength(1)
  tap('Réinitialiser complètement')
  localStorage.setItem('hyvolt.v2', '{invalid')
  tap('Tout effacer')
  expect(document.querySelector('.welcome')).toBeTruthy()
  expect(read()).toMatchObject({
    ready: false,
    programs: [],
    history: [],
    reminder: { enabled: false },
    profile: { injuries: {}, custom: [] },
  })
  expect(localStorage.getItem('hyvolt.v2')).toBeNull()
  vi.useRealTimers()
  vi.unstubAllGlobals()
}, 15000)
