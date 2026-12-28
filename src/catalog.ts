export type Pair = [string, string]
export const zones: Pair[] = [
  ['Poussée · pectoraux et triceps', 'Push · chest and triceps'],
  ['Tirage · dos et biceps', 'Pull · back and biceps'],
  ['Jambes et fessiers', 'Legs and glutes'],
  ['Gainage · abdos et tronc', 'Core · abs and trunk'],
  ['Cardio · souffle', 'Cardio · stamina'],
  ['Mobilité · souplesse', 'Mobility · flexibility'],
]
export const gear: Pair[] = [
  ['Haltères', 'Dumbbells'],
  ['Table stable', 'Sturdy table'],
  ['Barre de traction', 'Pull-up bar'],
  ['Banc', 'Bench'],
  ['Poulie', 'Cable machine'],
  ['Presse', 'Leg press'],
  ['Vélo', 'Bike'],
  ['Élastique', 'Band'],
  ['Barres parallèles', 'Parallel bars'],
  ['Gilet lesté', 'Weighted vest'],
]
export type Exercise = {
  id?: string
  name: Pair
  tip: Pair
  zone: number
  gear: number[]
  timed: boolean
  seconds?: number
  description?: Pair
  advanced: boolean
}
const rows: [number, string, string, string, string, number?, string?][] = [
  [
    0,
    'Pompes',
    'Push-ups',
    'Garde le corps aligné.',
    'Keep your body straight.',
  ],
  [
    0,
    'Pompes sur genoux',
    'Knee push-ups',
    'Aligne épaules, hanches et genoux.',
    'Line up shoulders, hips and knees.',
  ],
  [
    0,
    'Pompes inclinées',
    'Incline push-ups',
    'Place les mains sur une table fixe.',
    'Place hands on a sturdy table.',
    1,
  ],
  [
    0,
    'Pompes serrées',
    'Close-grip push-ups',
    'Garde les coudes près du corps.',
    'Keep elbows tucked.',
    -1,
    '+',
  ],
  [
    0,
    'Développé au sol',
    'Floor press',
    'Descends les coudes doucement au sol.',
    'Lower elbows gently to the floor.',
    0,
  ],
  [
    0,
    'Développé militaire',
    'Overhead press',
    'Monte les haltères sans cambrer.',
    'Press up without arching your back.',
    0,
  ],
  [
    0,
    'Extension triceps',
    'Triceps pushdown',
    'Garde les coudes fixes.',
    'Keep elbows still.',
    4,
  ],
  [
    1,
    'Tirage au sol',
    'Prone pull-down',
    'Sur le ventre, ramène les coudes vers les côtes.',
    'Lie face down and draw elbows to ribs.',
  ],
  [
    1,
    'Ange inversé',
    'Reverse snow angel',
    'Balaye le sol des bras sans hausser les épaules.',
    'Sweep arms overhead without shrugging.',
  ],
  [
    1,
    'Tractions',
    'Pull-ups',
    'Tire les coudes vers les hanches.',
    'Drive elbows towards hips.',
    2,
    '+',
  ],
  [
    1,
    'Suspension active',
    'Active hang',
    'Éloigne les épaules des oreilles.',
    'Draw shoulders away from ears.',
    2,
  ],
  [
    1,
    'Rowing haltères',
    'Dumbbell row',
    'Ramène les charges vers la taille.',
    'Pull weights to your waist.',
    0,
  ],
  [
    1,
    'Curl biceps',
    'Biceps curl',
    'Monte sans balancer le buste.',
    'Lift without swinging.',
    0,
  ],
  [
    1,
    'Rowing élastique',
    'Band row',
    'Bloque la bande sous les pieds et tire vers toi.',
    'Stand on the band and pull towards you.',
    7,
  ],
  [
    1,
    'Tirage horizontal',
    'Seated cable row',
    'Rapproche les omoplates en tirant.',
    'Squeeze shoulder blades together.',
    4,
  ],
  [2, 'Squats', 'Squats', 'Garde les talons au sol.', 'Keep heels down.'],
  [
    2,
    'Fentes arrière',
    'Reverse lunges',
    'Recule en alternant les jambes.',
    'Step back on alternate legs.',
  ],
  [
    2,
    'Pont fessier',
    'Glute bridge',
    'Pousse dans les talons pour lever le bassin.',
    'Drive through heels to lift hips.',
  ],
  [
    2,
    'Mollets debout',
    'Calf raises',
    'Monte sur les pointes puis redescends lentement.',
    'Rise onto toes and lower slowly.',
  ],
  [
    2,
    'Goblet squat',
    'Goblet squat',
    'Garde un haltère contre la poitrine.',
    'Hold one dumbbell against the chest.',
    0,
  ],
  [
    2,
    'Soulevé de terre roumain',
    'Romanian deadlift',
    'Recule les hanches, haltères près des jambes.',
    'Hinge at the hips with weights close to legs.',
    0,
  ],
  [
    2,
    'Montées sur banc',
    'Step-ups',
    'Pose le pied entier sur le banc stable.',
    'Plant the whole foot on a stable bench.',
    3,
  ],
  [
    2,
    'Presse à jambes',
    'Leg press',
    'Garde le bassin contre le dossier.',
    'Keep hips against the pad.',
    5,
  ],
  [
    3,
    'Planche',
    'Plank',
    'Serre les abdos sans creuser le dos.',
    'Brace without arching your back.',
    -1,
    't',
  ],
  [
    3,
    'Dead bug',
    'Dead bug',
    'Allonge bras et jambe opposés au ras du sol.',
    'Extend opposite arm and leg just above the floor.',
  ],
  [
    3,
    'Bird dog',
    'Bird dog',
    'À quatre pattes, étends un bras et la jambe opposée.',
    'On all fours extend opposite arm and leg.',
  ],
  [
    3,
    'Crunch',
    'Crunch',
    'Décolle les épaules sans tirer sur la nuque.',
    'Lift shoulders without pulling your neck.',
  ],
  [
    3,
    'Touches épaules',
    'Shoulder taps',
    'Touche chaque épaule sans tourner le bassin.',
    'Tap alternate shoulders with hips still.',
  ],
  [
    3,
    'Hollow hold',
    'Hollow hold',
    'Garde le bas du dos au sol, jambes tendues.',
    'Press lower back down with legs extended.',
    -1,
    't+',
  ],
  [
    4,
    'Marche active',
    'Fast march',
    'Balance les bras en rythme.',
    'Swing arms in rhythm.',
  ],
  [
    4,
    'Jumping jacks',
    'Jumping jacks',
    'Amortis chaque réception.',
    'Land softly.',
  ],
  [
    4,
    'Montées de genoux',
    'High knees',
    'Monte les genoux en gardant le buste droit.',
    'Lift knees and stay upright.',
  ],
  [
    4,
    'Mountain climbers',
    'Mountain climbers',
    'Ramène les genoux vers la poitrine en alternance.',
    'Alternate knees towards your chest.',
    -1,
    '+',
  ],
  [
    4,
    'Pas latéraux',
    'Side steps',
    'Fais un pas de chaque côté, genoux souples.',
    'Step each way with soft knees.',
  ],
  [
    4,
    'Vélo stationnaire',
    'Stationary bike',
    'Pédale à cadence régulière.',
    'Keep a steady cadence.',
    6,
  ],
  [
    5,
    'Cercles de bras',
    'Arm circles',
    'Dessine de petits cercles puis agrandis-les.',
    'Start small and widen the circles.',
  ],
  [
    5,
    'Rotations du buste',
    'Torso twists',
    'Tourne doucement, bassin fixe.',
    'Rotate gently with hips still.',
  ],
  [
    5,
    'Dos rond, dos creux',
    'Cat-cow',
    'À quatre pattes, arrondis puis déroule le dos.',
    'On all fours round and release your back.',
  ],
  [
    5,
    'Étirement des hanches',
    'Hip stretch',
    'En fente basse, avance doucement le bassin puis change de côté.',
    'In a low lunge shift hips forward then switch sides.',
  ],
  [
    5,
    'Étirement latéral',
    'Side stretch',
    'Bras en haut, incline-toi doucement de chaque côté.',
    'Reach up and bend gently to each side.',
  ],
]
const descriptions: Pair[] = [
  [
    'En appui sur les mains et les pieds, fléchis les bras puis repousse le sol.',
    'From a high plank, bend your arms and push back up.',
  ],
  [
    'Pose les genoux au sol et abaisse la poitrine entre les mains.',
    'Rest your knees on the floor and lower your chest between your hands.',
  ],
  [
    'Face à un support surélevé, rapproche le buste du bord puis repousse.',
    'Lower your chest towards a raised surface and push back up.',
  ],
  [
    'Effectue une pompe en rapprochant les mains sous la poitrine.',
    'Perform a push-up with your hands close together under your chest.',
  ],
  [
    'Sur le dos, tends les bras pour pousser les haltères au-dessus de toi.',
    'Lie on your back and press the dumbbells above your chest.',
  ],
  [
    'Debout, pousse les haltères des épaules au-dessus de la tête.',
    'Press the dumbbells overhead from shoulder height.',
  ],
  [
    'Face à la poulie haute, tends les bras vers le bas puis reviens.',
    'Face the high pulley and straighten your arms downwards, then return.',
  ],
  [
    'Allongé au sol, alterne bras tendus devant toi et coudes repliés.',
    'Lie face down, alternating extended arms with bent elbows.',
  ],
  [
    'Sur le ventre, trace un arc de cercle avec les bras.',
    'Lie face down and trace a wide arc with your arms.',
  ],
  [
    'Suspendu à la barre, monte le menton au niveau des mains puis redescends.',
    'Hang from the bar and pull your chin up to hand level, then lower.',
  ],
  [
    'Suspends-toi bras tendus et soulève légèrement le corps avec les épaules.',
    'Hang with straight arms and lift slightly through the shoulders.',
  ],
  [
    'Buste incliné, plie les coudes pour soulever les haltères.',
    'Lean forward and bend your elbows to lift the dumbbells.',
  ],
  [
    'Fléchis les coudes pour rapprocher les haltères des épaules.',
    'Bend your elbows to bring the dumbbells towards your shoulders.',
  ],
  [
    'Buste penché, ramène les extrémités de la bande vers le ventre.',
    'Lean forward and pull the ends of the band towards your waist.',
  ],
  [
    'Assis face à la poulie, tire la poignée vers le ventre puis relâche.',
    'Sit facing the cable and draw the handle to your waist, then return.',
  ],
  [
    'Fléchis les genoux et les hanches comme pour t’asseoir puis relève-toi.',
    'Bend at the knees and hips as if sitting down, then stand.',
  ],
  [
    'Fais un pas en arrière et fléchis les deux genoux avant de revenir debout.',
    'Step back and bend both knees before returning to standing.',
  ],
  [
    'Sur le dos, genoux pliés, monte et redescends le bassin.',
    'Lie on your back with bent knees and lift and lower your hips.',
  ],
  [
    'Debout, soulève les talons en gardant les avant-pieds au sol.',
    'Stand and lift your heels while keeping your forefeet down.',
  ],
  [
    'Réalise un squat en tenant une charge devant le buste.',
    'Squat while holding a weight in front of your chest.',
  ],
  [
    'Debout, incline le buste depuis les hanches puis redresse-toi.',
    'From standing, hinge at the hips and return upright.',
  ],
  [
    'Monte sur le banc une jambe après l’autre puis redescends.',
    'Step onto the bench one foot at a time and step down.',
  ],
  [
    'Assis dans la presse, repousse la plateforme avec les deux pieds.',
    'Sit in the leg press and push the platform away with both feet.',
  ],
  [
    'Tiens le corps en ligne en appui sur les avant-bras et les pointes de pieds.',
    'Hold a straight line on your forearms and toes.',
  ],
  [
    'Sur le dos, pars les bras levés et les genoux pliés à angle droit.',
    'Start on your back with arms raised and knees bent at right angles.',
  ],
  [
    'Alterner les diagonales en revenant à quatre pattes entre deux extensions.',
    'Alternate diagonals, returning to all fours between extensions.',
  ],
  [
    'Sur le dos, genoux pliés, enroule le haut du buste vers le bassin.',
    'Lie with bent knees and curl your upper body towards your hips.',
  ],
  [
    'En planche haute, lève une main à la fois vers l’épaule opposée.',
    'From a high plank, lift one hand at a time to the opposite shoulder.',
  ],
  [
    'Sur le dos, maintiens les épaules et les jambes au-dessus du sol.',
    'Lie on your back and hold your shoulders and legs off the floor.',
  ],
  [
    'Marche sur place en levant les genoux à un rythme soutenu.',
    'March in place at a brisk pace.',
  ],
  [
    'Saute en écartant les pieds et en levant les bras puis reviens.',
    'Jump your feet apart as you raise your arms, then return.',
  ],
  [
    'Cours sur place avec une montée de cuisse à chaque appui.',
    'Run on the spot, lifting a thigh with each step.',
  ],
  [
    'En planche haute, alterne les jambes comme pour courir sur place.',
    'From a high plank, switch legs as if running in place.',
  ],
  [
    'Déplace-toi latéralement en ramenant les pieds ensemble après chaque pas.',
    'Move sideways, bringing your feet together after each step.',
  ],
  [
    'Sur le vélo fixe, enchaîne les tours de pédale pendant le temps prévu.',
    'Keep pedalling on the stationary bike for the interval.',
  ],
  [
    'Debout, tends les bras sur les côtés et fais-les tourner.',
    'Stand with arms out to your sides and rotate them.',
  ],
  [
    'Debout, fais pivoter les épaules de gauche à droite.',
    'Stand and turn your shoulders from side to side.',
  ],
  [
    'Mobilise la colonne en alternant dos arrondi et dos creusé.',
    'Move your spine between rounded and arched positions.',
  ],
  [
    'Un genou posé au sol, place l’autre pied devant toi en fente.',
    'Kneel on one knee with the other foot in front.',
  ],
  [
    'Debout, étire le flanc en inclinant le buste sur le côté.',
    'Stand and bend sideways to stretch your side.',
  ],
]
export const catalog: Exercise[] = rows.map(
  ([zone, a, b, c, d, g = -1, mode = ''], i) => ({
    description: descriptions[i],
    zone,
    name: [a, b],
    tip: [c, d],
    gear: g < 0 ? [] : [g],
    timed: zone >= 4 || mode.includes('t'),
    advanced: mode.includes('+'),
  }),
)

catalog.push(
  {
    name: ['Course à pied', 'Running'],
    zone: 4,
    timed: true,
    gear: [],
    advanced: false,
    description: [
      'Cours sur terrain plat à une allure régulière.',
      'Run on level ground at an even pace.',
    ],
    tip: [
      'Garde les épaules relâchées et les foulées régulières.',
      'Relax your shoulders and keep your stride steady.',
    ],
  },
  {
    name: ['Équilibre sur une jambe', 'Single-leg balance'],
    zone: 3,
    timed: true,
    gear: [],
    advanced: false,
    description: [
      'Debout, décolle un pied et stabilise le bassin. Change à mi-temps.',
      'Stand on one foot and steady your hips. Switch halfway.',
    ],
    tip: [
      'Fixe un point devant toi et garde un appui à portée de main.',
      'Look straight ahead and keep a support within reach.',
    ],
  },
  {
    name: ['Tractions lestées', 'Weighted pull-ups'],
    zone: 1,
    timed: false,
    gear: [2, 9],
    advanced: true,
    description: [
      'Avec un gilet lesté, monte le menton au-dessus de la barre puis redescends sans élan.',
      'Wear a weighted vest. Pull your chin above the bar and lower without swinging.',
    ],
    tip: [
      'Choisis une charge que tu contrôles sur toute la descente.',
      'Choose a load you can control all the way down.',
    ],
  },
  {
    name: ['Dips lestés', 'Weighted dips'],
    zone: 0,
    timed: false,
    gear: [8, 9],
    advanced: true,
    description: [
      'En appui sur les barres avec un gilet lesté, fléchis les coudes puis repousse.',
      'Wearing a weighted vest, bend your elbows between the bars and press back up.',
    ],
    tip: [
      'Garde les épaules stables et une amplitude confortable.',
      'Keep your shoulders steady and stay within a comfortable range.',
    ],
  },
)
