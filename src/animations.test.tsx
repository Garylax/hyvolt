/// <reference types="node" />
// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { catalog, type Exercise } from './catalog'
import { ExerciseAnimation, animationFor } from './animations'

const container = document.createElement('div')
let root: ReturnType<typeof createRoot> | undefined
const plank = catalog.find((ex) => ex.name[1] === 'Plank')!

function render(ex: Exercise) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root ??= createRoot(container)
  root.render(<ExerciseAnimation ex={ex} className="player-animation" />)
}

afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  vi.unstubAllGlobals()
})

it('associe 14 WebP animés 854×480 en boucle infinie aux exercices correspondants', () => {
  const files = Object.keys(import.meta.glob('/public/animations/*.webp'))
  expect(files).toHaveLength(14)
  expect(catalog.map(animationFor).filter(Boolean).sort()).toEqual(
    files.map((file) => file.slice('/public'.length)).sort(),
  )
  for (const ex of catalog) {
    const src = animationFor(ex)
    if (!src) continue
    expect(src).toBe(
      '/animations/' + ex.name[1].toLowerCase().replaceAll(' ', '-') + '.webp',
    )
    const bytes = readFileSync('public' + src)
    expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')
    // VP8X encode la largeur et la hauteur moins un sur 24 bits chacune.
    expect(bytes.toString('ascii', 12, 16), src).toBe('VP8X')
    expect(bytes.readUIntLE(24, 3) + 1, src).toBe(854)
    expect(bytes.readUIntLE(27, 3) + 1, src).toBe(480)
    let frames = 0
    let loops
    for (let i = 12; i < bytes.length;) {
      const chunk = bytes.toString('ascii', i, i + 4)
      const size = bytes.readUInt32LE(i + 4)
      if (chunk === 'ANIM') loops = bytes.readUInt16LE(i + 12)
      if (chunk === 'ANMF') frames++
      i += 8 + size + (size % 2)
    }
    expect(loops, src).toBe(0)
    expect(frames, src).toBeGreaterThan(1)
  }
})

it('affiche directement la planche et réserve l’haltère aux erreurs et exercices sans animation', () => {
  act(() => render(plank))
  const img = container.querySelector('img')!
  expect(img.getAttribute('src')).toBe('/animations/plank.webp')
  expect(container.querySelector('video, .fallback')).toBeNull()
  act(() => img.dispatchEvent(new Event('error')))
  expect(container.querySelector('.player-animation.fallback svg')).toBeTruthy()
  act(() => render(catalog[0]))
  expect(container.querySelector('img')?.getAttribute('src')).toBe(
    '/animations/push-ups.webp',
  )
  act(() => render({ ...plank, id: 'custom' }))
  expect(container.querySelector('.fallback svg')).toBeTruthy()
  expect(container.querySelector('img')).toBeNull()
})
