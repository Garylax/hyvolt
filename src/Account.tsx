import { useRef, useState } from 'react'
import { Camera, UserRound, Gauge } from 'lucide-react'
import { Statistics } from './Statistics'
import { photoKey, type Entry } from './storage'
import { goals } from './programs'
import { clock, maximumLabels, type Context } from './ui'

export function Avatar({ photo }: { photo: string }) {
  return (
    <span className="avatar">
      {photo ? <img src={photo} alt="" /> : <UserRound />}
    </span>
  )
}

async function thumbnail(file: File) {
  if (!file.type.startsWith('image/')) throw Error()
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.min(256, side)
    const context = canvas.getContext('2d')
    if (!context || !side) throw Error()
    context.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      canvas.width,
      canvas.height,
    )
    return canvas.toDataURL('image/jpeg', 0.84)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function Account({
  p,
  t,
  l,
  history,
  calibrate,
  photo,
  setPhoto,
}: Pick<Context, 'p' | 't' | 'l'> & {
  history: Entry[]
  calibrate: () => void
  photo: string
  setPhoto: (photo: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [failed, fail] = useState(false)
  const [busy, wait] = useState(false)
  async function save(file?: File) {
    wait(true)
    fail(false)
    try {
      const value = file ? await thumbnail(file) : ''
      if (!input.current) return
      if (value) localStorage.setItem(photoKey, value)
      else localStorage.removeItem(photoKey)
      setPhoto(value)
    } catch {
      fail(true)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <h1>{t('Mon profil', 'My profile')}</h1>
      <section className="stack account">
        <div className="row">
          <Avatar photo={photo} />
          <div>
            <small>{t('Objectif', 'Goal')}</small>
            <h2>{goals[p.goal].name[l]}</h2>
          </div>
        </div>
        <input
          hidden
          ref={input}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void save(file)
          }}
        />
        <button disabled={busy} onClick={() => input.current?.click()}>
          <Camera size={20} />
          {photo
            ? t('Changer la photo', 'Change photo')
            : t('Ajouter une photo', 'Add photo')}
        </button>
        {photo && (
          <button className="ghost" disabled={busy} onClick={() => save()}>
            {t('Retirer la photo', 'Remove photo')}
          </button>
        )}
        {failed && (
          <p role="alert">
            {t(
              'Impossible d’enregistrer la photo. Vérifie le fichier et l’espace disponible.',
              'Could not save photo. Check the file and available storage.',
            )}
          </p>
        )}
      </section>
      <h2>
        <Gauge />
        {t('Mes maximums', 'My maximums')}
      </h2>
      <section className="stack">
        <dl>
          {maximumLabels(t).map((name, i) => {
            const n = p.maxima[i]
            if (
              i === 1 &&
              n === null &&
              !p.places.some((place) => place.items.includes(2))
            )
              return null
            return (
              <div key={name} className="maximum">
                <dt>{name}</dt>
                <dd>
                  {n === null
                    ? '—'
                    : i === 3
                      ? clock(n)
                      : n + ' ' + t('rép.', 'reps')}
                </dd>
              </div>
            )
          })}
        </dl>
        <button className="primary" onClick={calibrate}>
          {t('Recalibrer mon niveau', 'Recalibrate')}
        </button>
      </section>
      <Statistics history={history} t={t} l={l} />
    </>
  )
}
