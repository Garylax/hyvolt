# Brief 0.9.3-alpha.9 (go Gary 30/12/2026)

Version : 0.9.3-alpha.9, versionCode 17, synchronisée package.json, package-lock.json, android/app/build.gradle.
Note : l'arbre contient un reste de build test (version « -test », --accent light déjà en volt) : repartir proprement de l'état actuel, ne rien perdre des versions 0.8→0.9.2 non commitées localement (le dépôt distant est à jour via gh_push).

## 1. DA light mode (décisions Gary 30/12, voir FEEDBACK_ALPHA8.md)
- Mode clair : texte et icônes en noir. AUCUN vert texte alternatif (ni olive #425500, ni autre) : le volt #c1ed32 ne sert qu'en fonds de boutons/sélections et sur surfaces noires.
- Pastille Série claire en light. CORRECTION Gary 30/12 au soir : « Corrige aussi le fond noir sur l'entrainement du jour et la meme pour le suivi des serie » — la carte entraînement du jour passe AUSSI en fond clair en mode clair (plus de carte noire assumée), texte noir, volt uniquement en fonds de boutons/sélections. En mode sombre, ces éléments restent sombres.
- Audit complet clair écran par écran : aucun élément oublié en sombre (hors logo cartouche), aucun gros bloc noir sur l'accueil clair, aucun texte/icône vert ou olive sur fond clair. Chercher les couleurs en dur dans style.css et les composants.
- Logo : cartouche noir arrondi, logo dark dedans (HY blanc, V volt, OLT blanc), ensemble penché en angle comme un sticker (rotation ~-4°, maquette docs/samples/light-cartouche-logo-angle.jpg), position FIXE identique sur toute l'app (actuellement il se balade gauche/droite selon les écrans), un peu plus petit qu'actuellement. Mode sombre : rendu cohérent, même position et même taille dans les deux thèmes.

## 2. Retirer « À venir »
- Retirer le segment « À venir » de l'onglet Programme. Vérifier qu'aucune fonction/info n'est perdue (Semaine et Calendrier couvrent). Mettre à jour les tests concernés.

## 3. Photo de profil
- Boutons « Changer la photo » / « Retirer la photo » plus discrets.
- Recadrage avant enregistrement : cadrage carré/cercle, zoom et déplacement, validation/annulation.
- Prise de photo directe avec l'appareil : plugin Capacitor Camera (@capacitor/camera) ou équivalent propre, permission caméra, repli galerie si refus. 100 % local.
- Penser au cas web (contrôle visuel) : repli input file si caméra native absente.

## 4. Mode Système
- Gary croit que le mode « Système » ne suit pas le téléphone. Diagnostiquer la cause réelle (prefers-color-scheme WebView Android, thème natif AppCompat DayNight, configChanges uiMode déjà présent) et corriger pour suivre le réglage du téléphone, y compris changement en cours d'utilisation si possible. Solution native propre si nécessaire (plugin Capacitor maison minimal ou lecture uiMode côté Android exposée au JS). Pas de bricolage silencieux : documenter le diagnostic dans le rapport.

## Contraintes
- Ne pas régresser : C01/C02 (0.9.1), animations WebP 16:9 (0.9.2), noms classiques, 3 onglets, mise à jour en ligne seulement, démarrage libre hors-ligne, pas de PackageInstaller.
- Tests : ajouter/adapter les tests des zones touchées, suite complète verte, build OK.
- Contrôle visuel : tools/visual-check/ — captures clair ET sombre de tous les écrans principaux et états modifiés (logo sur chaque écran, profil boutons/recadrage, Programme sans « À venir », réglages thème). Le script doit passer ; laisser les captures à relire.
- Ne pas pousser sur GitHub, ne pas publier : livraison locale, Muse review puis push.
