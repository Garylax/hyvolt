// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { act } from 'react'
it('crée le programme, joue une séance du jour, adapte la suite et conserve le bilan', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 25, 9))
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', vi.fn())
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
  const state = () => JSON.parse(localStorage.getItem('hyvolt.v1')!)
  for (let i = 0; i < 6; i++) tap('Continuer')
  tap('Ignorer le test')
  tap('Continuer')
  tap('Créer mon programme')
  tap('Aujourd’hui')
  tap('Préparer ma séance')
  tap('Commencer')
  tap('Pause')
  tap('Reprendre plus tard')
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
    else tap('Suivant')
  }
  tap('Dur')
  tap('Valider l’adaptation')
  expect(document.body.textContent).toContain('Historique')
  expect(state().profile.progress).toBe(-1)
  expect(state().history[0].sets.length).toBeGreaterThan(0)
  expect(state().run).toBeUndefined()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
