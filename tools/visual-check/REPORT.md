# HYVOLT 0.9.4-alpha.9 · Contrôle du 30 décembre 2026

**versionCode 18 · 89 tests réussis dans 16 fichiers · Build web et synchronisation Capacitor réussis**

[Procédure](README.md) · [Script](check.mjs) · [Captures claires](shots/clair/) · [Captures sombres](shots/sombre/)

## Résultat

Les numéros de version concordent dans le manifeste npm, les deux entrées du verrou et Gradle. La suite `npm test` inclut les parcours React en français et anglais, la récupération des sauvegardes, le contrôle des mises à jour et la vérification Java des empreintes SHA-256. Les cinq nouveaux tests couvrent le second créneau, la pause, le week-end, la suppression avec recalcul de la progression, les bilans vides, les doublons et les cycles de quatre semaines.

`npm run sync` a exécuté `npm run build` (TypeScript et Vite) puis `cap sync android`. Après un premier refus d’écriture sur le manifeste Cordova généré, la copie et la mise à jour des plugins ont réussi. La comparaison des fichiers locaux confirme que les 14 WebP sont identiques dans les sources, le build et les ressources Android synchronisées. Les fichiers compilés de `dist/assets` et leur copie Android sont également identiques. Aucun APK assemblé, aucun essai sur appareil et aucune publication.

## Comparaison avec les deux maquettes

Chromium 158.0.8127.0 et Playwright Core 1.66.1, en émulation mobile tactile à Paris. Les deux références de 529 × 1 143 px ont été ramenées à 390 px de large pour la comparaison. Le script vérifie la position verticale et la hauteur des éléments ci-dessous avec une tolérance de 3 px. La lecture visuelle porte également sur les proportions, les contrastes et les retours à la ligne.

| Repère de la maquette | Haut en px CSS | Hauteur en px CSS |
| --- | ---: | ---: |
| Titre et historique | 24 | 44 |
| Programme actif | 80 | 132 |
| Semaine et Calendrier | 228 | 50 |
| Carte du mercredi | 422 | 151 |
| Commencer la séance | 510 | 48 |
| Barre des trois onglets | 767 | 77 |

Les marges latérales sont de 20 px. Le titre mesure 35 px, le nom du programme 27 px, les jours 14 px et le bouton de départ 16 px. Le rayon de la carte programme est de 22 px, celui de la carte du jour de 16 px. Les icônes des trois onglets restent celles de HYVOLT. En clair, le libellé du jour reste noir. Seuls l’étiquette et « Faite » emploient du texte vert.

Dans les captures de référence de l’application, l’ancre du planning est le 23 décembre. Le 30 décembre se trouve en deuxième semaine et un créneau sur trois est validé. Le second segment est donc rempli au tiers. Le lundi, le titre enregistré « Dos, hanches et fentes » prend deux lignes avec la durée. Le mercredi et le vendredi correspondent aux séances effectivement prévues. Les titres proviennent du catalogue et de l’historique.

| Vue | Clair | Sombre |
| --- | --- | --- |
| Référence Claude | [PNG](../../docs/samples/maquette-programme-claude-clair.png) | [PNG](../../docs/samples/maquette-programme-claude-sombre.png) |
| Semaine | [PNG](shots/clair/02-semaine.png) | [PNG](shots/sombre/02-semaine.png) |
| Plusieurs séances | [PNG](shots/clair/02d-multiple.png) | [PNG](shots/sombre/02d-multiple.png) |
| Calendrier | [PNG](shots/clair/03-calendrier.png) | [PNG](shots/sombre/03-calendrier.png) |
| Historique | [PNG](shots/clair/05-historique.png) | [PNG](shots/sombre/05-historique.png) |

## Accès et règles de calcul

- Les icônes de profil et de réglages restent dans Aujourd’hui. Les onglets Programme et Bibliothèque commencent par leur titre. Les sous-écrans ont un retour sous le titre à gauche. Pendant l’exercice, le chronomètre et Pause restent accessibles. Retour depuis la pause ou le bilan laisse la séance disponible sur Aujourd’hui.
- La carte du programme ouvre le sélecteur, le détail des séances, l’adaptation éventuelle et « Modifier mon rythme ». Le rythme reste accessible sous Calendrier et dans Réglages. Bibliothèque et Séance libre présentent les programmes directement, avec une étiquette de tendance. « Tout déplier » et « Tout replier » agissent sur les séances des programmes.
- Toucher la plage de dates pour avancer, reculer ou revenir à la semaine en cours. Une ligne ouvre le détail du jour. Le week-end groupé propose les deux dates. Si une séance est prévue ou réalisée, les deux jours restent distincts.
- La date ou le nom d’une séance du jour ouvre le détail. Chaque créneau restant dispose de son propre départ par la préparation habituelle. Aucun nouveau départ pendant une pause ou un bilan, ni sur une journée de repos ou entièrement terminée.
- L’icône Historique ouvre la liste depuis les deux vues. Ouvrir la date, déplier la séance, puis confirmer sa suppression. Le retour conserve la vue d’origine.
- La progression affichée suit des semaines du lundi au dimanche à partir de la semaine de départ du planning. Les segments précédents représentent le temps écoulé. Le segment actif compte les créneaux prévus validés une fois par date et identifiant, avec au moins une série, tous programmes planifiés compris. Les séances libres restent visibles sans augmenter ce compteur. La rotation des exercices reste indépendante de cet affichage.

## Défauts corrigés et relecture

- Une durée se coupait entre le nombre et « min ». L’espace est désormais insécable. Les noms longs peuvent passer à la ligne sans empiéter sur le statut.
- Les tons quasi noirs de la maquette tiraient légèrement sur le vert. Les neutres ont été corrigés en mode clair. Le fond de la carte du jour reste teinté volt.
- Les flèches du mois touchaient le sélecteur. Une marge de 16 px sépare les commandes. Le sélecteur de programme utilise toute la largeur disponible.
- L’année du détail du jour restait seule sur une ligne et le dernier caractère de « Sauvegarder » passait à la ligne. Le titre de date s’adapte à la largeur. Les boutons disposent de largeurs distinctes et s’empilent sur petit écran.
- Le message de pause débordait derrière la navigation à 360 px. La pause et le bilan ont maintenant chacun un libellé court.
- Les mesures de titre et de retour pouvaient tomber à deux instants différents de l’animation d’entrée. Le script attend sa fin avant de mesurer.

J’ai relu les 182 captures locales, 91 en clair et 91 en sombre. Le script a terminé sans erreur JavaScript, débordement horizontal, troncature du lecteur ni anomalie de format des images. Les séries 00 à 24 couvrent l’accueil, les dix étapes d’inscription, la création de circuit, les vues du programme, les détails, la bibliothèque, les réglages et leurs éditeurs, le profil, les statistiques, la préparation, le lecteur, la pause et le bilan. Les variantes incluent le passage à janvier 2027, l’anglais, la semaine vide, le week-end actif ou au repos, les séances multiples, la suppression et les écrans de 320 × 568 et 360 × 640 px.

## À vérifier sur téléphone

1. Tester les marges système, la taille du texte, la navigation gestuelle et le retour Android dans les sous-écrans, les listes et les fenêtres de confirmation.
2. Vérifier le mode Système natif au lancement, lors du changement de mode nuit et à la reprise. Vérifier aussi les deux thèmes forcés.
3. Tester le refus de la caméra, la galerie, une prise de vue portrait et paysage, le recadrage au doigt, l’annulation et la persistance après relance.
4. Tester en mode avion le démarrage, les animations WebP 16:9 dans la bibliothèque et le lecteur, les sons et les rappels. Sur appareil de test connecté, vérifier l’installation d’une mise à jour autorisée et la conservation des données.

Les captures et le navigateur local sont ignorés par Git. Le contrôle web ne démontre pas le fonctionnement des permissions, des notifications ou de l’installateur Android. La clé de signature de l’alpha reste publique, limite déjà documentée dans le [README](../../README.md).

## Fichiers de cette intervention

| Périmètre | Fichiers |
| --- | --- |
| Version et environnement | `package.json`, `package-lock.json`, `android/app/build.gradle`, `.gitignore` |
| Programme, historique et catalogue | `src/Planning.tsx`, `src/Week.tsx` (nouveau), `src/History.tsx`, `src/Library.tsx`, `src/programs.ts` |
| Navigation, préparation et apparence | `src/main.tsx`, `src/ui.tsx`, `src/Account.tsx`, `src/Settings.tsx`, `src/Setup.tsx`, `src/Extras.tsx`, `src/Player.tsx`, `src/style.css` |
| Tests | `src/alpha3.test.ts`, `src/alpha5.test.ts`, `src/alpha7.test.ts`, `src/journey.test.ts`, `src/planning.test.ts`, `src/week.test.ts` (nouveau) |
| Documentation et contrôle | `README.md`, `tools/visual-check/README.md`, `tools/visual-check/check.mjs`, `tools/visual-check/REPORT.md` |

Les modifications déjà indexées et les fichiers de cadrage préexistants sont conservés. Les sorties de compilation et de synchronisation sont locales. Pour reproduire ce contrôle dans cet environnement, le navigateur Chromium fourni par `@sparticuz/chromium@158.0.1` a servi après l’interruption du téléchargement Playwright.

```sh
export TMPDIR="$PWD/tools/visual-check/shots/runtime"
export CHROMIUM_PATH="$TMPDIR/chromium"
node tools/visual-check/check.mjs
```
