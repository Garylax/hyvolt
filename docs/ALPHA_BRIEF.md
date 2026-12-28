# HYVOLT — Brief Alpha (première version testable)

> Synthèse des annotations de Gary dans DECISIONS.md (25/12/2026).
> Objectif : une alpha utilisable pour tester 1 à 3 séances, pas une V1 parfaite.
> Features basiques mais fonctionnelles. Ne pas sur-investir : Gary fera un gros
> retour avant la Beta. Versioning : Alpha → Beta → Pre-release 0.1 → 1.0.

## Produit

- App de fitness uniquement (pas de course, pas de nutrition, pas de social,
  pas de coach IA en V1). Programmes généraux d'abord, ciblage fin plus tard.
- Pour Gary seul au départ, mais conçue pour n'importe quel workflow, pas
  autour du sien.
- But : installer une vraie routine. L'app cadre : séances planifiées dans la
  semaine, notification, aucun choix d'exercices à faire soi-même.
- Pompes/tractions quotidiennes du matin : indépendantes, hors app.

## Plateforme et technique

- APK Android uniquement, 100 % local, sans compte, hors-ligne.
- Stack : React + Vite + TypeScript, Capacitor pour l'APK Android.
- Données en localStorage (structure versionnée, exportable plus tard).
- Français et anglais (bascule dans les réglages). Mode clair et sombre.
- DA noir/volt du prototype (voir DESIGN_SYSTEM.md), simplicité radicale.
- 3 onglets : Aujourd'hui, Programme, Exercices. Réglages via l'en-tête.

## Onboarding (complet et précis, une question par écran)

1. Objectif général : polyvalence, muscle, endurance, remise en forme.
2. Rythme actuel : séances par semaine, durée habituelle.
3. Rythme visé : jours d'entraînement et durée cible par jour (ex. 10 min
   lundi, 30 min mercredi). La durée choisie est un plafond strict : une
   séance de 10 minutes ne dépasse jamais 10 minutes.
4. Lieux d'entraînement prédéfinis et personnalisables : maison (haltères,
   table…), salle complète, poids du corps seul, lieu personnalisé avec liste
   de matériel cochée par l'utilisateur.
5. Niveau : déclaratif, plus séance test optionnelle (échauffement court puis
   maximum de pompes d'affilée jusqu'à l'échec, résultat saisi ; déclaratif
   si la personne ne peut pas faire le test).
6. Limitations/douleurs : zones à éviter.
7. Données perso optionnelles : âge, taille, poids, sexe. Minimum utile.

## Programme et séances

- Génération par règles déterministes (pas d'IA) : respecte jours, durées
  plafond, matériel du lieu choisi, limitations, niveau.
- Bouton « j'ai plus / moins de temps que prévu » le jour même : la séance
  s'ajuste sans dépasser la nouvelle durée.
- Séances existantes de l'utilisateur intégrables au planning (ex. mercredi
  badminton = cardio déjà fait, le programme en tient compte simplement).
- Séance libre hors programme : durée, zone, intensité.
- Échauffement et étirements optionnels, inclus dans la durée totale.
- Repos adaptés au niveau et au type de séance ; boutons « passer » et
  « +10 s » pendant le repos.
- Bouton « remplacer » un exercice (basique en alpha).
- Progression et adaptation : au développeur de proposer des règles simples
  et lisibles (répétitions, variantes, repos), ajustées par les retours de
  fin de séance. En cas d'échec : l'app propose d'adapter, l'utilisateur valide.

## Séance en cours

- Exercice en répétitions : tap pour passer au suivant.
- Tabata / exercices au temps : enchaînement automatique au chrono.
- Répétitions réellement faites : estimation pré-remplie, correction par
  scroll wheel.
- Pause libre, reprise plus tard dans la journée (état persisté).
- Sound design simple (bips WebAudio), vibration, écran maintenu allumé.
- Avant/après séance : check douleur/blessure. Fin de séance : ressenti
  (difficulté, fatigue, douleur) qui adapte les séances suivantes.

## Exercices

- Bibliothèque des exercices les plus courants en salle et au poids du corps
  (~40 en alpha), filtrés par matériel.
- Image explicative simple (illustration/SVG sobre, aucun asset externe) +
  une phrase de conseil si besoin.
- Exercices personnalisés créables par l'utilisateur.
- Zones : poussée, tirage, jambes, gainage, cardio, mobilité (taxonomie
  simple, expliquée dans l'UI par des libellés clairs).

## Notifications

- Rappel de séance configurable (heure, jours), via les notifications locales
  Capacitor quand l'app est packagée en APK ; dégradation propre en web.

## Hors périmètre alpha

Coach IA, course à pied, nutrition, social, compte, backend, intégrations
(Strava, Health Connect, agenda), statistiques avancées, gamification.

## Critères d'acceptation alpha

- `npm run build` passe, tests unitaires du générateur verts (plafond de
  durée jamais dépassé, filtrage matériel respecté).
- Parcours complet testable : onboarding → programme de la semaine → séance
  du jour jouée de bout en bout → retour de fin de séance → historique.
- README : lancer en dev, builder, packager l'APK avec Capacitor.

## Règle de chantier (Gary, 25/12/2026)

Si une question se pose pendant le développement, ou si un outil externe
serait utile (ex. Claude Design), Muse met en pause et demande à Gary avant
de continuer ou d'utiliser l'outil.

## Quota (Gary, 25/12/2026)

Gary ne veut pas que Muse brûle ses tokens sur des contournements. Pour les
prochains builds APK : réutiliser le script de build manuel existant
(~/workspace/.hyvolt-apk-build/build.sh, keystore debug conservé) plutôt que
ré-itérer à la main, ou passer par GitHub Actions si le fichier workflow est
ajouté au dépôt. Préférer Codex et les scripts rejouables à l'itération Muse.

## Autonomie (Gary, 25/12/2026)

Demander moins, agir plus. Muse tranche seul les détails d'implémentation et
les choix réversibles. Pause et question uniquement si : outil externe nouveau,
coût quota significatif, ou direction produit ambiguë qui changerait le résultat.

## État au 25/12/2026 au soir

- Alpha 0.2 testée par Gary, retour complet dans FEEDBACK_ALPHA2.md.
- Alpha 0.3 codée par Codex (effort high), 21/21 tests, poussée sur GitHub,
  release alpha-20261225-2243 publiée par GitHub Actions.
- Chaîne de livraison : push snapshot Muse (sans .github/workflows, que Gary
  maintient) → workflow tarball (dépôt sha256, checkout impossible) →
  release APK signée à l’époque via un secret GitHub Actions. Depuis la version
  0.6.3-alpha.6, Gradle utilise directement `android/debug.keystore`.
- Bouton « Vérifier les mises à jour » ajouté en 0.3 (releases GitHub).
- En attente : retour de Gary sur l'alpha 0.3.
