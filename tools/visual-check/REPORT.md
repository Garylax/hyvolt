# HYVOLT 0.9.5-alpha.9 · Contrôle du 30 décembre 2026

**versionCode 19 · 92 tests réussis dans 16 fichiers · Build web et synchronisation Android réussis**

[Procédure](README.md) · [Script](check.mjs) · [Captures claires](shots/clair/) · [Captures sombres](shots/sombre/)

## Comparaison des écrans

Le tableau relie les quatre maquettes de 407 px aux captures de 390 px. Les vues longues montrent la totalité des réglages et du bilan. Les fichiers PNG sont locaux, dans le dossier ignoré par Git `tools/visual-check/shots/`.

| Écran | Référence | Clair | Sombre |
| --- | --- | --- | --- |
| Aujourd’hui | [Maquette 1](../../docs/samples/ecrans-corriges-1.png) | [Accueil](shots/clair/01-aujourdhui.png) | [Accueil](shots/sombre/01-aujourdhui.png) |
| Bibliothèque | [Maquette 2](../../docs/samples/ecrans-corriges-2.png) | [Exercices](shots/clair/06-exercices.png) | [Exercices](shots/sombre/06-exercices.png) |
| Réglages | [Maquette 3](../../docs/samples/ecrans-corriges-3.png) | [Page entière](shots/clair/12c-reglages-complets.png) | [Page entière](shots/sombre/12c-reglages-complets.png) |
| Bilan | [Maquette 4](../../docs/samples/ecrans-corriges-4.png) | [Séance écourtée](shots/clair/24c-bilan-complet.png) | [Séance écourtée](shots/sombre/24c-bilan-complet.png) |
| Bilan terminé | | [Fin normale](shots/clair/24e-terminee.png) | [Fin normale](shots/sombre/24e-terminee.png) |
| Programme | [Clair](../../docs/samples/maquette-programme-claude-clair.png) · [Sombre](../../docs/samples/maquette-programme-claude-sombre.png) | [Semaine](shots/clair/02-semaine.png) | [Semaine](shots/sombre/02-semaine.png) |

### Choix et écarts

- **Aujourd’hui** porte seul le cartouche. L’inscription conserve la langue et le thème. La séance affiche le lieu même s’il est unique. L’étiquette correspond à la tendance du programme. Un circuit personnel conserve son nom et sa zone, sans tendance fictive. La carte « Prochaine séance » des jours de repos est aussi accessible les jours actifs ou terminés si un créneau futur existe. Elle ouvre la date dans Programme. La pause et le bilan en attente restent prioritaires.
- **Bibliothèque** conserve les icônes HYVOLT, les deux vues et les trois filtres. Le matériel est sur la ligne de l’exercice et les muscles dans le titre de catégorie. Le compteur tient compte de la recherche et des filtres. Le catalogue de test propose huit exercices de poussée, dont quatre correspondent à « pompes ». Les exercices dépourvus de WebP conservent l’haltère. « Nouvel exercice » ouvre l’éditeur existant.
- **Réglages** conserve les quatre groupes, la sélection de langue, les trois thèmes, les interrupteurs, les éditeurs et la confirmation avant effacement. Le navigateur indique que les notifications sont réservées à Android. La version affichée provient du paquet npm.
- **Bilan** utilise l’état réel comme titre, avec Retour en dessous à gauche. « Reprendre la séance » apparaît uniquement pour un arrêt réversible et compatible avec les exclusions. Le temps, les cycles complets et les séries viennent du lecteur. Le premier cycle de la capture dure 05:47 pour six séries, contre 05:25 sur la maquette. La fin normale simulée donne trois cycles et dix-huit séries. L’adaptation, les records et les jours de repos utilisent les règles existantes. « Garder l’intensité » et « Valider l’adaptation » apparaissent en cas de changement proposé. Sinon, « Valider » termine le bilan.
- Les boutons pilule, les icônes et la navigation restent ceux de l’application. Aucun contrôle factice ni nouvelle fonction de maquette. Le titre d’état remplace le doublon « Mon bilan » et la coche décorative.

### Défauts corrigés et contrôles

Les premières lectures ont révélé une flèche ton sur ton dans le bouton sombre de préparation, un titre de catégorie renvoyant le seul mot « triceps » à la ligne, un séparateur isolé devant le nom de la séance et des jours sélectionnés gris dans Mon rythme. Les captures ont été refaites après correction. Les actions du bilan suivent maintenant le formulaire pour laisser l’adaptation, la fatigue et la douleur lisibles pendant le défilement.

Chromium 158.0.8127.0 avec Playwright Core 1.66.1, émulation mobile tactile à Paris, 390 × 844, 360 × 640 et 320 × 568 px. Les 204 PNG comprennent 102 vues par thème. La relecture visuelle a porté sur les quatre écrans, leurs variantes et les parcours principaux, dont Programme, calendrier, historique, profil, recadrage, statistiques, préparation, lecteur et pause.

Le script vérifie le logo, les retours alignés, le contraste sur volt, le défilement de la bibliothèque jusqu’au dernier exercice, les débordements, le décodage des 14 WebP 854 × 480 et leur affichage 16:9. Il contrôle également le mode Système du navigateur, sa persistance, le passage à janvier et la navigation en anglais. La vue Semaine conserve les six repères de la 0.9.4 à 3 px près, avec les quatre segments de progression et le jour actif teinté volt. Le calendrier marque aussi le jour courant en volt.

| Variante | Clair | Sombre |
| --- | --- | --- |
| Repos | [Accueil](shots/clair/01b-repos.png) | [Accueil](shots/sombre/01b-repos.png) |
| Plusieurs séances | [Accueil](shots/clair/01c-plusieurs-seances.png) | [Accueil](shots/sombre/01c-plusieurs-seances.png) |
| Recherche | [Pompes](shots/clair/06f-recherche.png) | [Pompes](shots/sombre/06f-recherche.png) |
| Fin de la liste | [Dernier exercice](shots/clair/06g-fin.png) | [Dernier exercice](shots/sombre/06g-fin.png) |
| Rythme | [Jours actifs](shots/clair/13d-rythme.png) | [Jours actifs](shots/sombre/13d-rythme.png) |
| Douleur et fatigue | [Bilan compact](shots/clair/24d-douleur-compact.png) | [Bilan compact](shots/sombre/24d-douleur-compact.png) |

## Vérifications techniques et limites

- `npm test` avec JDK 21 inclut la vérification Java des empreintes APK, les sauvegardes, les parcours React et les ponts natifs simulés. Les nouveaux tests vérifient l’actualisation de la prochaine séance après suppression, les réglages en anglais et la conservation du ressenti et de la fatigue sans changement d’intensité.
- `npm run build` vérifie TypeScript et compile avec Vite. Après un refus d’écriture sur le manifeste Cordova généré, `cap sync android` a réussi. Les ressources compilées concordent avec la copie Android. Les 14 WebP sont identiques dans les sources, le build et cette copie.
- Aucun assemblage d’APK, essai sur appareil, push ou publication. Sur téléphone, vérifier le retour Android, les marges système, la caméra et ses permissions, le suivi du thème natif, les rappels, les animations hors ligne et la mise à jour en ligne. La limite de signature de l’alpha est documentée dans le [README](../../README.md).
