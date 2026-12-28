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
type Track = {
  id: string
  group: number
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
const pace = ['Vélo stationnaire', 'Marche active']

const walk = ['Marche active']
const side = ['Pas latéraux']
const run = ['Course à pied']
const jacks = ['Jumping jacks']
const balance = ['Équilibre sur une jambe']
const pull = ['Tractions lestées', 'Tractions', ...row]
const press = ['Dips lestés', 'Développé au sol', ...push]

export const groups: { name: Pair; description: Pair }[] = [
  {
    name: ['Orbite Basse', 'Low Orbit'],
    description: [
      'Cardio, vitesse et récupération.',
      'Cardio, speed and recovery.',
    ],
  },
  {
    name: ['Système Central', 'Central System'],
    description: [
      'Hybride, mobilité, volume et fond.',
      'Hybrid training, mobility, volume and stamina.',
    ],
  },
  {
    name: ['Gravité Lourde', 'Heavy Gravity'],
    description: [
      'Renforcement, endurance musculaire et force.',
      'Resistance training, muscular endurance and strength.',
    ],
  },
  {
    name: ['Noyau', 'Core'],
    description: [
      'Intensité maximale et tests de records.',
      'Peak intensity and personal record tests.',
    ],
  },
]

export const tracks: Track[] = [
  {
    id: 'moon',
    group: 0,
    name: ['Lune', 'Moon'],
    minutes: 10,
    theme: [
      'Récupération active / Séance de rappel',
      'Active recovery / Short refresher',
    ],
    description: [
      'Faible gravité. Une séance courte et légère pour délier le corps ou reprendre tes mouvements.',
      'Low gravity. A short, light workout to loosen up or revisit familiar movements.',
    ],
    sessions: [
      {
        name: ['Pas de brume', 'Misty steps'],
        cue: [
          'Marche sans forcer et déroule les épaules entre les pas.',
          'Walk easily and loosen your shoulders between steps.',
        ],
        moves: [walk, ['Cercles de bras'], side, ['Rotations du buste']],
        rest: 18,
        between: 28,
        load: 0.8,
      },
      {
        name: ['Ancre légère', 'Light anchor'],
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
        load: 0.7,
      },
      {
        name: ['Lisière bleue', 'Blue horizon'],
        cue: [
          'Alterne appuis et mouvements de rappel sans chercher la fatigue.',
          'Alternate light steps and familiar movements. Finish feeling fresh.',
        ],
        moves: [side, ['Mollets debout'], ['Ange inversé'], walk],
        rest: 20,
        between: 32,
        load: 0.85,
      },
    ],
  },
  {
    id: 'neptune',
    group: 0,
    name: ['Neptune', 'Neptune'],
    minutes: 35,
    theme: [
      'Cardio très léger / Endurance fondamentale (Zone 2)',
      'Very light cardio / Aerobic base (Zone 2)',
    ],
    description: [
      'Des vents constants pour un effort long et calme. Garde une allure qui te permet de parler.',
      'Steady winds for a long, gentle effort. Keep a conversational pace.',
    ],
    sessions: [
      {
        name: ['Courant calme', 'Calm current'],
        cue: [
          'Enchaîne les blocs sans accélérer. Respire régulièrement.',
          'Link the blocks without speeding up. Keep your breathing steady.',
        ],
        moves: [pace],
        rest: 0,
        between: 0,
        load: 1,
      },
      {
        name: ['Rive à rive', 'Shore to shore'],
        cue: [
          'Marche puis change de direction en gardant le même souffle.',
          'Walk, then change direction while keeping your breathing steady.',
        ],
        moves: [walk, side],
        rest: 0,
        between: 0,
        load: 0.75,
      },
      {
        name: ['Grand large', 'Open sea'],
        cue: [
          'Ralentis pendant les pas latéraux et retrouve ensuite ta cadence.',
          'Ease off on the side steps, then return to your rhythm.',
        ],
        moves: [side, pace],
        rest: 0,
        between: 0,
        load: 1.25,
      },
    ],
  },
  {
    id: 'mercury',
    group: 0,
    name: ['Mercure', 'Mercury'],
    minutes: 12,
    theme: [
      'Cardio explosif / Fractionné court (HIIT)',
      'Explosive cardio / Short intervals (HIIT)',
    ],
    description: [
      'La plus rapide du système. Des accélérations brèves et nerveuses séparées par des récupérations.',
      'The fastest planet. Short, sharp bursts of speed with recovery breaks.',
    ],
    sessions: [
      {
        name: ['Départ éclair', 'Flash start'],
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
        name: ['Appuis rapides', 'Fast feet'],
        cue: [
          'Enchaîne les pas courts. Change de direction au signal.',
          'Take quick short steps. Switch direction on the signal.',
        ],
        moves: [side, ['Montées de genoux'], jacks],
        rest: 24,
        between: 45,
        load: 1,
      },
      {
        name: ['Rafale jumelle', 'Twin burst'],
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
    id: 'uranus',
    group: 1,
    name: ['Uranus', 'Uranus'],
    minutes: 15,
    theme: ['Mobilité / Gainage / Équilibre', 'Mobility / Core / Balance'],
    description: [
      'Inclinée sur le côté, Uranus met ta posture à l’épreuve. Travaille tes appuis et le contrôle du tronc.',
      'Tilted on its side, Uranus challenges your posture. Train balance and core control.',
    ],
    sessions: [
      {
        name: ['Axe incliné', 'Tilted axis'],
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
        name: ['Diagonales', 'Diagonals'],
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
        name: ['Point fixe', 'Fixed point'],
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
    id: 'earth',
    group: 1,
    name: ['Terre', 'Earth'],
    minutes: 20,
    theme: [
      'Cardio-training général / Reprise',
      'General cardio / Return to training',
    ],
    description: [
      'Un équilibre entre souffle et renforcement léger pour retrouver un rythme régulier.',
      'Balance cardio and light resistance work to get back into a routine.',
    ],
    sessions: [
      {
        name: ['Arc boréal', 'Northern arc'],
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
        name: ['Écho des crêtes', 'Ridge echo'],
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
        name: ['Méridien rouge', 'Red meridian'],
        cue: [
          'Travaille le dos et les hanches en contrôlant chaque retour.',
          'Work your back and hips, controlling the return of each rep.',
        ],
        moves: [
          ['Tractions', ...row],
          hinge,
          ['Touches épaules'],
          pace,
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
    id: 'mars',
    group: 1,
    name: ['Mars', 'Mars'],
    minutes: 50,
    theme: ['Sortie longue / Volume', 'Long session / Volume'],
    description: [
      'Un terrain sec et exigeant. Accumule du volume en course et sur des circuits longs.',
      'Dry, demanding terrain. Build volume with running and long circuits.',
    ],
    sessions: [
      {
        name: ['Plaine rouge', 'Red plain'],
        cue: [
          'Alterne course régulière et marche active sur chaque boucle.',
          'Alternate steady running and brisk walking on each lap.',
        ],
        moves: [run, walk],
        rest: 18,
        between: 25,
        load: 1,
      },
      {
        name: ['Montée continue', 'Steady climb'],
        cue: [
          'Garde du souffle pour les jambes après chaque bloc cardio.',
          'Save energy for leg work after each cardio block.',
        ],
        moves: [pace, step, run, ['Mollets debout']],
        rest: 18,
        between: 40,
        load: 1.1,
      },
      {
        name: ['Traversée', 'Crossing'],
        cue: [
          'Cours à allure constante puis termine le tour par un circuit complet.',
          'Run at a constant pace and finish each lap with a full circuit.',
        ],
        moves: [run, squat, push, row, walk, ['Planche']],
        rest: 20,
        between: 50,
        load: 1.25,
      },
    ],
  },
  {
    id: 'venus',
    group: 2,
    name: ['Vénus', 'Venus'],
    minutes: 18,
    theme: ['Endurance musculaire / EMOM', 'Muscular endurance / EMOM'],
    description: [
      'Pression et chaleur. Démarre un mouvement au poids du corps chaque minute et récupère pendant le temps restant.',
      'Heat and pressure. Start a bodyweight move every minute and rest for the remaining time.',
    ],
    sessions: [
      {
        name: ['Pression haute', 'High pressure'],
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
        name: ['Sol brûlant', 'Hot ground'],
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
        name: ['Fournaise', 'Furnace'],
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
    id: 'saturn',
    group: 2,
    name: ['Saturne', 'Saturn'],
    minutes: 30,
    theme: [
      'Renforcement structuré / Hypertrophie',
      'Structured resistance / Hypertrophy',
    ],
    description: [
      'Des cycles précis comme les anneaux de Saturne. Contrôle chaque répétition et respecte les repos.',
      'Precise cycles like Saturn’s rings. Control every rep and stick to the rest intervals.',
    ],
    sessions: [
      {
        name: ['Voûte de fer', 'Iron arch'],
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
        name: ['Socle ardent', 'Burning base'],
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
        name: ['Enclume double', 'Double anvil'],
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
    id: 'jupiter',
    group: 2,
    name: ['Jupiter', 'Jupiter'],
    minutes: 35,
    theme: ['Force pure / Masse', 'Pure strength / Mass'],
    description: [
      'Gravité maximale. Séries courtes, charges lourdes et repos longs avec squats, tractions et dips lestés selon ton matériel.',
      'Maximum gravity. Short sets, heavy loads and long rests with squats, weighted pull-ups and dips when equipped.',
    ],
    sessions: [
      {
        name: ['Champ de force', 'Force field'],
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
        name: ['Attraction', 'Attraction'],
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
        name: ['Masse orbitale', 'Orbital mass'],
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
    id: 'sun',
    group: 3,
    name: ['Soleil', 'Sun'],
    minutes: 5,
    theme: [
      'Intensité maximale / Test de records (PR)',
      'Peak intensity / Personal record test (PR)',
    ],
    description: [
      'Au cœur du système, teste ton niveau sur un seul effort chronométré. Compare tes records à durée et mouvement identiques.',
      'At the heart of the system, test yourself in one timed effort. Compare records for the same move and duration.',
    ],
    sessions: [
      {
        name: ['Éruption', 'Eruption'],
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
        name: ['Zénith', 'Zenith'],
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
        name: ['Couronne', 'Corona'],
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
const phases = [
  {
    testSeconds: 30,
    strengthReps: 0,
    density: 0,
    name: ['Repères', 'Baseline'],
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

export function defaultPlanet(p: Profile) {
  return p.planet ?? ['earth', 'saturn', 'neptune', 'moon'][p.goal]
}

type Selection = Pick<Slot, 'planet' | 'id'> & { rotation?: number }
export function workoutFor(
  p: Profile,
  date?: string,
  selection: Selection = {},
) {
  const fallback = defaultPlanet(p)
  const track = tracks.find((x) => x.id === (selection.planet ?? fallback))!
  const length = track.sessions.length * phases.length
  const matches = (s: Slot) => !s.program && (s.planet ?? fallback) === track.id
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

export function slotName(p: Profile, date: string, slot: Slot, l: number) {
  if (slot.program) return slot.program.name
  const { track, session } = workoutFor(p, date, slot)
  return track.name[l] + ' · ' + session.name[l]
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
