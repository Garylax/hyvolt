// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { act } from 'react'
it('crée le programme, joue une séance du jour, adapte la suite et conserve le bilan', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
  localStorage.setItem('hyvolt.v1', '{invalid')
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => {
    await import('./main')
  })
  function tap(label: string) {
    const b = Array.from(document.querySelectorAll('button')).find(
      (b) =>
        b.textContent?.trim() === label ||
        b.getAttribute('aria-label') === label,
    )
    if (!b)
      throw Error('Bouton absent ' + label + ' / ' + document.body.textContent)
    act(() => b.click())
  }
  const state = () => JSON.parse(localStorage.getItem('hyvolt.v2')!)
  tap('Commencer')
  for (let i = 0; i < 3; i++) tap('Continuer')
  const input = document.querySelector('input')!
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input, 'Maison')
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  tap('Tout cocher')
  for (let i = 0; i < 5; i++) tap('Continuer')
  expect(document.body.textContent).toContain('Tractions')
  tap('Je ne sais pas')
  expect(document.querySelector('.wheel')?.getAttribute('aria-disabled')).toBe(
    'true',
  )
  tap('Je débute')
  expect(state().profile.maxima).toEqual([null, null, null, null])
  tap('Préparer ma séance')
  tap('+5 min')
  tap('Revenir à 20 min')
  tap('Suivant')
  tap('Suivant')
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
  tap('Terminer les modifications')
  expect(document.body.textContent).toContain(replacement.textContent)
  tap('Commencer')
  act(() => {
    vi.advanceTimersByTime(3000)
  })
  expect(state().run.elapsed).toBe(0)
  tap('Pause')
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
    if (!step.ex) tap('Passer')
    else if (step.ex.timed)
      act(() => {
        vi.advanceTimersByTime(step.seconds * 1000)
      })
    else tap('Valider cet exercice')
  }
  tap('Dur')
  tap('Valider l’adaptation')
  expect(document.body.textContent).toContain('Mon historique')
  expect(state().profile.progress).toBe(-1)
  expect(state().history[0].sets.length).toBeGreaterThan(0)
  expect(state().run).toBeUndefined()
  tap('Aujourd’hui')
  expect(document.body.textContent).toContain('1 jour')
  tap('Réglages')
  tap('Clair')
  expect(document.body.classList.contains('light')).toBe(true)
  tap('Modifier mon profil')
  tap('Femme')
  tap('Enregistrer')
  expect(state().profile.sex).toBe(2)
  tap('Me rappeler mes séances')
  tap('Modifier mes rappels')
  tap('3')
  tap('Enregistrer')
  expect(state().reminder).toMatchObject({ enabled: true, count: 3 })
  tap('Mes lieux et mon matériel')
  tap('À différents endroits')
  const gym = document.querySelector('input')!
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(gym, 'Salle')
    gym.dispatchEvent(new Event('input', { bubbles: true }))
  })
  tap('Enregistrer')
  expect(state().profile.places[0].items.length).toBe(8)
  expect(state().profile.places[1]).toEqual({ name: 'Salle', items: [] })
  tap('Mon rythme')
  tap('Rythme régulier')
  tap('Enregistrer')
  tap('Retour')
  tap('Mon programme')
  const date = document.querySelector('summary')!
  act(() => date.click())
  tap('+5 min')
  expect(state().profile.schedule.overrides).toEqual({
    '2026-12-27': { minutes: 25, place: 0 },
  })
  tap('Semaine suivante')
  expect(document.querySelector('summary')?.textContent).toContain('20 min')
  tap('Mes exercices')
  expect(document.querySelector('select')).toBeNull()
  tap('Filtres')
  expect(document.querySelectorAll('select')).toHaveLength(3)
  tap('Grille')
  expect(document.querySelector('.tiles')).toBeTruthy()
  tap('Aujourd’hui')
  tap('Séance libre')
  tap('Suivant')
  tap('Suivant')
  tap('Commencer')
  tap('Pause')
  tap('Abandonner la séance')
  tap('Confirmer l’abandon')
  expect(state().run).toBeUndefined()
  expect(state().history).toHaveLength(1)
  act(() => {
    vi.setSystemTime(new Date(2026, 11, 28, 9))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  tap('Mon historique')
  expect(document.querySelector('.missed')?.textContent).toBe('27')
  expect(document.querySelector('.complete')?.textContent).toBe('25')
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
