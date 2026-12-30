# Contrôle visuel Hyvolt 0.9.2-alpha.9

**30 décembre 2026 · versionCode 16 · 48 captures relues après corrections**

Le contrôle porte sur le build Vite local dans Chromium headless 159.0.8154.112, avec Playwright Core 1.66.1 en émulation mobile tactile. Il couvre les thèmes clair et sombre en français. Aucun défaut bloquant observé sur les vues contrôlées. Le rendu sur le téléphone de Gary reste à confirmer sur appareil.

Le profil de test comporte deux lieux, trois séances par semaine, onze séances passées, une séance manquée et un circuit personnel. La séance du jour commence par des pompes. Pour voir le bandeau du deuxième cycle, le script reprend la séance enregistrée au début de ce cycle.

## Relecture des captures

Chaque numéro désigne un PNG dans [shots/clair/](shots/clair/) et son équivalent dans [shots/sombre/](shots/sombre/). Les conclusions valent pour les deux thèmes. Les vues sont en 390×844, sauf les deux derniers contrôles du lecteur. Les captures complémentaires montrent les commandes accessibles après défilement.

| PNG | Écran | Observation et résultat final |
| --- | --- | --- |
| 01 | Aujourd’hui | Accord corrigé de « 0 jours » en « 0 jour ». Carte et trois onglets lisibles. |
| 02, 02b | Programme · Semaine | Aucun défaut. Jour courant, sept lignes et commandes de fin de page lisibles. |
| 03 | Programme · Calendrier | Aucun défaut. Les symboles des trois états correspondent à la légende. |
| 04 | Programme · À venir | Aucun défaut. Les intitulés longs passent sur deux lignes sans toucher les chevrons. |
| 05 | Programme · Historique déplié | Aucun défaut. Date, durée et ressenti restent séparés. |
| 06 | Bibliothèque · Exercices en liste | Ancien cadre carré remplacé par des miniatures 64×36. Contraste du texte « Rechercher » renforcé dans les deux thèmes. L’haltère de Pompes inclinées est attendu, cet exercice n’a pas de clip. |
| 07 | Bibliothèque · Grille | Suppression de la hauteur de 44 px héritée de la liste. Images en 16:9 alignées en haut, même quand un nom occupe deux lignes. Même correction sur « Rechercher ». |
| 08 | Fiche Pompes | Ancien recadrage corrigé. Tête, mains et pieds visibles, image nette dans toute la largeur utile. |
| 09 | Fiche Pompes serrées | La source 4:3 tient entière entre deux marges latérales gris foncé. Aucun étirement. |
| 10 | Bibliothèque · Programmes | Aucun défaut. Circuit personnel et catégories distincts, noms classiques lisibles. |
| 11 | Détail Cardio-training | Aucun défaut. Trois variantes, consigne et bouton Préparer visibles. |
| 12 | Réglages · Préférences | Aucun défaut. Thème actif identifiable et libellés lisibles. |
| 13 | Réglages · Suite | Aucun défaut. Programme, rappels, mise à jour, version et réinitialisation accessibles. |
| 14 | Mon profil | Aucun défaut. L’avatar générique est attendu sans photo. Maximums et unités alignés. |
| 15 | Statistiques · Résumé mensuel | Aucun défaut. Les durées restent alignées à droite des noms sur deux lignes. |
| 16 | Statistiques · Graphe mensuel | Aucun défaut. Axes, unités et cinq périodes lisibles sur les deux courbes. |
| 17 | Préparation · Durée | Aucun défaut. Valeur sélectionnée, lieu, phases et bouton Suivant lisibles. |
| 18 | Préparation · Douleur | Aucun défaut. Choix actif et commande de poursuite visibles. |
| 19, 19b | Préparation · Récapitulatif | Aucun défaut. Les six exercices, les repos et l’édition restent accessibles au-dessus de Commencer après défilement. |
| 20 | Lecteur · Pompes | Cadre 16:9 corrigé. Corps entier visible, compteurs, validation et exercice suivant distincts. |
| 21 | Lecteur · 320×568 | Aucun défaut après correction. Animation entière, pause, validation et bouton Passer visibles sans défilement. |
| 22 | Lecteur · 360×640, cycle 2 | Avec le bandeau, le cadre pouvait perdre de la hauteur tout en gardant sa largeur. Il se réduit désormais proportionnellement et reste centré. Aucune commande coupée. |

## Médias et vérifications

- Les 14 sources ont été sondées avant conversion. Huit MP4 sont en 1280×720. Les six MP4 en 960×720 (`calf-raises`, `close-grip-push-ups`, `crunch`, `dead-bug`, `glute-bridge`, `high-knees`) sont réduits à 640×480 puis complétés latéralement en gris `#2a2a2a`.
- Les 14 WebP font 854×480, soit **4 942 022 octets** au total. Conversion à 12 images/s, débruitage hqdn3d, mise à l’échelle Lanczos, qualité 85 et boucle infinie. Pour la planche quasi immobile, l’encodeur regroupe les images identiques en neuf trames sur environ six secondes.
- Le fichier Pompes est identique à `docs/samples/push-ups-v2.webp`. Les 14 WebP sont identiques dans `public/animations/` et `dist/animations/`. Contrôle du décodage dans Chromium et vérification visuelle du cadrage des 14 mouvements.
- Le [script de capture](check.mjs) a terminé sans erreur JavaScript, débordement horizontal, troncature du lecteur ni anomalie de ratio détectée. [Procédure de reproduction](README.md).
- `npm test` a réussi avec 78 tests dans 14 fichiers. `npm run build` a réussi avec TypeScript et Vite. Aucun APK produit et aucune publication effectuée.
