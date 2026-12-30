# Contrôle visuel mobile

Depuis la racine du dépôt, avec Node 22.12+ et les dépendances du projet installées, préparer Playwright une fois dans le dossier de l’outil.

```sh
npm install --prefix tools/visual-check --no-save --package-lock=false playwright-core@1.66.1
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.browser"
tools/visual-check/node_modules/.bin/playwright-core install chromium --only-shell
```

Si Chromium est déjà disponible, remplacer la commande d’installation du navigateur par la définition de `CHROMIUM_PATH` avec le chemin de l’exécutable. Relancer la commande `export PLAYWRIGHT_BROWSERS_PATH="$PWD/.browser"` dans chaque nouveau terminal si le navigateur a été installé dans le dépôt.

```sh
npm run build && node tools/visual-check/check.mjs
```

Le script sert `dist/` sur la boucle locale et ferme le serveur après le contrôle. Il crée un profil isolé par thème au 30 décembre 2026, avec planning, historique et circuit personnel. Il vérifie le décodage des 14 WebP, le format des images visibles, les débordements de page et du lecteur, le suivi du thème système, sa persistance, les couleurs en clair et le passage à janvier 2027.

Il contrôle la présence du logo uniquement sur Aujourd’hui, puis la position de Retour sous le titre à gauche des sous-écrans. Il confronte les coordonnées du Programme aux repères des deux maquettes à 390 px de largeur, vérifie le remplissage des quatre segments et teste les états repos, séances multiples, bilan, pause et séance faite. Il passe également en anglais puis avance au samedi 2 janvier.

Les noms commençant par `01`, `06`, `12` et `24` correspondent aux [quatre références](../../docs/samples/) de la 0.9.5. Le script contrôle le contraste des icônes et du texte sur les boutons volt, le fond du jour actif et le dégagement du dernier exercice au-dessus de « Nouvel exercice ». Il capture aussi les réglages et le bilan sur toute leur hauteur, les catégories repliées et filtrées, le bilan avec douleur et la fin normale simulée à partir du circuit en cours. Les versions compactes mesurent 320 px de large.

Pour le profil, le script extrait une image fixe de l’animation Pompes du dépôt. Il sélectionne ce fichier local, déplace le cadrage, change le zoom, vérifie la miniature JPEG puis annule un remplacement et retire la photo. Le parcours web utilise les champs de fichier. Le contrôle de l’appareil photo Android et des permissions sur téléphone est décrit dans [REPORT.md](REPORT.md).

Après une exécution réussie, relire les PNG de chaque dossier `shots/clair/` et `shots/sombre/` en vérifiant cadrage, netteté, icônes de remplacement, textes, contraste et commandes. Corriger les défauts, refaire les captures et actualiser `REPORT.md` manuellement. Git ignore les captures locales.
