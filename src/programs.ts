import { catalog, type Exercise, type Pair } from './catalog'
import { scheduledIndex } from './schedule'
import type { Profile } from './engine'

// Each position lists preferred variants, from equipped to bodyweight.
type Session = {
  name: string
  cue: Pair
  moves: string[][]
  rest: number
  between: number
  load: number
}
type Track = { name: string; sessions: Session[] }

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

export const tracks: Track[] = [
  {
    name: 'Orbite vive',
    sessions: [
      {
        name: 'Arc boréal',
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
        name: 'Écho des crêtes',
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
        name: 'Méridien rouge',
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
    name: 'Forge basaltique',
    sessions: [
      {
        name: 'Voûte de fer',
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
        name: 'Socle ardent',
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
        name: 'Enclume double',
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
    name: 'Onde solaire',
    sessions: [
      {
        name: 'Marée haute',
        cue: [
          'Alterne efforts rapides et pas de récupération sans t’arrêter entre les appuis.',
          'Alternate fast intervals with recovery steps, keeping your feet moving.',
        ],
        moves: [surge, ['Pas latéraux'], ['Jumping jacks'], pace, ['Planche']],
        rest: 16,
        between: 36,
        load: 1,
      },
      {
        name: 'Sillage long',
        cue: [
          'Cherche une cadence régulière sur les intervalles longs. Garde de la réserve pour le dernier tour.',
          'Settle into a steady pace on longer intervals. Save some energy for the final round.',
        ],
        moves: [
          pace,
          step,
          ['Pas latéraux'],
          ['Bird dog'],
          ['Montées de genoux'],
          squat,
        ],
        rest: 18,
        between: 40,
        load: 1.25,
      },
      {
        name: 'Rafale jumelle',
        cue: [
          'Répète deux accélérations séparées par un travail de jambes et de tronc.',
          'Repeat two bursts of speed separated by leg and core work.',
        ],
        moves: [
          ['Jumping jacks'],
          squat,
          ['Touches épaules'],
          surge,
          row,
          ['Marche active'],
        ],
        rest: 17,
        between: 45,
        load: 0.95,
      },
    ],
  },
  {
    name: 'Aube tranquille',
    sessions: [
      {
        name: 'Pas de brume',
        cue: [
          'Marche à ton rythme et pose chaque pied en douceur. Prends le temps de respirer.',
          'March at your own pace and land softly. Take time to breathe.',
        ],
        moves: [
          ['Marche active'],
          ['Squats'],
          ['Pas latéraux'],
          ['Mollets debout'],
          ['Rotations du buste'],
        ],
        rest: 32,
        between: 55,
        load: 0.8,
      },
      {
        name: 'Ancre légère',
        cue: [
          'Au sol, alterne les diagonales et reviens au centre après chaque mouvement.',
          'On the floor, alternate diagonals and return to centre after each movement.',
        ],
        moves: [
          ['Bird dog'],
          ['Pont fessier'],
          ['Tirage au sol'],
          ['Dead bug'],
          ['Dos rond, dos creux'],
        ],
        rest: 35,
        between: 60,
        load: 0.85,
      },
      {
        name: 'Lisière bleue',
        cue: [
          'Combine marche et renforcement léger. Garde une amplitude confortable.',
          'Combine walking with light strength work. Use a comfortable range of motion.',
        ],
        moves: [
          ['Pas latéraux'],
          ['Pompes inclinées', 'Pompes sur genoux'],
          ['Ange inversé'],
          ['Pont fessier'],
          pace,
        ],
        rest: 30,
        between: 55,
        load: 0.9,
      },
    ],
  },
]

const phases = [
  { name: ['Repères', 'Baseline'], load: 1, recovery: 0 },
  { name: ['Volume', 'Volume'], load: 1.15, recovery: 0 },
  { name: ['Densité', 'Density'], load: 1.15, recovery: -4 },
  { name: ['Récupération', 'Recovery'], load: 0.85, recovery: 6 },
]

export function workoutFor(p: Profile, date?: string) {
  const track = tracks[p.goal]
  const length = track.sessions.length * phases.length
  const index = date ? scheduledIndex(p.schedule, date) % length : 0
  const session = track.sessions[index % track.sessions.length]
  const phase = phases[Math.floor(index / track.sessions.length)]
  return { track, session, phase, index, length }
}

const builtins = new Map(catalog.map((ex) => [ex.name[0], ex]))
export function movements(session: Session, allowed: Exercise[]) {
  const chosen: Exercise[] = []
  for (const names of session.moves) {
    const variants = names.map((name) => builtins.get(name)!)
    const zone = variants[0].zone
    const ex =
      variants.find((x) => allowed.includes(x) && !chosen.includes(x)) ??
      allowed.find((x) => x.zone === zone && !chosen.includes(x))
    if (ex) chosen.push(ex)
  }
  // Retain a playable alternative when every preferred area is excluded.
  return chosen.length ? chosen : allowed.slice(0, session.moves.length)
}
