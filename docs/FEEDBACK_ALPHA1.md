# HYVOLT — Retour alpha 1 de Gary (25/12/2026, vocal ~20 min)

> Transcription synthétisée en tâches. À valider par Gary avant envoi à Codex.
> Positif à conserver : logo et V, DA globale, icônes, police, bascule FR/EN,
> clair/sombre, écran Aujourd'hui, ajout d'exercice personnalisé.

## Onboarding

- [ ] Page d'accueil HYVOLT avant le questionnaire : logo, phrase d'accroche,
      bouton « Commencer », puis seulement l'objectif.
- [ ] Durées : scroll wheel (molette) au lieu du gros champ ; corriger le bug
      responsive « min » coupé en deux lignes.
- [ ] Matériel : d'abord « je m'entraîne toujours au même endroit / à
      différents endroits ». Si différents : ajouter des lieux, chacun avec son
      matériel. Page « Matériel à disposition » : liste complète à cocher, avec
      « tout cocher / tout décocher » en haut. Pas d'ajout de matériel libre.
- [ ] Rythme : choix du mode d'abord — jours fixes (lun/mer/ven), rythme
      régulier (tous les 2 jours, tous les 3 jours…), ou personnalisé (chaque
      jour de la semaine oui/non + durée). Fini le cochage jour par jour par défaut.
- [ ] Retirer « autre sport / cardio » du rythme : le rythme ne concerne que
      les séances HYVOLT. Question séparée ensuite : sports pratiqués hors
      HYVOLT, placés dans un agenda (ex. badminton le mercredi).
- [ ] Niveau : supprimer l'auto-évaluation débutant/intermédiaire/avancé
      (subjective, fausse). Remplacée par une page « Calibration de mon niveau »
      en fin d'onboarding : valeurs maximales par exercice (pompes, tractions…),
      saisie à la molette, petite phrase « pensez à vous échauffer » en haut,
      pas d'échauffement guidé dans l'app.
- [ ] Sexe : pas de menu déroulant système. Switch 3 positions
      homme / neutre / femme avec icône qui change selon la position.
- [ ] Contraste du vert volt en mode clair : trop fluo, ajuster la teinte
      claire (Gary reste en sombre, mais le clair doit être propre).

## Réglages

- [ ] Langue : menu déroulant intégré à l'app listant les langues, pas un
      interrupteur FR/EN.
- [ ] Thème : choix clair / sombre / système, dans cet ordre logique.
- [ ] « Modifier mon profil et mes lieux » ne doit pas relancer tout le
      questionnaire : écrans d'édition dédiés.
- [ ] Notifications : interrupteur oui/non « me rappeler mes séances », puis
      délai avant séance (15 min, 30 min, 1 h…) et nombre de rappels (1 à 3).

## Navigation et écrans

- [ ] L'app s'ouvre sur Aujourd'hui (écran principal), pas sur Programme.
- [ ] Illustrations d'exercices : supprimer les dessins vectoriels actuels,
      placeholder sobre en attendant les illustrations de Gary. Mieux rien que ça.
- [ ] Série de jours (streak) sur Aujourd'hui : nombre de jours + flamme,
      façon Duolingo.
- [ ] Programme : vue semaine + bascule calendrier avec tout le prévu
      (à discuter, Gary demande l'avis de Muse).
- [ ] Historique : renommer/clarifier, écran à refaire proprement.
- [ ] Cohérence des arrondis de boutons partout (même valeur).
- [ ] « Séance enregistrée » ne veut rien dire : libellés clairs
      (« Séance terminée », etc.). Clarifier toute la zone fin de séance /
      reprendre plus tard / adaptation.
- [ ] Exercices : barre de recherche + filtres matériel et zone.

## Préparation de séance (flux en étapes)

- [ ] « Préparer ma séance » = parcours en étapes avec Suivant :
      1. Durée de la séance (défaut = durée prévue, modifiable +/- ; si
         modifiée : chiffre en couleur secondaire + flèche reset à côté).
      2. Douleur aujourd'hui oui/non.
      3. Programme : liste des exercices et valeurs ; bouton « Éditer le
         programme », puis tap sur un exercice → liste des remplaçants
         suggérés pour cet exercice.
- [ ] Fusionner « j'ai plus ou moins de temps » dans ce flux, plus d'écran séparé.
- [ ] Aperçu programme : ne pas répéter les cycles en liste interminable ;
      afficher le cycle une fois avec « ×3 ».

## Séance en cours

- [ ] Supprimer le mode Tabata : programmes structurés uniquement.
- [ ] Chrono qui compte vers le haut dès l'arrivée sur l'exercice
      (1, 2, 3…), objectif en répétitions affiché en gros (ex. 12 pompes),
      tap n'importe où sur l'écran pour passer au suivant. Pas de bouton
      « passer à l'exercice suivant », juste une petite indication.
- [ ] Supprimer la saisie/correction des répétitions faites pendant et après
      la séance : aucun remplissage pendant le sport.
- [ ] Bouton « Passer » sur l'échauffement (et les étirements).
- [ ] Progression : pilules par cycle en haut (3 cycles = 3 pilules qui se
      remplissent), compteur d'exercices dans le cycle en cours. Virer
      « 1/69 » et le temps restant affiché ici.
- [ ] Corriger le mini-scroll interne de l'écran séance ; info moins
      succincte, hiérarchie claire (exercice en gros, chrono lisible).
- [ ] « Arrêter et faire le bilan » : confirmation avec retour possible,
      pas de coupure directe sans retour.
- [ ] Repos : +10 s et passer fonctionnent, conserver.

## Questions ouvertes pour Gary

1. Calibration : quels exercices tester (pompes, tractions, squats, gainage
   en secondes ?) et tous optionnels ?
2. Rythme régulier : la durée de séance est-elle la même à chaque fois, ou
   modifiable par occurrence ?
3. Sports hors HYVOLT : ils comptent dans la série de jours (streak) ou pas ?
4. Programme : semaine + calendrier, les deux, ou calendrier seulement ?
5. Ordre de priorité : tout d'un coup en alpha 2, ou d'abord séance +
   onboarding, le reste ensuite ?

## Décisions de Gary (25/12/2026, second vocal) — tout pour l'alpha 0.2

- Liste validée point par point. Tout est modifié d'un coup pour l'alpha 0.2.
- Lieux : nom du lieu à remplir dans tous les cas, même avec un seul lieu.
- Sports hors HYVOLT : supprimés du périmètre, l'app ne demande rien là-dessus.
  La série de jours ne compte que les séances HYVOLT.
- Calibration : par exercice, bouton « je ne sais pas » qui grise la case.
  Exercices testés proposés par Muse : pompes (max), tractions (max, si barre),
  squats (max), gainage (secondes). Si tout est « je ne sais pas » : programme
  de départ prudent déduit de l'objectif et de la fréquence actuelle, ajusté
  par les ressentis de fin de séance. Personne n'est bloqué.
- Rythme régulier : durée modifiable par occurrence.
- Programme : « Ma semaine » (programme prévu) + calendrier d'historique avec
  case cochée quand la séance est faite, croix pointillée quand manquée, et la
  série en cours. Libellés possessifs partout : Ma semaine, Mon programme,
  Mes exercices.
- Exercices : barre de recherche + icône filtre (matériel et zone cachés par
  défaut, affichés au tap), bascule affichage liste / grille.
- Réglages : menu paramètres organisé et propre, boutons cohérents.
  Notifications : interrupteur « me rappeler mes séances » + écran
  « Modifier mes rappels ».
- Séance : compte à rebours 3-2-1 avant le départ. Tap au centre pour valider
  l'exercice, petit « passer cet exercice » discret en bas (ne doit pas
  inciter à passer). Pilules de cycle : remplissage fluide (choix Muse).
  Écran plein, aucun scroll. Menu arrêt : reprendre / abandonner-annuler la
  séance / arrêter et faire le bilan, avec retour possible.
- Avis Muse demandés par Gary : scroll wheel oui pour durées et max
  (rapide, tactile, précis par pas) plutôt que saisie clavier ; switch
  homme/neutre/femme oui, dans la DA si icônes sobres et animation nette.
- Calibration, précision Gary : un bouton unique « Je débute » en haut de la page, qui saute toute la calibration d'un coup.
  Pas question de cocher « je ne sais pas » exercice par exercice quand on
  débute complètement. Le « je ne sais pas » par exercice reste pour les
  cas partiels (ex. jamais testé les tractions).
