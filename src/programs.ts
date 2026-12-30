import { catalog, type Exercise, type Pair } from './catalog'
import {
  scheduledIndex,
  planned,
  sessions,
  slotId,
  type Slot,
} from './schedule'
import type { Profile } from './engine'

// Each position lists preferred variants, from equipped to bodyweight.
type Session = {
  name: Pair
  cue: Pair
  moves: string[][]
  rest: number
  between: number
  load: number
}
export type Track = {
  id: string
  goal: 0 | 1 | 2 | 3
  name: Pair
  theme: Pair
  description: Pair
  minutes: number
  sessions: Session[]
}

const push = ['Pompes', 'Pompes inclinées', 'Pompes sur genoux']
const row = [
  'Tirage horizontal',
  'Rowing haltères',
  'Rowing élastique',
  'Tirage au sol',
]
const squat = ['Goblet squat', 'Squats']
const hinge = ['Soulevé de terre roumain', 'Pont fessier']
const step = ['Montées sur banc', 'Fentes arrière']
const surge = ['Mountain climbers', 'Montées de genoux']
const knees = ['Montées de genoux']
const side = ['Pas latéraux']
const jacks = ['Jumping jacks']
const balance = ['Équilibre sur une jambe']
const pull = ['Tractions lestées', 'Tractions', ...row]
const press = ['Dips lestés', 'Développé au sol', ...push]

// Goal indices are stored in the profile and also used for exercise targets.
export const goals = [
  {
    name: ['Polyvalence', 'All-round fitness'],
    description: [
      'Combiner muscle et endurance',
      'Balance strength and stamina',
    ],
    defaultId: 'midgard',
  },
  {
    name: ['Muscle', 'Build muscle'],
    description: ['Développer ta force', 'Build your strength'],
    defaultId: 'valhalla',
  },
  {
    name: ['Endurance', 'Endurance'],
    description: ['Tenir plus longtemps', 'Keep going for longer'],
    defaultId: 'asgard',
  },
  {
    name: ['Remise en forme', 'Get back in shape'],
    description: ['Reprendre en douceur', 'Ease back into training'],
    defaultId: 'valkyrie',
  },
]

const programs: Track[] = [
  {
    id: 'valkyrie',
    goal: 3,
    name: ['Récupération active', 'Active recovery'],
    minutes: 10,
    theme: [
      'Mobilité douce et renforcement léger',
      'Gentle mobility and light strength work',
    ],
    description: [
      'Mobilise tes articulations en douceur entre deux séances.',
      'Move your joints gently between workouts.',
    ],
    sessions: [
      {
        name: ['Mobilité debout', 'Standing mobility'],
        cue: [
          'Relâche les épaules et garde les genoux souples.',
          'Relax your shoulders and keep your knees soft.',
        ],
        moves: [
          side,
          ['Cercles de bras'],
          ['Rotations du buste'],
          ['Mollets debout'],
        ],
        rest: 18,
        between: 28,
        load: 0.7,
      },
      {
        name: ['Gainage au sol', 'Floor core work'],
        cue: [
          'Au sol, expire à chaque extension et reviens doucement au centre.',
          'Exhale on each extension and return gently to centre on the floor.',
        ],
        moves: [
          ['Dos rond, dos creux'],
          ['Bird dog'],
          ['Pont fessier'],
          ['Dead bug'],
        ],
        rest: 24,
        between: 36,
        load: 0.8,
      },
      {
        name: ['Jambes et dos', 'Legs and back'],
        cue: [
          'Fléchis peu les genoux et soulève le bassin en douceur.',
          'Keep the squats shallow and lift your hips gently.',
        ],
        moves: [side, ['Squats'], ['Ange inversé'], ['Pont fessier']],
        rest: 20,
        between: 32,
        load: 0.85,
      },
    ],
  },
  {
    id: 'asgard',
    goal: 2,
    name: ['Endurance fondamentale', 'Aerobic base'],
    minutes: 35,
    theme: ['Cardio continu en zone 2', 'Steady Zone 2 cardio'],
    description: [
      'Maintiens une allure qui te permet de parler.',
      'Keep a pace that lets you talk comfortably.',
    ],
    sessions: [
      {
        name: ['Cardio sans saut', 'Low-impact cardio'],
        cue: [
          'Lève un genou à la fois sans sauter et garde un souffle régulier.',
          'Lift one knee at a time without jumping and breathe steadily.',
        ],
        moves: [side, knees, ['Mollets debout']],
        rest: 0,
        between: 0,
        load: 0.9,
      },
      {
        name: ['Squats et appuis', 'Squats and footwork'],
        cue: [
          'Fais les squats lentement et relâche les jambes sur les pas latéraux.',
          'Squat slowly and loosen your legs on the side steps.',
        ],
        moves: [knees, ['Squats'], side],
        rest: 0,
        between: 0,
        load: 1,
      },
      {
        name: ['Fentes et cardio', 'Lunges and cardio'],
        cue: [
          'Alterne les jambes sur les fentes et ralentis si le souffle s’accélère.',
          'Alternate legs on lunges and slow down if your breathing speeds up.',
        ],
        moves: [side, ['Fentes arrière'], ['Mollets debout'], knees],
        rest: 0,
        between: 0,
        load: 1.1,
      },
    ],
  },
  {
    id: 'loki',
    goal: 0,
    name: ['HIIT', 'HIIT'],
    minutes: 12,
    theme: ['Fractionné court', 'Short intervals'],
    description: [
      'Enchaîne des efforts intenses avec de brèves pauses.',
      'Mix intense bursts with short rests.',
    ],
    sessions: [
      {
        name: ['Intervalles et sauts', 'Jump intervals'],
        cue: [
          'Accélère dès le signal et profite de chaque repos.',
          'Accelerate on the signal and use each break to recover.',
        ],
        moves: [surge, jacks],
        rest: 28,
        between: 40,
        load: 0.8,
      },
      {
        name: ['Genoux et sauts', 'High knees and jumps'],
        cue: [
          'Enchaîne les pas courts. Change de direction au signal.',
          'Take quick short steps. Switch direction on the signal.',
        ],
        moves: [side, knees, jacks],
        rest: 24,
        between: 45,
        load: 1,
      },
      {
        name: ['Sauts et appuis', 'Jumps and footwork'],
        cue: [
          'Répète deux efforts vifs en gardant des appuis précis.',
          'Repeat two quick efforts while keeping your footwork precise.',
        ],
        moves: [jacks, surge, side],
        rest: 20,
        between: 40,
        load: 1.1,
      },
    ],
  },
  {
    id: 'freya',
    goal: 3,
    name: ['Mobilité & gainage', 'Mobility & core'],
    minutes: 15,
    theme: ['Équilibre et stabilité', 'Balance and stability'],
    description: [
      'Stabilise ton tronc en variant les appuis.',
      'Keep your core steady as you shift your weight.',
    ],
    sessions: [
      {
        name: ['Équilibre et planche', 'Balance and plank'],
        cue: [
          'Stabilise le regard et change de jambe à mi-temps.',
          'Steady your gaze and switch legs halfway.',
        ],
        moves: [balance, ['Rotations du buste'], ['Bird dog'], ['Planche']],
        rest: 16,
        between: 32,
        load: 1.1,
      },
      {
        name: ['Hanches et gainage', 'Hips and core'],
        cue: [
          'Garde le bassin stable pendant les mouvements opposés.',
          'Steady your hips as opposite limbs move.',
        ],
        moves: [
          ['Dos rond, dos creux'],
          ['Dead bug'],
          ['Bird dog'],
          ['Étirement des hanches'],
        ],
        rest: 18,
        between: 35,
        load: 1,
      },
      {
        name: ['Stabilité des épaules', 'Shoulder stability'],
        cue: [
          'Résiste à la rotation et alterne lentement les appuis.',
          'Resist rotation and shift your weight slowly.',
        ],
        moves: [
          ['Touches épaules'],
          ['Planche'],
          ['Étirement latéral'],
          balance,
        ],
        rest: 20,
        between: 38,
        load: 1.2,
      },
    ],
  },
  {
    id: 'midgard',
    goal: 0,
    name: ['Cardio-training', 'Cardio training'],
    minutes: 20,
    theme: [
      'Cardio et renforcement du corps entier',
      'Cardio and full-body strength',
    ],
    description: [
      'Alterne cardio et exercices de renforcement.',
      'Alternate cardio with strength exercises.',
    ],
    sessions: [
      {
        name: ['Corps entier et cardio', 'Full body and cardio'],
        cue: [
          'Alterne le haut et le bas du corps. Garde le même rythme à chaque tour.',
          'Alternate upper and lower body. Keep each round at the same pace.',
        ],
        moves: [push, squat, row, ['Planche'], ['Jumping jacks'], hinge],
        rest: 24,
        between: 48,
        load: 1,
      },
      {
        name: ['Appuis et gainage', 'Footwork and core'],
        cue: [
          'Garde le bassin stable sur les appuis alternés. Relance sur les intervalles cardio.',
          'Keep your hips steady on alternating steps. Pick up the pace on cardio intervals.',
        ],
        moves: [
          step,
          ['Bird dog'],
          surge,
          ['Développé militaire', ...push],
          ['Pas latéraux'],
          ['Ange inversé'],
        ],
        rest: 18,
        between: 42,
        load: 0.9,
      },
      {
        name: ['Dos, hanches et fentes', 'Back, hips and lunges'],
        cue: [
          'Travaille le dos et les hanches en contrôlant chaque retour.',
          'Work your back and hips, controlling the return of each rep.',
        ],
        moves: [
          ['Tractions', ...row],
          hinge,
          ['Touches épaules'],
          knees,
          ['Développé au sol', ...push],
          ['Fentes arrière'],
        ],
        rest: 26,
        between: 50,
        load: 1.05,
      },
    ],
  },
  {
    id: 'bifrost',
    goal: 2,
    name: ['Volume long', 'Long volume'],
    minutes: 50,
    theme: ['Circuits prolongés', 'Extended circuits'],
    description: [
      'Enchaîne les tours à un rythme régulier.',
      'Keep a steady pace through longer circuits.',
    ],
    sessions: [
      {
        name: ['Cardio et mollets', 'Cardio and calves'],
        cue: [
          'Garde la même cadence sur les montées de genoux à chaque tour.',
          'Keep the same high knee rhythm each round.',
        ],
        moves: [knees, ['Squats'], side, ['Mollets debout']],
        rest: 18,
        between: 30,
        load: 1,
      },
      {
        name: ['Endurance des jambes', 'Leg endurance'],
        cue: [
          'Garde du souffle pour les jambes après chaque bloc cardio.',
          'Save energy for leg work after each cardio block.',
        ],
        moves: [jacks, step, knees, ['Pont fessier'], ['Mollets debout']],
        rest: 18,
        between: 40,
        load: 1.1,
      },
      {
        name: ['Circuit corps entier', 'Full-body circuit'],
        cue: [
          'Dose les efforts cardio pour tenir la planche en fin de tour.',
          'Pace your cardio efforts so you can hold the plank at the end of each round.',
        ],
        moves: [surge, squat, push, row, jacks, ['Planche']],
        rest: 20,
        between: 50,
        load: 1.25,
      },
    ],
  },
  {
    id: 'fenrir',
    goal: 1,
    name: ['Endurance musculaire', 'Muscular endurance'],
    minutes: 18,
    theme: ['Un départ par minute (EMOM)', 'Every minute on the minute (EMOM)'],
    description: [
      'Commence chaque minute par une série, puis récupère.',
      'Start each minute with a set, then rest.',
    ],
    sessions: [
      {
        name: ['Haut du corps', 'Upper body'],
        cue: [
          'Alterne poussée, tirage et gainage à cadence constante.',
          'Alternate pushing, pulling and core work at a steady pace.',
        ],
        moves: [push, ['Tirage au sol'], ['Touches épaules']],
        rest: 0,
        between: 0,
        load: 1,
      },
      {
        name: ['Jambes et fessiers', 'Legs and glutes'],
        cue: [
          'Garde la même amplitude sur chaque minute de jambes.',
          'Maintain the same range of motion each minute of leg work.',
        ],
        moves: [['Squats'], ['Fentes arrière'], ['Pont fessier']],
        rest: 0,
        between: 0,
        load: 1.1,
      },
      {
        name: ['Gainage et renforcement', 'Core and strength'],
        cue: [
          'Répète les quatre minutes sans précipiter les transitions.',
          'Repeat the four minutes without rushing transitions.',
        ],
        moves: [['Dead bug'], push, ['Squats'], ['Ange inversé']],
        rest: 0,
        between: 0,
        load: 1.2,
      },
    ],
  },
  {
    id: 'valhalla',
    goal: 1,
    name: ['Hypertrophie', 'Hypertrophy'],
    minutes: 30,
    theme: ['Séries à tempo contrôlé', 'Controlled repetitions'],
    description: [
      'Développe tes muscles en contrôlant chaque mouvement.',
      'Build muscle by controlling each movement.',
    ],
    sessions: [
      {
        name: ['Poussée et tirage', 'Push and pull'],
        cue: [
          'Alterne poussée et tirage. Marque une courte pause en haut du tirage.',
          'Alternate pushing and pulling. Pause briefly at the top of each pull.',
        ],
        moves: [
          ['Développé au sol', ...push],
          ['Tractions', ...row],
          ['Planche'],
          ['Développé militaire', ...push],
          ['Rowing haltères', 'Ange inversé'],
        ],
        rest: 36,
        between: 72,
        load: 0.9,
      },
      {
        name: ['Bas du corps', 'Lower body'],
        cue: [
          'Contrôle la descente sur les jambes et pousse dans les talons pour remonter.',
          'Control the lowering phase and drive through your heels to rise.',
        ],
        moves: [
          ['Presse à jambes', ...squat],
          hinge,
          ['Dead bug'],
          step,
          ['Mollets debout'],
        ],
        rest: 38,
        between: 75,
        load: 1,
      },
      {
        name: ['Renforcement complet', 'Full-body strength'],
        cue: [
          'Enchaîne deux paires de mouvements puis stabilise le tronc.',
          'Link two pairs of movements, then steady your core.',
        ],
        moves: [
          squat,
          row,
          ['Pompes serrées', ...push],
          hinge,
          ['Hollow hold', 'Planche'],
        ],
        rest: 30,
        between: 66,
        load: 1.1,
      },
    ],
  },
  {
    id: 'thor',
    goal: 1,
    name: ['Force', 'Strength'],
    minutes: 35,
    theme: ['Séries courtes et repos longs', 'Short sets and long rests'],
    description: [
      'Récupère longtemps entre les séries pour garder ta force.',
      'Take longer rests to maintain strength across sets.',
    ],
    sessions: [
      {
        name: ['Squat, tirage et poussée', 'Squat, pull and press'],
        cue: [
          'Choisis une charge maîtrisée. Repose-toi entre chaque série courte.',
          'Choose a load you can control. Rest between short sets.',
        ],
        moves: [squat, pull, press],
        rest: 120,
        between: 150,
        load: 1,
      },
      {
        name: ['Dos, bras et hanches', 'Back, arms and hips'],
        cue: [
          'Tire sans élan puis contrôle la descente sur les poussées.',
          'Pull without swinging and control the descent on presses.',
        ],
        moves: [pull, press, hinge],
        rest: 135,
        between: 165,
        load: 0.8,
      },
      {
        name: ['Poussée, jambes et dos', 'Press, legs and back'],
        cue: [
          'Stabilise les appuis avant de pousser. Termine par un tirage strict.',
          'Set your stance before pressing. Finish with a strict pull.',
        ],
        moves: [press, ['Presse à jambes', ...squat], row],
        rest: 120,
        between: 180,
        load: 1.1,
      },
    ],
  },
  {
    id: 'ragnarok',
    goal: 0,
    name: ['Intensité maximale', 'Max intensity'],
    minutes: 5,
    theme: ['Tests de records personnels', 'Personal record tests'],
    description: [
      'Réalise un maximum de répétitions avant la fin du chrono.',
      'Complete as many reps as you can before time runs out.',
    ],
    sessions: [
      {
        name: ['Test de pompes', 'Push-up test'],
        cue: [
          'Compte les pompes complètes et arrête dès que tu perds l’alignement.',
          'Count full push-ups and stop when you lose alignment.',
        ],
        moves: [push],
        rest: 0,
        between: 0,
        load: 1,
      },
      {
        name: ['Test de squats', 'Squat test'],
        cue: [
          'Compte les squats réguliers avec la même profondeur à chaque répétition.',
          'Count steady squats at the same depth on each rep.',
        ],
        moves: [['Squats']],
        rest: 0,
        between: 0,
        load: 1,
      },
      {
        name: ['Test de tirage', 'Pull test'],
        cue: [
          'Compte les tirages stricts sans élan.',
          'Count strict pulls without swinging.',
        ],
        moves: [['Tractions', ...row]],
        rest: 0,
        between: 0,
        load: 1,
      },
    ],
  },
]
export const tracksByGoal = goals.map((_, i) =>
  programs.filter((x) => x.goal === i),
)
export const tracks = tracksByGoal.flat()
export const trackById = new Map(tracks.map((track) => [track.id, track]))

const phases = [
  {
    testSeconds: 30,
    strengthReps: 0,
    density: 0,
    name: ['Découverte', 'Discovery'],
    load: 1,
    recovery: 0,
  },
  {
    testSeconds: 45,
    strengthReps: 1,
    density: 0,
    name: ['Volume', 'Volume'],
    load: 1.15,
    recovery: 0,
  },
  {
    testSeconds: 60,
    strengthReps: 1,
    density: 1,
    name: ['Densité', 'Density'],
    load: 1.15,
    recovery: -4,
  },
  {
    testSeconds: 20,
    strengthReps: -1,
    density: 0,
    name: ['Récupération', 'Recovery'],
    load: 0.85,
    recovery: 6,
  },
]

export function trackLabel(track: Track, l: number) {
  return !l && track.goal === 0 ? 'Polyvalent' : goals[track.goal].name[l]
}

export function defaultTrackId(p: Profile) {
  return p.trackId ?? goals[p.goal].defaultId
}

type Selection = Pick<Slot, 'trackId' | 'id'> & { rotation?: number }
export function workoutFor(
  p: Profile,
  date?: string,
  selection: Selection = {},
) {
  const fallback = defaultTrackId(p)
  const track = trackById.get(selection.trackId ?? fallback)!
  const length = track.sessions.length * phases.length
  const matches = (s: Slot) =>
    !s.program && (s.trackId ?? fallback) === track.id
  let rotation = selection.rotation ?? 0
  if (date && selection.rotation == null) {
    rotation = scheduledIndex(p.schedule, date, matches)
    const slots = sessions(planned(p.schedule, date))
    const position = slots.findIndex((s) => slotId(s) === slotId(selection))
    if (position > 0)
      rotation += slots.slice(0, position).filter(matches).length
  }
  const index = rotation % length
  const session = track.sessions[index % track.sessions.length]
  const phase = phases[Math.floor(index / track.sessions.length)]
  return { track, session, phase, index, length }
}

export function slotName(
  p: Profile,
  date: string,
  slot: Slot,
  l: number,
  shownTrackId?: string,
) {
  if (slot.program) return slot.program.name
  const { track, session } = workoutFor(p, date, slot)
  return track.id === shownTrackId
    ? session.name[l]
    : track.name[l] + ' · ' + session.name[l]
}

type SavedWorkout = {
  trackId?: string
  sessionIndex?: number
  name?: string
  free?: boolean
}

export function savedTrack(ref: SavedWorkout) {
  if (ref.trackId) return trackById.get(ref.trackId)
  // Only unmarked, scheduled titles can be inferred safely. A user circuit
  // may have the same name, either as a free workout or in a saved slot.
  if (!ref.name || ref.free || 'slot' in ref || 'program' in ref) return
  const prefix = ref.name.split(' · ')[0]
  return trackById.get(prefix.toLowerCase().replace('ö', 'o'))
}

// A completed workout keeps its own position, even after schedule changes.
export function savedName(ref: SavedWorkout, l: number) {
  const track = savedTrack(ref)
  if (!track) return ref.name ?? ''
  const label = ref.name?.split(' · ').at(-1)
  const session =
    track.sessions[ref.sessionIndex ?? -1] ??
    (label && track.sessions.find((s) => s.name.includes(label)))
  if (session) return track.name[l] + ' · ' + session.name[l]
  return track.name[l] + (ref.name?.includes(' · ') ? ' · ' + label : '')
}

const builtins = new Map(catalog.map((ex) => [ex.name[0], ex]))
export function movements(session: Session, allowed: Exercise[]) {
  const chosen: Exercise[] = []
  for (const names of session.moves) {
    const ex = names
      .map((name) => builtins.get(name)!)
      .find((x) => allowed.includes(x) && !chosen.includes(x))
    if (ex) chosen.push(ex)
  }
  return chosen
}
