// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ProfilePhoto } from './ProfilePhoto'
import { useTheme } from './theme'
import { readPhoto, photoKey } from './storage'

const { current, capture, discard, bars } = vi.hoisted(() => ({
  current: vi.fn(),
  capture: vi.fn(),
  discard: vi.fn(),
  bars: vi.fn(async () => {}),
}))
vi.mock('@capacitor/core', () => ({
  Capacitor: {
    getPlatform: () => 'android',
    convertFileSrc: () =>
      'https://localhost/_capacitor_file_/profile/capture.jpg',
  },
  registerPlugin: (name: string) =>
    name === 'SystemTheme' ? { current } : { capture, discard },
  SystemBars: { setStyle: bars },
  SystemBarsStyle: { Light: 'LIGHT', Dark: 'DARK' },
}))
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: {} }))

let root: Root
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root = createRoot(document.body.appendChild(document.createElement('div')))
})
afterEach(() => {
  act(() => root.unmount())
  document.body.replaceChildren()
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

function Theme({ value }: { value: number }) {
  return <span>{useTheme(value) ? 'clair' : 'sombre'}</span>
}
const render = (value: number) =>
  act(async () => root.render(<Theme value={value} />))
async function refresh() {
  await act(async () => {
    window.dispatchEvent(new Event('hyvolt-theme'))
  })
}
const light = () => document.body.classList.contains('light')

it('préfère uiMode à une WebView figée et respecte les deux thèmes forcés', async () => {
  const media = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => media)
  current.mockResolvedValue({ light: true })
  await render(2)
  expect(light()).toBe(true)
  expect(bars).toHaveBeenLastCalledWith({ style: 'LIGHT' })
  current.mockResolvedValue({ light: false })
  await refresh()
  expect(light()).toBe(false)
  expect(bars).toHaveBeenLastCalledWith({ style: 'DARK' })
  await render(0)
  await refresh()
  expect(light()).toBe(true)
  await render(1)
  media.matches = true
  media.dispatchEvent(new Event('change'))
  await refresh()
  expect(light()).toBe(false)
  expect(current).toHaveBeenCalledTimes(2)
})

it('ignore les réponses Android périmées et suit le navigateur si uiMode est indéfini', async () => {
  const media = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', () => media)
  let finish!: (value: { light: boolean }) => void
  const slow = new Promise((resolve) => {
    finish = resolve
  })
  current.mockReturnValueOnce(slow).mockResolvedValue({})
  await render(2)
  await refresh()
  expect(light()).toBe(true)
  await act(async () => finish({ light: false }))
  expect(light()).toBe(true)
  media.matches = false
  await act(async () => {
    media.dispatchEvent(new Event('change'))
  })
  expect(light()).toBe(false)
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  current.mockRejectedValueOnce(Error('bridge'))
  media.matches = true
  await refresh()
  expect(light()).toBe(true)
  expect(warn).toHaveBeenCalledOnce()
})

const original = 'data:image/jpeg;base64,AAAA'
async function tap(label: string) {
  const button = [...document.querySelectorAll('button')].find(
    (b) => b.textContent === label,
  )
  expect(button, label).toBeTruthy()
  await act(async () => button!.click())
}
async function takePhoto() {
  localStorage.setItem(photoKey, original)
  await act(async () =>
    root.render(
      <ProfilePhoto t={(fr) => fr} photo={original} setPhoto={vi.fn()} />,
    ),
  )
  await tap('Changer la photo')
  await tap('Prendre une photo')
}

it('propose la galerie si Android refuse la caméra, sans remplacer la photo', async () => {
  capture.mockRejectedValueOnce({ code: 'DENIED' })
  const click = vi
    .spyOn(HTMLInputElement.prototype, 'click')
    .mockImplementation(() => {})
  await takePhoto()
  expect(document.querySelector('[role=status]')?.textContent).toContain(
    'refusé',
  )
  await tap('Choisir dans la galerie')
  expect(click).toHaveBeenCalledOnce()
  await tap('Annuler')
  expect(readPhoto()).toBe(original)
  expect(discard).not.toHaveBeenCalled()
})

it('annule la caméra sans signaler un refus et libère une capture illisible', async () => {
  capture
    .mockRejectedValueOnce({ code: 'CANCELLED' })
    .mockResolvedValueOnce({ uri: 'file:///profile/capture.jpg' })
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: false })),
  )
  await takePhoto()
  expect(document.querySelector('[role=status]')).toBeNull()
  await tap('Prendre une photo')
  expect(discard).toHaveBeenCalledOnce()
  expect(readPhoto()).toBe(original)
})

it('recadre la capture locale, borne le déplacement et conserve la photo si le stockage échoue', async () => {
  capture.mockResolvedValueOnce({ uri: 'file:///profile/capture.jpg' })
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      blob: async () => new Blob([], { type: 'image/jpeg' }),
    })),
  )
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:camera',
    revokeObjectURL: vi.fn(),
  })
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 600
      naturalHeight = 1000
      async decode() {}
    },
  )
  const drawImage = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
    'data:image/jpeg;base64,BBBB',
  )
  await takePhoto()
  expect(fetch).toHaveBeenCalledWith(
    'https://localhost/_capacitor_file_/profile/capture.jpg',
    { cache: 'no-store' },
  )
  expect(discard).toHaveBeenCalledOnce()
  const range = document.querySelector('input[type=range]')!
  const crop = document.querySelector('.crop')!
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(range, '2')
    range.dispatchEvent(new Event('input', { bubbles: true }))
  })
  act(() => {
    for (let i = 0; i < 40; i++)
      crop.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw Error('quota')
  })
  await tap('Valider')
  expect(drawImage).toHaveBeenCalledWith(
    expect.anything(),
    150,
    0,
    300,
    300,
    0,
    0,
    256,
    256,
  )
  expect(document.querySelector('dialog [role=alert]')).toBeTruthy()
  expect(readPhoto()).toBe(original)
  act(() => {
    window.dispatchEvent(new Event('hyvolt-back'))
  })
  expect(document.querySelector('dialog')).toBeNull()
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:camera')
  expect(readPhoto()).toBe(original)
})
