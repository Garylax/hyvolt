import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import type { Exercise } from './catalog'

// Animations 16:9 (854×480) dans public/animations/<slug>.webp, clé = nom anglais du catalogue.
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

export function animationFor(ex?: Exercise) {
  if (!ex || ex.id) return
  const slug = slugs[ex.name[1]]
  return slug ? `${import.meta.env.BASE_URL}animations/${slug}.webp` : undefined
}

export function ExerciseAnimation({
  ex,
  className = '',
  thumbnail = false,
}: {
  ex?: Exercise
  className?: string
  thumbnail?: boolean
}) {
  const src = animationFor(ex)
  return (
    <Clip
      key={src}
      src={src}
      thumbnail={thumbnail}
      className={`exercise-animation ${className}`}
    />
  )
}

function Clip({
  src,
  className,
  thumbnail,
}: {
  src?: string
  className: string
  thumbnail: boolean
}) {
  const [failed, setFailed] = useState(false)
  if (!src || failed)
    return (
      <span className={`${className} fallback`} aria-hidden="true">
        <Dumbbell size={thumbnail ? 24 : 64} />
      </span>
    )

  return (
    <img
      className={className}
      src={src}
      alt=""
      loading={thumbnail ? 'lazy' : 'eager'}
      onError={() => setFailed(true)}
    />
  )
}
