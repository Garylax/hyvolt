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
const pace = ['Vélo stationnaire', 'Marche active']

const walk = ['Marche active']
const side = ['Pas latéraux']
const run = ['Course à pied']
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
    name: ['Valkyrie', 'Valkyrie'],
    minutes: 10,
    theme: ['Récupération active', 'Active recovery'],
    description: [
      'Après la bataille, les Valkyries replient leurs ailes. Marche à ton rythme et délie tes épaules et tes hanches sans chercher la fatigue.',
      'After battle, the Valkyries fold their wings. Walk at your own pace and loosen your shoulders and hips. Finish feeling fresh.',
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
    id: 'asgard',
    goal: 2,
    name: ['Asgard', 'Asgard'],
    minutes: 35,
    theme: ['Endurance fondamentale (zone 2)', 'Aerobic base (Zone 2)'],
    description: [
      'Fais le tour des remparts d’Asgard à pied ou à vélo. Garde une allure régulière qui te permet de parler tout au long de la séance.',
      'Patrol the walls of Asgard on foot or by bike. Settle into a steady pace that lets you hold a conversation throughout.',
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
    id: 'loki',
    goal: 0,
    name: ['Loki', 'Loki'],
    minutes: 12,
    theme: ['HIIT / Fractionné court', 'HIIT / Short intervals'],
    description: [
      'Change de rythme aussi vite que Loki change de forme. Accélère sur de courts intervalles et reprends ton souffle entre les efforts.',
      'Loki changes shape in an instant. Speed up for short intervals and catch your breath between bursts.',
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
    id: 'freya',
    goal: 3,
    name: ['Freya', 'Freya'],
    minutes: 15,
    theme: ['Mobilité / Gainage / Équilibre', 'Mobility / Core / Balance'],
    description: [
      'Inspire-toi des chats qui tirent le char de Freya. Passe d’un appui à l’autre en souplesse et garde le tronc stable.',
      'Take a cue from the cats that draw Freya’s chariot. Shift your weight smoothly and keep your core steady.',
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
    id: 'midgard',
    goal: 0,
    name: ['Midgard', 'Midgard'],
    minutes: 20,
    theme: [
      'Cardio-training général / Reprise',
      'General cardio / Return to training',
    ],
    description: [
      'Retrouve tes repères à Midgard, le monde des humains. Alterne cardio et renforcement léger pour reprendre un rythme régulier.',
      'Find your footing in Midgard, the human realm. Alternate cardio and light strength work to ease back into a routine.',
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
    id: 'bifrost',
    goal: 2,
    name: ['Bifrost', 'Bifrost'],
    minutes: 50,
    theme: ['Sortie longue / Volume', 'Long sessions / Training volume'],
    description: [
      'Franchis le pont arc-en-ciel qui relie Midgard à Asgard. Alterne course, marche et circuits longs en gardant du souffle pour la traversée.',
      'Cross the rainbow bridge from Midgard to Asgard. Alternate running, walking and longer circuits, saving energy for the far side.',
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
    id: 'fenrir',
    goal: 1,
    name: ['Fenrir', 'Fenrir'],
    minutes: 18,
    theme: ['Endurance musculaire / EMOM', 'Muscular endurance / EMOM'],
    description: [
      'Tiens la cadence du loup Fenrir. Commence un exercice au poids du corps au début de chaque minute et récupère le temps restant.',
      'Keep pace with Fenrir the wolf. Start a bodyweight exercise at the top of each minute and rest for the remaining seconds.',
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
    id: 'valhalla',
    goal: 1,
    name: ['Valhalla', 'Valhalla'],
    minutes: 30,
    theme: ['Hypertrophie structurée', 'Structured hypertrophy'],
    description: [
      'Dans la grande salle du Valhalla, les guerriers s’entraînent chaque jour. Pour développer tes muscles, contrôle chaque répétition et respecte les repos entre les séries.',
      'In the great hall of Valhalla, warriors train every day. Build muscle with controlled reps and timed rests between sets.',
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
    id: 'thor',
    goal: 1,
    name: ['Thor', 'Thor'],
    minutes: 35,
    theme: ['Force pure', 'Pure strength'],
    description: [
      'Pour soulever Mjöllnir, le marteau de Thor, mise sur des séries courtes. Choisis une charge maîtrisée et prends un long repos avant la série suivante.',
      'To lift Mjolnir, Thor’s hammer, focus on short sets. Choose a heavy load you can control and take a long rest before the next set.',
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
    id: 'ragnarok',
    goal: 0,
    name: ['Ragnarök', 'Ragnarök'],
    minutes: 5,
    theme: [
      'Intensité maximale / Tests de records (PR)',
      'Peak intensity / Personal record tests (PR)',
    ],
    description: [
      'Au son du cor de Heimdall, le Ragnarök commence. Compte tes répétitions sur un seul effort chronométré et compare tes records à mouvement et durée identiques.',
      'Heimdall’s horn signals the start of Ragnarök. Count your reps in one timed effort and compare personal records for the same movement and duration.',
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
