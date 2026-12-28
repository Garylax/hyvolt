// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { catalog } from './catalog'
import { ExerciseVideo, videoFor } from './videos'

const platform = vi.hoisted(() => ({ native: false }))
vi.mock('./native', () => platform)

const container = document.createElement('div')
let root: ReturnType<typeof createRoot> | undefined
const pushUps = catalog[0]
const squats = catalog.find((ex) => ex.name[1] === 'Squats')!

function render(ex = pushUps) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root ??= createRoot(container)
  root.render(<ExerciseVideo ex={ex} className="player-video" />)
}

afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  platform.native = false
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('associe chaque MP4 local à un seul exercice du catalogue', () => {
  const files = Object.keys(import.meta.glob('/public/videos/*.mp4'))
  expect(files.length).toBeGreaterThan(0)
  expect(catalog.map(videoFor).filter(Boolean).sort()).toEqual(
    files.map((file) => file.slice('/public'.length)).sort(),
  )
  expect(videoFor(pushUps)).toBe('/videos/push-ups.mp4')
  expect(videoFor({ ...pushUps, id: 'custom' })).toBeUndefined()
})

it('garde le cadre en cas d’erreur et relance la vidéo de l’exercice suivant', () => {
  act(() => render())
  const video = container.querySelector('video')!
  expect(video.muted && video.autoplay && video.loop && video.playsInline).toBe(
    true,
  )
  expect(video.preload).toBe('auto')
  act(() => video.dispatchEvent(new Event('error')))
  expect(container.querySelector('.player-video.fallback svg')).toBeTruthy()
  act(() => render(squats))
  expect(container.querySelector('video')?.getAttribute('src')).toBe(
    '/videos/squats.mp4',
  )
})

it('propose la lecture manuelle si la lecture automatique est interdite', async () => {
  act(() => render())
  const video = container.querySelector('video')!
  vi.spyOn(video, 'play').mockRejectedValue(
    new DOMException('', 'NotAllowedError'),
  )
  await act(async () => {
    video.dispatchEvent(new Event('canplay'))
  })
  expect(video.controls).toBe(true)
  expect(video.getAttribute('aria-hidden')).toBe('false')
})

it('charge le fichier entier sur Android et libère son URL même après une erreur', async () => {
  platform.native = true
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response('mp4'))
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
  const createObjectURL = vi.fn(() => 'blob:clip')
  const revokeObjectURL = vi.fn()
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
  await act(async () => render())
  expect(fetch).toHaveBeenCalledWith('/videos/push-ups.mp4', {
    signal: expect.any(AbortSignal),
  })
  expect(createObjectURL).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'video/mp4' }),
  )
  expect(container.querySelector('video')?.src).toBe('blob:clip')
  await act(async () => render(squats))
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:clip')
  expect(container.querySelector('.player-video.fallback svg')).toBeTruthy()
})
