import { Dumbbell } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Exercise } from './catalog'
import { native } from './native'

// Animations 4:3 dans public/videos/<slug>.mp4, clé = nom anglais du catalogue.
const slugs: Record<string, string> = {
  'Push-ups': 'push-ups',
  'Knee push-ups': 'knee-push-ups',
  'Pull-ups': 'pull-ups',
  Squats: 'squats',
  'Reverse lunges': 'reverse-lunges',
  Plank: 'plank',
  'Jumping jacks': 'jumping-jacks',
  'Mountain climbers': 'mountain-climbers',
  Crunch: 'crunch',
  'Glute bridge': 'glute-bridge',
  'High knees': 'high-knees',
  'Close-grip push-ups': 'close-grip-push-ups',
  'Dead bug': 'dead-bug',
  'Calf raises': 'calf-raises',
}

export function videoFor(ex?: Exercise) {
  if (!ex || ex.id) return
  const slug = slugs[ex.name[1]]
  return slug ? `${import.meta.env.BASE_URL}videos/${slug}.mp4` : undefined
}

export function ExerciseVideo({
  ex,
  className = '',
}: {
  ex?: Exercise
  className?: string
}) {
  const src = videoFor(ex)
  if (!src) return null
  return <Clip key={src} src={src} className={`exercise-video ${className}`} />
}

function Clip({ src, className }: { src: string; className: string }) {
  const [url, setUrl] = useState(native ? undefined : src)
  const [failed, setFailed] = useState(false)
  const [controls, setControls] = useState(false)

  useEffect(() => {
    if (!native || failed) return
    // Les petits MP4 locaux tiennent en mémoire. Une lecture complète évite les
    // réponses Range du serveur Capacitor lors des sauts et des boucles.
    const controller = new AbortController()
    const { signal } = controller
    let blobUrl: string | undefined
    async function load() {
      const response = await fetch(src, { signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const bytes = await response.arrayBuffer()
      if (signal.aborted) return
      blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }))
      setUrl(blobUrl)
    }
    load().catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => {
      controller.abort()
      if (blobUrl) URL.revokeObjectURL(blobUrl)
    }
  }, [src, failed])

  if (!url || failed)
    return (
      <div className={`${className} fallback`} aria-hidden="true">
        <Dumbbell size={64} />
      </div>
    )

  return (
    <video
      className={className}
      src={url}
      preload="auto"
      autoPlay
      loop
      muted
      playsInline
      controls={controls}
      aria-hidden={!controls}
      onCanPlay={({ currentTarget: video }) => {
        if (controls || !video.paused) return
        video.muted = true
        video.play().catch((error) => {
          if (error.name === 'NotAllowedError') setControls(true)
          else if (error.name !== 'AbortError') setFailed(true)
        })
      }}
      onError={() => setFailed(true)}
    />
  )
}
