import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { useEffect, useRef, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { checkUpdates, type Update, version } from './releases'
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

const requiredKey = 'hyvolt.updateRequired'

// Remember a confirmed update if the app is reopened offline before installation.
function pending(): Update | null {
  try {
    const saved = JSON.parse(localStorage.getItem(requiredKey) ?? 'null')
    if (
      saved?.installed === version &&
      typeof saved.update?.url === 'string' &&
      typeof saved.update.version === 'string'
    )
      return saved.update
  } catch {
    /* Storage is optional. */
  }
  return null
}

export function useAndroidUpdate(t: Context['t']) {
  const [checking, check] = useState(native)
  const [required, requireUpdate] = useState<Update | null>(null)
  const [error, fail] = useState('')
  const [progress, setProgress] = useState<Progress | null>(null)
  const listener = useRef<Promise<PluginListenerHandle> | null>(null)
  async function install(update: Update) {
    setProgress(null)
    requireUpdate(update)
    fail('')
    try {
      localStorage.setItem(
        requiredKey,
        JSON.stringify({ installed: version, update }),
      )
    } catch {
      /* The current session is still locked. */
    }
    try {
      listener.current ??= updater.addListener('progress', setProgress)
      await listener.current
      if (!listener.current) return
      await updater.install(update)
    } catch (e) {
      fail((e as { code?: string })?.code || 'ERROR')
    }
  }
  useEffect(() => {
    if (!native) return
    let active = true
    checkUpdates()
      .catch(pending)
      .then((update) => {
        if (!active) return
        check(false)
        if (update) void install(update)
        else {
          try {
            localStorage.removeItem(requiredKey)
          } catch {
            /* unavailable */
          }
        }
      })
    return () => {
      active = false
      void listener.current?.then((handle) => handle.remove()).catch(() => {})
      listener.current = null
    }
  }, [])
  const screen =
    checking || required ? (
      <main className="update-screen stack">
        <div className="brand">
          HY<span>V</span>OLT
        </div>
        <h1 role="status">
          {checking
            ? t('Vérification des mises à jour…', 'Checking for updates…')
            : t('Mise à jour en cours', 'Update in progress')}
        </h1>
        {required && (
          <small className="row">
            <Download size={18} />
            HYVOLT · {required.version}
          </small>
        )}
        {error && required ? (
          <>
            <p role="alert">
              {error === 'PERMISSION'
                ? t(
                    'Autorise HYVOLT à installer cette mise à jour dans les réglages Android.',
                    'Allow HYVOLT to install this update in Android settings.',
                  )
                : error === 'INVALID'
                  ? t(
                      'Cet APK est incompatible avec la version installée. Vérifie sa version et sa signature.',
                      'This APK is incompatible with the installed app. Check the version and signature.',
                    )
                  : error === 'CANCELLED'
                    ? t(
                        'Installation interrompue. Confirme la mise à jour dans Android pour continuer.',
                        'Installation interrupted. Confirm the update in Android to continue.',
                      )
                    : t(
                        'Mise à jour impossible. Vérifie ta connexion et l’espace disponible.',
                        'Update failed. Check your connection and available storage.',
                      )}
            </p>
            <button className="primary" onClick={() => install(required)}>
              <RefreshCw size={18} />
              {t('Réessayer', 'Retry')}
            </button>
          </>
        ) : required ? (
          <UpdateProgress t={t} progress={progress} />
        ) : (
          <div className="update-progress" />
        )}
      </main>
    ) : null
  return { screen, install }
}
