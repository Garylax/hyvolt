# Brief 0.9.4-alpha.9 (versionCode 18) — go Gary 30/12/2026

Lire docs/FEEDBACK_ALPHA8.md en entier. Maquette Programme validée (« maquette parfaite », Claude) : docs/samples/maquette-programme-claude-clair.png et maquette-programme-claude-sombre.png. L'onglet Programme doit leur ressembler fidèlement (structure, proportions, espacements, tailles de texte mesurées, arrondis), clair et sombre. Exception : garder NOS icônes de barre du bas, pas celles de la maquette.

## 1. Onglet Programme refait de zéro comme la maquette
- Titre « Programme » en haut à gauche, icône historique en haut à droite dans un cercle, plus de logo dans cet onglet.
- Carte programme actif : étiquette thème (ex. « Polyvalent »), nom du programme, « Semaine 2 sur 4, 1 séance faite sur 3 » (valeurs réelles), progression 4 segments, un par semaine, remplissage partiel de la semaine en cours selon séances faites.
- Sélecteur Semaine / Calendrier, actif en volt comme la maquette.
- Plage de dates de la semaine affichée, jours compacts (Lun. 28, Mar. 29…), contenu et durée, statut « ✓ Faite » ou « Repos » en texte discret, pas de faux boutons/badges.
- Carte « Aujourd'hui, mercredi 30 » mise en avant teinte volt (pas grise désactivée), contenu, durée, bouton « Commencer la séance » qui lance vraiment la séance du jour (même parcours que l'accueil, préparation incluse si c'est le parcours actuel). Si aucune séance aujourd'hui, carte adaptée proprement (repos / prochaine séance), jamais de bouton mort.
- Week-end groupé « 2 et 3 · Repos le week-end » quand samedi et dimanche sont en repos ; sinon jours normaux.
- Plusieurs séances le même jour : toutes visibles/accessibles sans casser la maquette.
- Aucune fonction perdue : modification du planning, plusieurs séances par jour, préparer une séance, détail d'un jour, historique avec suppression (via icône), calendrier complet. Tout accès retiré visuellement doit rester atteignable proprement ; lister les arbitrages dans ton rapport.
- Hiérarchie aplatie : thème en étiquette seulement, noms de phases (Découverte/Volume/Densité/Récupération) cachés partout où l'utilisateur les voyait, progression semaine simple. Deux niveaux : programme / séances.
- Textes FR/EN comme le reste de l'app.

## 2. Navigation générale
- Logo cartouche noir penché réservé à l'accueil Aujourd'hui et à l'onboarding. Retiré de tous les menus/écrans intérieurs.
- Menus et sous-écrans : titre de l'écran à la place du logo (haut gauche), bouton retour EN DESSOUS du titre, à gauche. Plus jamais de retour à droite. Appliquer partout de façon cohérente (profil, réglages, bibliothèque détail, historique, calendrier détail, création custom, etc.), vérifier écran par écran.
- Onglets principaux sans retour : titre seul en haut (Programme comme maquette ; Bibliothèque idem). Accueil : logo cartouche comme en 0.9.3.

## 3. Version et non-régressions
- Version 0.9.4-alpha.9, versionCode 18, synchronisée package.json, package-lock.json, android/app/build.gradle.
- Ne pas régresser : DA light mono 0.9.3 (texte/icônes noirs en clair, volt en fonds et sur noir, aucun vert texte ; étiquette thème et « ✓ Faite » de la maquette sont les seuls accents verts, en teinte lisible), carte du jour et Série claires en light, photo profil caméra/galerie/recadrage, mode Système natif, correctifs C01/C02, animations WebP 16:9, mise à jour en ligne seulement, démarrage libre hors-ligne, pas de PackageInstaller, 3 onglets, noms classiques.
- Tests : adapter/ajouter les tests des parcours modifiés, suite complète verte. Build OK.

## 4. Contrôle visuel (obligatoire avant release)
- Utiliser/étendre tools/visual-check/ : captures mobile clair ET sombre de tous les écrans principaux et états modifiés (Programme semaine + calendrier + historique, comparé à la maquette Claude ; navigation titre/retour sur chaque sous-écran ; accueil avec logo ; bibliothèque ; profil ; réglages).
- Relire les captures toi-même : padding, jour actif pas gris, débordements, alignements, tailles de texte, logo absent des menus, retour sous le titre à gauche partout. Corriger et recapturer jusqu'à propre.
- Captures locales non poussées (gitignore déjà en place, vérifier).

Rapport final : fichiers touchés, tests, arbitrages d'accès, défauts visuels trouvés/corrigés, ce qui reste à valider sur téléphone. Ne pas pousser, ne pas publier : Muse s'en charge après relecture.
