# Brief 0.9.2 — animations 16:9 + contrôle visuel avant release

Go explicite de Gary le 30/12/2026 : « Go 0.9.2 avec contrôle visuel avant release ».
Lire docs/FEEDBACK_ALPHA8.md, section « Retour 0.9.1 ».

## 1. Animations : reconversion sans crop

Les 14 WebP actuels (public/animations/, 480×360 4:3, 10 fps) sont cropés et flous
sur le téléphone de Gary. Reconvertir depuis les MP4 sources originaux 16:9
avec les paramètres de l'échantillon validé par Gary (docs/samples/push-ups-v2.webp) :

    ffmpeg -i <source> -vf "fps=12,hqdn3d=4:3:6:4,scale=854:480:flags=lanczos" \
      -c:v libwebp_anim -quality 85 -loop 0 public/animations/<slug>.webp

Sources (dans ~/workspace/video-projects/) :
- calf-raises ← 37d5e4a6-a363-51fe-a3ad-d8dd35ab46c1/standing-calf-raises-loop-final.mp4
- close-grip-push-ups ← 06072346-d3ab-570a-a2f2-e6cd036a27f6/close-grip-push-ups-loop.mp4
- crunch ← 1b216402-088b-5f76-815a-d3ee0db1c85e/crunches-loop-final.mp4
- dead-bug ← 87b9c343-55da-5564-b1f3-0b350ad366b8/dead-bug-loop.mp4
- glute-bridge ← 1e82d15b-ac01-584b-ba79-8430510b637e/glute-bridges-loop.mp4
- high-knees ← 6ec75ce3-5a05-52bc-8e9a-858ec3298d94/high-knees-front-loop.mp4
- jumping-jacks ← 78c9c900-d17c-5fb9-a340-76bd54742ba8/jumping-jacks-loop.mp4
- knee-push-ups ← e1f182f8-be3b-5b9c-b8dc-4f4a8e065d32/knee-pushups-loop.mp4
- mountain-climbers ← fe61b213-fe56-5bd8-95bd-6f19a4d7e7ee/mountain-climbers-loop.mp4
- plank ← 4354699d-7889-5f1b-8728-21eac0a208b7/forearm-plank-loop.mp4
- pull-ups ← 8b9daf99-8811-52fa-8ddd-b9e061e1467b/tractions-loop.mp4
- push-ups ← d0a60862-2758-5912-b57a-b758cc61e3d7/pompes-loop.mp4
- reverse-lunges ← b1e2d7f3-97e6-515c-9a39-3b98ddf9cb3d/reverse-lunges-loop.mp4
- squats ← 1e30324d-b9df-51ee-b357-3c191e22f026/squat-loop-final.mp4

Vérifier les dimensions de chaque source avant conversion ; si une source n'est pas
16:9, l'adapter sans crop (pad/contain) pour sortir en 854×480 sans déformation.
Résultat attendu : 14 WebP 854×480, boucle infinie. Rapporter le poids total.

## 2. UI : cadre 16:9 partout

- src/style.css : .exercise-animation aspect-ratio 4/3 → 16/9.
- Vérifier player, détail exercice, tuiles bibliothèque : aucun crop, aucune
  déformation ; miniatures de liste petites mais non déformées (object-fit cover
  ou contain assumé, pas d'étirement).
- Player sur petit écran : la mise en page tient toujours (16:9 = moins de hauteur).
- Mettre à jour le commentaire 4:3 dans src/animations.tsx et les tests qui
  supposent l'ancien format ; ajouter un contrôle des dimensions 854×480 si pertinent.

## 3. Contrôle visuel avant release (nouvelle règle Gary, 30/12)

Outiller de façon rejouable dans tools/visual-check/ (script + README court) :
- Servir l'app buildée (ou dev) et capturer en viewport mobile 390×844,
  thèmes clair ET sombre.
- Semer un profil de test réaliste en localStorage (passer l'onboarding,
  données plausibles : planning, historique, programmes custom si simple).
- Écrans : Aujourd'hui ; Programme (Semaine, Calendrier, À venir, Historique) ;
  Bibliothèque (programmes, exercices, détail programme, détail exercice avec
  animation) ; préparation de séance ; player en séance avec animation ;
  statistiques ; réglages/profil.
- Captures finales dans tools/visual-check/shots/ (local ; ne pas les pousser
  dans le repo sauf si très léger — par défaut, .gitignore sur shots/).
- Relire chaque capture : crop/qualité d'image, placeholders, débordements,
  alignements, contrastes, libellés, chevauchements, boutons coupés.
  Corriger tout défaut évident, re-capturer les écrans corrigés.
- Écrire tools/visual-check/REPORT.md : écrans capturés, défauts trouvés et
  corrigés, ou « aucun défaut » écran par écran. Ce rapport fait foi pour la release.
- Outillage économique qui marche vraiment : Playwright/Chromium headless ou
  équivalent. Si l'installation bloque, documenter le blocage précisément et
  proposer l'alternative la moins coûteuse — ne pas contourner en brûlant des heures.

## 4. Version et périmètre

- Version 0.9.2-alpha.9, versionCode 16, synchronisée : package.json,
  package-lock.json, android/app/build.gradle.
- Rien d'autre : pas de nouvelle feature, pas de correctif d'audit supplémentaire.
- Ne pas régresser : correctifs C01/C02 (0.9.1), noms classiques, 3 onglets,
  mise à jour en ligne seulement, démarrage libre hors-ligne, pas de PackageInstaller.
- Tests verts (npm test) + build OK. Ne pas pousser, ne pas publier : Muse s'en charge
  après review des captures et du diff.
