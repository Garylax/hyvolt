import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { useEffect, useRef, useState } from 'react'
import { Download, RefreshCw, Settings, ShieldCheck } from 'lucide-react'
import { checkUpdates, type Update } from './releases'
import { useBack } from './navigation'
import { native } from './native'
import type { Context } from './ui'

type Progress = {
  phase: 'downloading' | 'verifying'
  written: number
  size: number
}
const updater = registerPlugin<{
  prepare(options: Update): Promise<{ needsPermission: boolean }>
  requestPermission(): Promise<void>
  install(options: Pick<Update, 'version'>): Promise<void>
  addListener(
    event: 'progress',
    listener: (progress: Progress) => void,
  ): Promise<PluginListenerHandle>
}>('ApkUpdater')

function UpdateProgress({
  progress,
  t,
}: {
  progress: Progress | null
  t: Context['t']
}) {
  const percent =
    progress?.phase === 'downloading' && progress.size > 0
      ? Math.floor((100 * progress.written) / progress.size)
      : undefined
  const label =
    progress?.phase === 'verifying'
      ? t('Vérification de l’APK…', 'Verifying APK…')
      : t('Téléchargement…', 'Downloading…')
  return (
    <>
      <small>
        {label}
        {percent !== undefined
          ? ' ' + percent + ' %'
          : progress?.phase === 'downloading' && progress.written > 0
            ? ' ' + (progress.written / 1048576).toFixed(1) + t(' Mo', ' MB')
            : ''}
      </small>
      <div
        className="update-progress"
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
      >
        {percent !== undefined && <span style={{ width: percent + '%' }} />}
      </div>
    </>
  )
}

type Step = 'preparing' | 'permission' | 'settings' | 'confirm'

function failureMessage(t: Context['t'], code?: string) {
  switch (code) {
    case 'PERMISSION':
      return t(
        'Autorise HYVOLT à installer cette mise à jour dans les réglages Android.',
        'Allow HYVOLT to install this update in Android settings.',
      )
    case 'INVALID':
      return t(
        'Cet APK est incompatible avec la version installée. Vérifie sa version et sa signature.',
        'This APK is incompatible with the installed app. Check the version and signature.',
      )
    case 'BLOCKED':
      return t(
        'Android a bloqué l’installation de cette mise à jour.',
        'Android blocked this update.',
      )
    case 'CANCELLED':
      return t('Installation interrompue.', 'Installation interrupted.')
    default:
      return t(
        'Mise à jour impossible. Vérifie ta connexion et l’espace disponible.',
        'Update failed. Check your connection and available storage.',
      )
  }
}

export function useAndroidUpdate(t: Context['t']) {
  const [installing, setInstalling] = useState<Update | null>(null)
  const [step, setStep] = useState<Step>('preparing')
  const [failure, setFailure] = useState<{
    update: Update
    code?: string
  } | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const listener = useRef<Promise<PluginListenerHandle> | null>(null)
  const activeAttempt = useRef<symbol | null>(null)

  function finish() {
    activeAttempt.current = null
    setInstalling(null)
  }
  function fail(update: Update, error: unknown) {
    setFailure({ update, code: (error as { code?: string })?.code })
    finish()
  }
  async function install(update: Update) {
    if (activeAttempt.current || !navigator.onLine) return
    const attempt = Symbol()
    activeAttempt.current = attempt
    setProgress(null)
    setStep('preparing')
    setInstalling(update)
    setFailure(null)
    try {
      listener.current ??= updater.addListener('progress', setProgress)
      await listener.current
      if (activeAttempt.current !== attempt) return
      if (!listener.current || !navigator.onLine) return finish()
      const { needsPermission } = await updater.prepare(update)
      if (activeAttempt.current !== attempt) return
      setStep(needsPermission ? 'permission' : 'confirm')
    } catch (e) {
      if (activeAttempt.current === attempt) fail(update, e)
    }
  }

  async function openSettings() {
    if (!installing || step !== 'permission') return
    setStep('settings')
    try {
      await updater.requestPermission()
      setStep('confirm')
    } catch (e) {
      fail(installing, e)
    }
  }
  useBack(finish, 1, !!installing && step === 'permission')

  useEffect(() => {
    if (!installing || step !== 'confirm') return
    // Give the user time to read the explanation without requiring another tap.
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      timer = window.setTimeout(() => {
        document.removeEventListener('visibilitychange', schedule)
        updater
          .install({ version: installing.version })
          .then(finish, (e) => fail(installing, e))
      }, 4000)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [installing, step])

  useEffect(() => {
    if (!installing || step !== 'preparing') return
    window.addEventListener('offline', finish)
    return () => window.removeEventListener('offline', finish)
  }, [installing, step])

  useEffect(() => {
    if (!native) return
    let active = true
    if (navigator.onLine) {
      void checkUpdates()
        .then((update) => {
          if (active && update) void install(update)
        })
        .catch(() => {
          // A failed background check must leave the app usable.
        })
    }
    return () => {
      active = false
      void listener.current?.then((handle) => handle.remove()).catch(() => {})
      listener.current = null
    }
  }, [])
  const screen = installing && (
    <main className="update-screen stack">
      <div className="brand">
        HY<span>V</span>OLT
      </div>
      <small className="row">
        {step === 'preparing' ? (
          <Download size={18} />
        ) : (
          <ShieldCheck size={18} />
        )}
        HYVOLT · {installing.version}
      </small>
      <h1 role="status">
        {step === 'preparing'
          ? t('Mise à jour en cours', 'Update in progress')
          : step === 'confirm'
            ? t('Confirme l’installation', 'Confirm installation')
            : t(
                'Autorise HYVOLT à se mettre à jour',
                'Allow HYVOLT to update itself',
              )}
      </h1>
      {step === 'preparing' ? (
        <UpdateProgress t={t} progress={progress} />
      ) : step === 'confirm' ? (
        <>
          <p>
            {t(
              'Cette confirmation est normale hors Play Store.',
              'This confirmation is normal outside the Play Store.',
            )}
          </p>
          <p className="update-instruction">
            {t(
              'Vérifie le nom HYVOLT, puis appuie sur « Mettre à jour ».',
              'Check that the app is HYVOLT, then tap “Update”.',
            )}
          </p>
          <div className="update-progress" aria-hidden="true" />
        </>
      ) : (
        <>
          <p>
            {t(
              'HYVOLT se met à jour hors Play Store. C’est normal qu’Android te demande ton accord. Tu n’as à le donner qu’une seule fois.',
              'HYVOLT updates outside the Play Store. It’s normal for Android to ask for permission. You only need to grant it once.',
            )}
          </p>
          <p className="update-instruction">
            {t(
              'Active « Autoriser depuis cette source » pour HYVOLT, puis reviens ici. La mise à jour reprendra toute seule.',
              'Turn on “Allow from this source” for HYVOLT, then come back. The update will resume automatically.',
            )}
          </p>
          <button
            className="primary"
            disabled={step === 'settings'}
            onClick={openSettings}
          >
            <Settings size={20} />
            {t('Ouvrir les réglages', 'Open settings')}
          </button>
        </>
      )}
    </main>
  )
  const notice = failure && (
    <aside>
      <p role="alert">{failureMessage(t, failure.code)}</p>
      <button onClick={() => install(failure.update)}>
        <RefreshCw size={18} />
        {t('Réessayer', 'Retry')}
      </button>
      <button onClick={() => setFailure(null)}>{t('Fermer', 'Dismiss')}</button>
    </aside>
  )
  return { screen, notice, install }
}
