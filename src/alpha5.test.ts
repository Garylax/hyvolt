// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { LocalNotifications } from '@capacitor/local-notifications'
import { read, photoKey, readPhoto, resetData } from './storage'
import { upcoming } from './schedule'
import { allowReminders, remind } from './native'
import { checkUpdates, version } from './releases'
import { useAndroidUpdate } from './Update'
import { Account } from './Account'

const { prepare, requestPermission, install, addListener, remove } = vi.hoisted(
  () => {
    const remove = vi.fn()
    return {
      prepare: vi.fn(),
      requestPermission: vi.fn(),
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
  },
)
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  registerPlugin: (name: string) =>
    name === 'ApkUpdater'
      ? { prepare, requestPermission, install, addListener }
      : {},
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
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  vi.restoreAllMocks()
  localStorage.clear()
})

const tag = 'v0.9.0-alpha.7'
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
  const { screen, notice } = useAndroidUpdate((fr) => fr)
  return screen ?? createElement('div', null, 'Accueil', notice)
}
it('affiche la progression native et libère l’accueil en cas de perte du réseau', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(release(tag, url))))
  prepare.mockImplementationOnce(() => new Promise(() => {}))
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(container.textContent).toContain('Mise à jour en cours')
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
  expect(container.querySelector('button, a')).toBeNull()
  act(() => window.dispatchEvent(new Event('offline')))
  expect(container.textContent).toBe('Accueil')
  await act(async () => root.unmount())
  expect(remove).toHaveBeenCalledTimes(1)
})

it('explique l’autorisation avant les réglages puis reprend automatiquement sans nouveau téléchargement', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(release(tag, url))))
  prepare.mockResolvedValueOnce({ needsPermission: true })
  let grant!: () => void
  requestPermission.mockImplementationOnce(
    () =>
      new Promise<void>((resolve) => {
        grant = resolve
      }),
  )
  install.mockResolvedValueOnce(undefined)
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(container.textContent).toContain('Autorise HYVOLT')
  expect(container.textContent).toContain('Play Store')
  expect(container.textContent).toContain('une seule fois')
  expect(container.textContent).toContain('Autoriser depuis cette source')
  const button = container.querySelector('button')!
  expect(button.textContent).toContain('Ouvrir les réglages')
  expect(requestPermission).not.toHaveBeenCalled()
  await act(async () => button.click())
  expect(button.disabled).toBe(true)
  await act(async () => vi.advanceTimersByTimeAsync(10000).then(() => {}))
  expect(requestPermission).toHaveBeenCalledTimes(1)
  expect(install).not.toHaveBeenCalled()
  await act(async () => grant())
  expect(container.textContent).toContain('Confirme l’installation')
  expect(container.textContent).toContain('hors Play Store')
  expect(container.textContent).toContain('Mettre à jour')
  expect(container.querySelector('button, a')).toBeNull()
  expect(install).not.toHaveBeenCalled()
  await act(async () => vi.advanceTimersByTimeAsync(4000).then(() => {}))
  expect(prepare).toHaveBeenCalledExactlyOnceWith({ url, version: tag })
  expect(install).toHaveBeenCalledExactlyOnceWith({ version: tag })
  expect(container.textContent).toBe('Accueil')
  act(() => root.unmount())
})

it('saute les réglages si déjà autorisé et attend le retour au premier plan avant de lancer Android', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(release(tag, url))))
  prepare.mockResolvedValueOnce({ needsPermission: false })
  install.mockRejectedValueOnce({ code: 'BLOCKED' })
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(container.textContent).toContain('Confirme l’installation')
  expect(requestPermission).not.toHaveBeenCalled()
  await act(async () => vi.advanceTimersByTimeAsync(5000).then(() => {}))
  expect(install).not.toHaveBeenCalled()
  hidden.mockReturnValue(false)
  document.dispatchEvent(new Event('visibilitychange'))
  await act(async () => vi.advanceTimersByTimeAsync(4000).then(() => {}))
  expect(install).toHaveBeenCalledTimes(1)
  expect(container.textContent).toContain('Android a bloqué')
  act(() => root.unmount())
})

it('ignore un ancien verrou au redémarrage hors ligne, sans requête', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  localStorage.setItem(
    'hyvolt.updateRequired',
    JSON.stringify({
      installed: version,
      update: { version: tag, url },
    }),
  )
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(container.textContent).toBe('Accueil')
  await expect(checkUpdates()).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
  expect(install).not.toHaveBeenCalled()
  act(() => root.unmount())
})

it('laisse l’accueil accessible pendant la vérification et après son expiration', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (_url, { signal }) =>
        new Promise((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason))
        }),
    ),
  )
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(container.textContent).toBe('Accueil')
  await act(async () => vi.advanceTimersByTimeAsync(10000).then(() => {}))
  expect(vi.mocked(fetch).mock.calls[0][1]?.signal?.aborted).toBe(true)
  expect(container.textContent).toBe('Accueil')
  expect(install).not.toHaveBeenCalled()
  act(() => root.unmount())
})

it('permet de réessayer après un refus sans bloquer ni mémoriser la mise à jour', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(response(release(tag, url)))
      .mockRejectedValue(new Error('offline')),
  )
  vi.useFakeTimers()
  prepare
    .mockResolvedValueOnce({ needsPermission: true })
    .mockResolvedValueOnce({ needsPermission: false })
  requestPermission.mockRejectedValueOnce({ code: 'PERMISSION' })
  install.mockRejectedValueOnce({ code: 'CANCELLED' })
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(createElement(Root)))
  expect(prepare).toHaveBeenCalledExactlyOnceWith({ url, version: tag })
  await act(async () => container.querySelector('button')!.click())
  expect(install).not.toHaveBeenCalled()
  expect(container.textContent).toContain('Accueil')
  expect(container.querySelector('[role=alert]')?.textContent).toContain(
    'Autorise',
  )
  await act(async () => container.querySelector('button')!.click())
  await act(async () => vi.advanceTimersByTimeAsync(4000).then(() => {}))
  expect(container.textContent).toContain('Installation interrompue')
  expect(localStorage.getItem('hyvolt.updateRequired')).toBeNull()
  await act(async () => root.render(createElement(Root, { key: 'reload' })))
  expect(prepare).toHaveBeenCalledTimes(2)
  expect(install).toHaveBeenCalledTimes(1)
  expect(container.textContent).toBe('Accueil')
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
