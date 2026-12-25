# Retour alpha 0.3 de Gary (26/12/2026) — alpha 0.4

Globalement très positif : DA, fond, icônes, scroll wheels, vert, calendrier,
historique, lieux/matériel, rythme. On peaufine.

## Transitions / navigation
- Transition légère entre écrans (accueil → objectif, etc.), fluidité.
- Bouton retour Android : revenir à l'écran précédent, ne pas quitter l'app.
- Flèche retour toujours à gauche avec libellé « Retour » (fiche exercice,
  nouvel exercice). Icône flèche moins épaisse/brute, cohérente avec le reste.
  Cases un peu moins carrées. Bouton retour vs Continuer : tailles cohérentes.

## Sélecteurs
- Un seul style de sélecteur réutilisé partout : roue horizontale avec petit
  triangle vert pointant la valeur sélectionnée (âge, taille, poids comme la
  calibration). Retirer les ticks/libellés redondants sous la roue.
- Grandes valeurs : roue + boutons +1/+5. Valeurs moyennes : roue horizontale.
- Gainage : boutons +30 s (pas +1 min).
- Heure de séance : cohérence avec le reste (roue), pas heures/minutes séparées
  dans un style différent.
- Menus déroulants : liste qui apparaît dans la largeur de la pilule d'origine,
  pas un bloc qui se déplie en dessous (objectif, langue, lieu par jour).

## Onboarding / calibration
- Personnalisé : le sélecteur de durée s'ouvre au-dessus du jour cliqué
  (pas en dessous), en écartant les jours.
- Calibration : espace entre « Je débute » et les valeurs ; expliquer
  clairement que ce sont les maximums (titre « Tes maximums »).
- Recalibration suggérée tous les mois (rappel + explication : met à jour les
  programmes, montre la progression).
- Notifications : le pop-up d'autorisation au moment où on active le switch,
  pas après « Créer mon programme ».
- Rappels : icône édition visible sur chaque rappel existant (call to action),
  pas de tri automatique imposé.

## Profil / réglages
- Zones à éviter → « Ajouter une blessure » avec durée de repos pour la
  blessure (le muscle est laissé tranquille pendant ce temps).
- Confirmation avant suppression d'un lieu (important, long à refaire).
- Vérification des mises à jour automatique à l'ouverture de l'app, pop-up si
  nouvelle version (en plus du bouton manuel, qui marche).

## Programme / semaine
- Jour actuel surligné : déjà fait, garder.
- Un seul lieu : ne pas afficher le nom du lieu sur les séances.
- Tap sur un jour : séance du jour affichée en dessous, boutons modifier /
  ajouter / supprimer une séance ce jour-là. Pas de redirection vers
  Aujourd'hui au tap sur aujourd'hui.
- Nouvel onglet bas « Mes séances » : historique + stats (temps cumulé
  semaine/mois/année, meilleurs temps par programme).
- Icône profil en haut à droite (en plus des paramètres) : page profil avec
  les stats.

## Calendrier / historique
- Bascule calendrier/liste : pilule switch gauche-droite type homme/femme,
  pas trois petits points.

## Exercices
- Filtres sous la barre de recherche, plus compacts.
- Bouton + avec libellé (nouvel exercice).
- Bouton « Réinitialiser complètement » dans les paramètres : efface profil,
  programme, historique, repart de zéro (confirmation avant).
