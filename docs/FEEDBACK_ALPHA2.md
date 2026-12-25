# Retour alpha 0.2 de Gary (25/12/2026) — à intégrer en alpha 0.3

## DA / général
- Écrans trop vides/noirs, trop simplistes. Habillage de fond, texture, vie,
  dans l'esprit du premier prototype Muse. Logo HYVOLT légèrement incliné qui
  remonte sur l'accueil.
- Vert volt : intermédiaire entre l'ancien (trop fluo) et l'actuel (vert sale).
- Icônes et DA très aimées, garder.
- Alignements cohérents partout (gauche OU centre, une règle), boutons
  Suivant/Sauvegarder fixes en bas, toujours au même endroit.
- Supprimer la sélection bleue au tap (highlight), tap targets propres.
- « HYVOLT alpha » en bas des réglages : footer centré propre ou rien.
- Aucun menu déroulant système (select natif) : menus déroulants intégrés à
  l'app partout (langue, zone, etc.). Langue : libellé « Langue » + menu à
  côté listant les langues.
- Scroll wheels partout où c'est pertinent (âge, taille, poids, durées,
  calibration), pas d'inputs clavier. Calibration : roue horizontale type
  balance avec flèche sur la valeur, plus compacte. Gainage en minutes:secondes.
- Boutons durée : -5 -1 +1 +5. Repos : +5 s au lieu de +10 s.

## Onboarding
- Accueil moins vide (voir DA).
- Séances actuelles/semaine = 0 : ne pas demander la durée habituelle, passer
  automatiquement. Et ces questions (séances actuelles, durée habituelle)
  sont supprimées des réglages/profil : elles ne servent qu'à l'onboarding.
- Lieux : très bien. Icône par matériel. « Tout cocher » = petite case à
  cocher compacte, pas une barre pleine largeur. Boutons même endroit /
  différents endroits à taille égale 50/50. « Supprimer ce lieu » intégré à
  la DA.
- Rythme : description sous chaque mode (jours fixes / régulier /
  personnalisé), cartes moins vides. Régulier : intervalle saisi à la molette
  (« tous les X jours »), pas de menu déroulant 2-14. Régulier = même durée
  pour toutes les séances, pas de modification par occurrence.
- Personnalisé : affichage condensé et lisible, on voit tous les jours cochés
  d'un coup, pas de grosses boîtes.
- Sexe : homme/femme uniquement, retirer neutre.
- Calibration : « Je débute » doit être compris comme passer l'étape, et on
  doit pouvoir revenir en arrière après un clic par erreur.

## Réglages
- Trois catégories : Mon profil, Mes préférences, Mon programme,
  Mes notifications. « Modifier mon profil » sort de Mon programme.
- Notifications : proposées à la fin de l'onboarding. Heure de rappel unique
  (même heure tous les jours prévus), libellé clair. Rappels : bouton + pour
  ajouter un rappel, délai libre en minutes avant la séance, pas de nombre
  1/2/3 ni de délais imposés. Virer le texte incohérent sur les jours.
- Bouton « Vérifier les mises à jour » dans les paramètres : interroge les
  releases GitHub du dépôt Garylax/hyvolt, affiche si une version plus récente
  existe avec lien de téléchargement, message propre si rien ou si échec.

## Aujourd'hui / historique / calendrier
- Tap sur la série (flamme) → calendrier.
- Calendrier : grille/quadrillage léger, pas de grosses cases par jour.
  Pas de bouton « Aujourd'hui » dans le calendrier.
- Historique = liste des séances faites : date courte (25/12/26), heure,
  durée, nom du programme, ressenti. Chaque séance a un nom de programme.
  Tap sur un jour/séance → détail du jour.
- Récap séance : libellés partout (Temps, Programme, Ressenti...), pas de
  date en toutes lettres, pas de « variation d'intensité » incompréhensible.

## Préparation de séance
- Bouton « Éditer le programme » avec icône crayon, en bas du programme.
  Sauvegarder en bas, fixe.
- Échauffement/étirements : juste la case + temps, pas de description
  d'exercice. Hors du menu d'édition.
- Cartes d'édition espacées (padding/margin).
- Bug : retour depuis l'édition renvoie à Aujourd'hui au lieu de la séance.

## Séance en cours
- Phase en grand (Échauffement / Exercice : nom), objectif « ×8 » lisible
  (pas « 8× » perdu), pas de conseils/description pendant l'exercice.
- Exercice chronométré : décompte descendant au centre. Chrono global discret
  en secondaire. Cycle x/3, exercice x/5 : aimé, garder.
- « Ensuite : pompes » et « passer cet exercice » ne doivent pas se mélanger.
  Indication tap = icône doigt + libellé marquant.
- Transition de cycle marquée (écran/mention « Cycle 2 ») pour motiver.
- Fond vivant, pas écran noir vide (en attendant les illustrations).

## Fin de séance
- Écran friendly, récap avec stats (temps pris, etc.), icône/image.
- Ressenti 1 à 5 : très facile, facile, juste, dur, très dur.
- Douleur/blessure : interrupteur, zone affichée seulement si activé.
- Effet sur la prochaine séance affiché sous la difficulté, pas à l'autre
  bout de l'écran. Libellés pas collés aux pilules.

## Séance libre
- Vrai constructeur : pilule pointillée + pour ajouter un exercice (recherche
  + liste), nombre de cycles réglable, repos entre exercices et entre cycles
  réglables, sauvegarder le programme avec nom, durée, intensité, type/zone.
- Zone via menu intégré, pas le select système.

## Exercices
- Recherche avec bouton/loupe explicite. Fiche exercice au tap (description et
  conseils là, oui, + placeholder vidéo/image).
- Nouvel exercice : pas de « conseil » à la création, zone en menu déroulant
  intégré, matériel en cases à cocher triées alphabétiquement, libellé clair
  pour exercice chronométré + durée si chronométré, bouton retour.
- Liste : cartes un peu moins épaisses, « sans matériel » pas en gras sans
  raison. Conseils retirés des cartes.
