import { Capacitor, registerPlugin } from '@capacitor/core'
import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { native } from './native'
import { photoKey } from './storage'
import { Modal, type Context } from './ui'

const camera = registerPlugin<{
  capture(): Promise<{ uri: string }>
  discard(): Promise<void>
}>('ProfileCamera')

async function capture() {
  const { uri } = await camera.capture()
  try {
    const response = await fetch(Capacitor.convertFileSrc(uri), {
      cache: 'no-store',
    })
    if (!response.ok) throw Error()
    return await response.blob()
  } finally {
    await camera.discard()
  }
}

type Frame = { x: number; y: number; zoom: number }

// Keep the centre in source pixels so the preview and JPEG share the same crop.
function frame(image: HTMLImageElement, { x, y, zoom }: Frame) {
  const { naturalWidth: w, naturalHeight: h } = image
  const side = Math.min(w, h) / zoom
  const bound = (n: number, length: number) =>
    Math.max(side / 2, Math.min(length - side / 2, n))
  return { x: bound(x, w), y: bound(y, h), zoom, side }
}

function thumbnail(image: HTMLImageElement, crop: Frame) {
  const { x, y, side } = frame(image, crop)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.min(256, Math.max(1, Math.round(side)))
  const context = canvas.getContext('2d')
  if (!context) throw Error()
  context.drawImage(
    image,
    x - side / 2,
    y - side / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  const url = canvas.toDataURL('image/jpeg', 0.84)
  if (!url.startsWith('data:image/jpeg;base64,')) throw Error()
  return url
}

function Crop({
  image,
  t,
  save,
  close,
}: Pick<Context, 't'> & {
  image: HTMLImageElement
  save: (make: () => string) => void
  close: () => void
}) {
  const [{ x, y, zoom, side }, set] = useState(() =>
    frame(image, {
      x: image.naturalWidth / 2,
      y: image.naturalHeight / 2,
      zoom: 1,
    }),
  )
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const move = (dx: number, dy: number) =>
    set((old) =>
      frame(image, {
        ...old,
        x: old.x - dx * old.side,
        y: old.y - dy * old.side,
      }),
    )
  return (
    <>
      <p id="crop-help">
        {t(
          'Fais glisser la photo ou utilise les flèches pour la centrer.',
          'Drag the photo or use the arrow keys to centre it.',
        )}
      </p>
      <div
        className="crop"
        tabIndex={0}
        role="group"
        aria-label={t('Cadrage', 'Position')}
        aria-describedby="crop-help"
        onKeyDown={(e) => {
          const directions: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
          }
          const direction = directions[e.key]
          if (!Array.isArray(direction)) return
          e.preventDefault()
          move(direction[0] / 20, direction[1] / 20)
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (!start || start.id !== e.pointerId) return
          const size = e.currentTarget.getBoundingClientRect().width
          move((e.clientX - start.x) / size, (e.clientY - start.y) / size)
          start.x = e.clientX
          start.y = e.clientY
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <img
          alt=""
          src={image.src}
          draggable={false}
          style={{
            width: (image.naturalWidth * 100) / side + '%',
            left: 50 - (x * 100) / side + '%',
            top: 50 - (y * 100) / side + '%',
          }}
        />
      </div>
      <label className="zoom">
        Zoom
        <input
          type="range"
          min={1}
          max={4}
          step={0.01}
          value={zoom}
          onChange={(e) => set(frame(image, { x, y, zoom: +e.target.value }))}
        />
        <span>{zoom.toFixed(1)}×</span>
      </label>
      <div className="row">
        <button className="ghost" onClick={close}>
          {t('Annuler', 'Cancel')}
        </button>
        <button
          className="primary"
          onClick={() => save(() => thumbnail(image, { x, y, zoom }))}
        >
          {t('Valider', 'Save')}
        </button>
      </div>
    </>
  )
}

export function ProfilePhoto({
  photo,
  setPhoto,
  t,
}: Pick<Context, 't'> & {
  photo: string
  setPhoto: (value: string) => void
}) {
  const gallery = useRef<HTMLInputElement>(null)
  const webCamera = useRef<HTMLInputElement>(null)
  const [choose, show] = useState(false)
  const [busy, wait] = useState(false)
  const [fallback, suggestGallery] = useState(false)
  const [file, select] = useState<Blob>()
  const [image, preview] = useState<HTMLImageElement>()
  const [failed, fail] = useState(false)
  function close() {
    show(false)
    select(undefined)
    preview(undefined)
    suggestGallery(false)
    fail(false)
  }
  useEffect(() => {
    if (!file) return
    let active = true
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.src = url
    img
      .decode()
      .then(() => {
        if (!active) return
        if (!img.naturalWidth || !img.naturalHeight) throw Error()
        preview(img)
      })
      .catch(() => {
        if (!active) return
        select(undefined)
        fail(true)
      })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
  }, [file])
  function pick(blob?: Blob) {
    if (!blob) return
    fail(false)
    if (blob.type && !blob.type.startsWith('image/')) return fail(true)
    select(blob)
    show(true)
  }
  function picked(e: React.ChangeEvent<HTMLInputElement>) {
    pick(e.target.files?.[0])
    e.target.value = ''
  }
  async function take() {
    if (!native) return webCamera.current?.click()
    wait(true)
    try {
      const picture = await capture()
      if (gallery.current) pick(picture)
    } catch (error) {
      if ((error as { code?: string })?.code !== 'CANCELLED')
        suggestGallery(true)
    } finally {
      wait(false)
    }
  }
  function save(make?: () => string) {
    try {
      const value = make?.() ?? ''
      if (value) localStorage.setItem(photoKey, value)
      else localStorage.removeItem(photoKey)
      setPhoto(value)
      close()
    } catch {
      fail(true)
    }
  }
  const title = photo
    ? t('Changer la photo', 'Change photo')
    : t('Ajouter une photo', 'Add photo')
  const error = failed && (
    <p role="alert">
      {t(
        'Photo indisponible. Vérifie le fichier et l’espace libre.',
        'Photo unavailable. Check the file and free space.',
      )}
    </p>
  )
  return (
    <>
      <input
        hidden
        ref={gallery}
        type="file"
        accept="image/*"
        onChange={picked}
      />
      {!native && (
        <input
          hidden
          ref={webCamera}
          type="file"
          accept="image/*"
          capture="user"
          onChange={picked}
        />
      )}
      <div className="photo-actions">
        <button
          onClick={() => {
            fail(false)
            show(true)
          }}
        >
          <Camera size={17} />
          {title}
        </button>
        {photo && (
          <button className="ghost" onClick={() => save()}>
            <Trash2 size={16} />
            {t('Retirer la photo', 'Remove photo')}
          </button>
        )}
      </div>
      {!choose && error}
      {choose && (
        <Modal
          title={file ? t('Recadrer la photo', 'Crop photo') : title}
          close={close}
        >
          {error}
          {image ? (
            <Crop image={image} t={t} save={save} close={close} />
          ) : file ? (
            <p role="status">{t('Chargement…', 'Loading…')}</p>
          ) : (
            <>
              {fallback ? (
                <p role="status">
                  {t(
                    'Accès à l’appareil photo refusé ou indisponible. Choisis une photo dans la galerie.',
                    'Camera access denied or unavailable. Choose a photo from the gallery.',
                  )}
                </p>
              ) : (
                <button disabled={busy} onClick={take}>
                  <Camera size={20} />
                  {t('Prendre une photo', 'Take a photo')}
                </button>
              )}
              <button disabled={busy} onClick={() => gallery.current?.click()}>
                <ImagePlus size={20} />
                {t('Choisir dans la galerie', 'Choose from gallery')}
              </button>
              <button className="ghost" onClick={close}>
                {t('Annuler', 'Cancel')}
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
