import type { Exercise } from './catalog'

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
  const slug = ex && slugs[ex.name[1]]
  return slug ? `videos/${slug}.mp4` : undefined
}

export function ExerciseVideo({ ex, className }: { ex?: Exercise; className?: string }) {
  const src = videoFor(ex)
  if (!src) return null
  return (
    <video
      key={src}
      className={'exercise-video ' + (className ?? '')}
      src={src}
      autoPlay
      loop
      muted
      playsInline
      aria-hidden="true"
    />
  )
}
