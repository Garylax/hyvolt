// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { LocalNotifications } from '@capacitor/local-notifications'
import { read, photoKey, readPhoto, resetData } from './storage'
import { upcoming } from './schedule'
import { allowReminders, remind } from './native'
import { checkUpdates } from './releases'
import { useAndroidUpdate } from './Update'
import { Account } from './Account'

const { install, addListener, remove } = vi.hoisted(() => {
  const remove = vi.fn()
  return {
    install: vi.fn(),
    addListener: vi.fn(
      async (
        _event: string,
        _listener: (data: {
          phase: string
          written: number
          size: number
        }) => void,
      ) => ({ remove }),
    ),
    remove,
  }
})
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  registerPlugin: (name: string) =>
    name === 'ApkUpdater' ? { install, addListener } : {},
}))
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    requestPermissions: vi.fn(async () => ({ display: 'granted' })),
    checkPermissions: vi.fn(async () => ({ display: 'granted' })),
    checkExactNotificationSetting: vi.fn(async () => ({
      exact_alarm: 'granted',
    })),
    changeExactNotificationSetting: vi.fn(async () => ({
      exact_alarm: 'granted',
    })),
    getPending: vi.fn(async () => ({ notifications: [] })),
    schedule: vi.fn(),
  },
}))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  vi.restoreAllMocks()
  localStorage.clear()
})

const tag = 'v0.6.0-alpha.6'
const url =
  'https://github.com/Garylax/hyvolt/releases/download/' +
  tag +
  '/hyvolt-' +
  tag +
  '.apk'
function release(tag_name: string, ...urls: string[]) {
  return {
    tag_name,
    assets: urls.map((browser_download_url) => ({ browser_download_url })),
  }
}
function response(...releases: ReturnType<typeof release>[]) {
  return { ok: true, json: async () => releases }
}

it('ignore les versions sans APK direct du dépôt et les URL de tags différents', async () => {
  const invalid = release(
    'v1.0.0',
    url,
    'https://example.com/a.apk',
    url.replaceAll(tag, 'v1.0.0') + '?file=.apk',
  )
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(response(invalid, release('v1.1.0')))
      .mockResolvedValueOnce(
        response(invalid, release(tag, url), release('v1.2.0')),
      ),
  )
  await expect(checkUpdates()).resolves.toBeNull()
  await expect(checkUpdates()).resolves.toEqual({ version: tag, url })
})

function Root() {
  const { screen } = useAndroidUpdate((fr) => fr)
  return screen ?? createElement('div', null, 'Accueil')
}
it('affiche la progression native puis les étapes Android sans ouvrir de lien', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(release(tag, url))))
  install.mockImplementationOnce(() => new Promise(() => {}))
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(addListener).toHaveBeenCalledWith('progress', expect.any(Function))
  const progress = addListener.mock.calls[0][1]
  act(() => progress({ phase: 'downloading', written: 256, size: 1024 }))
  expect(
    container
      .querySelector('[role=progressbar]')
      ?.getAttribute('aria-valuenow'),
  ).toBe('25')
  expect(container.textContent).toContain('25 %')
  act(() => progress({ phase: 'downloading', written: 1048576, size: -1 }))
  expect(container.textContent).toContain('1.0 Mo')
  act(() => progress({ phase: 'verifying', written: 0, size: 0 }))
  expect(container.textContent).toContain('Vérification de l’APK')
  act(() => progress({ phase: 'permission', written: 0, size: 0 }))
  expect(container.textContent).toContain('Autorise HYVOLT')
  act(() => progress({ phase: 'installing', written: 0, size: 0 }))
  expect(container.textContent).toContain('Confirme l’installation')
  expect(container.querySelector('button, a')).toBeNull()
  await act(async () => root.unmount())
  expect(remove).toHaveBeenCalledTimes(1)
})

it('verrouille Android dès l’ouverture, lance l’APK sans clic et reste bloqué après un refus et un redémarrage hors ligne', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(response(release(tag, url)))
    .mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch', fetch)
  install
    .mockRejectedValueOnce({ code: 'PERMISSION' })
    .mockRejectedValueOnce({ code: 'CANCELLED' })
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(install).toHaveBeenCalledExactlyOnceWith({ url, version: tag })
  expect(container.textContent).toContain('Mise à jour en cours')
  expect(container.querySelector('[role=alert]')?.textContent).toContain(
    'Autorise',
  )
  expect(container.querySelectorAll('button, a')).toHaveLength(1)
  act(() => {
    window.dispatchEvent(new Event('hyvolt-back'))
  })
  expect(container.textContent).not.toContain('Accueil')
  await act(async () => container.querySelector('button')!.click())
  expect(install).toHaveBeenCalledTimes(2)
  expect(container.textContent).toContain('Installation interrompue')
  await act(async () => root.render(createElement(Root, { key: 'reload' })))
  expect(install).toHaveBeenCalledTimes(3)
  expect(container.querySelector('button, a')).toBeNull()
  expect(container.textContent).not.toContain('Accueil')
  act(() => root.unmount())
})

it('ouvre les réglages des alarmes à l’activation uniquement si nécessaire', async () => {
  const api = LocalNotifications
  vi.mocked(api.checkExactNotificationSetting).mockResolvedValueOnce({
    exact_alarm: 'denied',
  })
  expect(await allowReminders()).toBe('exact')
  expect(api.requestPermissions).toHaveBeenCalledBefore(
    vi.mocked(api.changeExactNotificationSetting),
  )
  const data = read()
  await remind({ ...data.reminder, enabled: true }, data.profile.schedule, 0)
  expect(api.changeExactNotificationSetting).toHaveBeenCalledBefore(
    vi.mocked(api.schedule),
  )
  expect(
    vi.mocked(api.schedule).mock.calls[0][0].notifications[0]
      .isExactNotification,
  ).toBe(true)
  expect(await allowReminders()).toBe('exact')
  expect(api.changeExactNotificationSetting).toHaveBeenCalledTimes(1)
})

it('trouve les dates ajoutées et supprimées, même avant un départ lointain et avec 90 jours d’intervalle', () => {
  const s = read().profile.schedule
  s.mode = 'regular'
  s.anchor = '2028-01-01'
  s.interval = 90
  s.overrides = {
    '2027-01-02': { minutes: 5, place: 0 },
    '2028-01-01': { minutes: 0, place: 0 },
  }
  expect(upcoming(s, '2026-12-29', 3)).toEqual([
    '2027-01-02',
    '2028-03-31',
    '2028-06-29',
  ])
  s.mode = 'custom'
  s.days = s.days.map((day) => ({ ...day, minutes: 0 }))
  expect(upcoming(s, '2026-12-29', 3)).toEqual(['2027-01-02'])
})

it('ne charge que les miniatures locales et les supprime à la réinitialisation', () => {
  localStorage.setItem(photoKey, 'https://example.com/photo.jpg')
  expect(readPhoto()).toBe('')
  localStorage.setItem(photoKey, 'data:image/jpeg;base64,AAAA')
  expect(readPhoto()).toBe('data:image/jpeg;base64,AAAA')
  resetData()
  expect(localStorage.getItem(photoKey)).toBeNull()
})

it('recadre la photo sélectionnée, la retrouve dans le profil et permet de la retirer', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const src = 'data:image/jpeg;base64,AAAA'
  const drawImage = vi.fn()
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 1000
      naturalHeight = 600
      async decode() {}
    },
  )
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:test',
    revokeObjectURL: vi.fn(),
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(src)
  const container = document.createElement('div')
  const root = createRoot(container)
  const render = () =>
    root.render(
      createElement(Account, {
        p: read().profile,
        t: (fr) => fr,
        l: 0,
        history: [],
        calibrate: vi.fn(),
        photo: readPhoto(),
        setPhoto: vi.fn(),
      }),
    )
  await act(async () => render())
  const input = container.querySelector('input')!
  Object.defineProperty(input, 'files', {
    value: [new File(['photo'], 'photo.png', { type: 'image/png' })],
  })
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(drawImage).toHaveBeenCalledWith(
    expect.anything(),
    200,
    0,
    600,
    600,
    0,
    0,
    256,
    256,
  )
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test')
  await act(async () => render())
  expect(container.querySelector('.avatar img')?.getAttribute('src')).toBe(src)
  await act(async () =>
    container.querySelector<HTMLButtonElement>('.account .ghost')!.click(),
  )
  expect(readPhoto()).toBe('')
  act(() => root.unmount())
})
