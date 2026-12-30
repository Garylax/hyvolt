import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { useEffect, useRef, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { checkUpdates, type Update } from './releases'
import { native } from './native'
import type { Context } from './ui'

type Progress = {
  phase: 'downloading' | 'verifying' | 'permission' | 'installing'
  written: number
  size: number
}
const updater = registerPlugin<{
  install(options: Update): Promise<void>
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
    progress?.phase === 'permission'
      ? t(
          'Autorise HYVOLT à installer des applis dans les réglages Android.',
          'Allow HYVOLT to install apps in Android settings.',
        )
      : progress?.phase === 'installing'
        ? t(
            'Confirme l’installation dans Android.',
            'Confirm installation in Android.',
          )
        : progress?.phase === 'verifying'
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

export function useAndroidUpdate(t: Context['t']) {
  const [installing, setInstalling] = useState<Update | null>(null)
  const [failure, setFailure] = useState<{
    update: Update
    code?: string
  } | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const listener = useRef<Promise<PluginListenerHandle> | null>(null)
  const busy = useRef(false)
  async function install(update: Update) {
    if (busy.current || !navigator.onLine) return
    busy.current = true
    setProgress(null)
    setInstalling(update)
    setFailure(null)
    try {
      listener.current ??= updater.addListener('progress', setProgress)
      await listener.current
      if (!listener.current || !navigator.onLine) return
      await updater.install(update)
    } catch (e) {
      setFailure({ update, code: (e as { code?: string })?.code })
    } finally {
      busy.current = false
      setInstalling(null)
    }
  }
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
    const offline = () => setInstalling(null)
    window.addEventListener('offline', offline)
    return () => {
      active = false
      window.removeEventListener('offline', offline)
      void listener.current?.then((handle) => handle.remove()).catch(() => {})
      listener.current = null
    }
  }, [])
  const screen = installing && (
    <main className="update-screen stack">
      <div className="brand">
        HY<span>V</span>OLT
      </div>
      <h1 role="status">{t('Mise à jour en cours', 'Update in progress')}</h1>
      <small className="row">
        <Download size={18} />
        HYVOLT · {installing.version}
      </small>
      <UpdateProgress t={t} progress={progress} />
    </main>
  )
  const notice = failure && (
    <aside>
      <p role="alert">
        {failure.code === 'DIGEST'
          ? t(
              'Installation refusée. L’empreinte SHA-256 de l’APK ne correspond pas à celle publiée sur GitHub.',
              'Installation refused. The APK’s SHA-256 digest does not match the one published on GitHub.',
            )
          : failure.code === 'PERMISSION'
          ? t(
              'Autorise HYVOLT à installer cette mise à jour dans les réglages Android.',
              'Allow HYVOLT to install this update in Android settings.',
            )
          : failure.code === 'INVALID'
            ? t(
                'Cet APK est incompatible avec la version installée. Vérifie sa version et sa signature.',
                'This APK is incompatible with the installed app. Check the version and signature.',
              )
            : failure.code === 'CANCELLED'
              ? t('Installation interrompue.', 'Installation interrupted.')
              : t(
                  'Mise à jour impossible. Vérifie ta connexion et l’espace disponible.',
                  'Update failed. Check your connection and available storage.',
                )}
      </p>
      <button onClick={() => install(failure.update)}>
        <RefreshCw size={18} />
        {t('Réessayer', 'Retry')}
      </button>
      <button onClick={() => setFailure(null)}>{t('Fermer', 'Dismiss')}</button>
    </aside>
  )
  return { screen, notice, install }
}
