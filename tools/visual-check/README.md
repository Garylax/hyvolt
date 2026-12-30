# Contrôle visuel mobile

Depuis la racine du dépôt, avec Node 22.12+ et les dépendances du projet installées, préparer Playwright une fois dans le dossier de l’outil.

```sh
npm install --prefix tools/visual-check --no-save --package-lock=false playwright-core@1.66.1
tools/visual-check/node_modules/.bin/playwright-core install chromium --only-shell
```

Si Chromium est déjà disponible, remplacer la seconde commande par `export CHROMIUM_PATH=/chemin/vers/chromium`. Sur le poste de contrôle Hyvolt x86-64, le cache existant permet de sauter **les deux** commandes d’installation.

```sh
export NODE_PATH="$HOME/.cache/hyvolt-071/browser/node_modules"
export CHROMIUM_PATH="$HOME/.cache/hyvolt-071/browser/chrome-headless-shell-linux64/chrome-headless-shell"
```

Pour chaque contrôle, reconstruire puis lancer la capture.

```sh
npm run build && node tools/visual-check/check.mjs
```

Le script sert `dist/` sur la boucle locale et ferme le serveur en fin de parcours. Il crée un profil isolé par thème au 30 décembre 2026, avec planning, historique et circuit personnel. Il vérifie le décodage des 14 WebP, le format des images visibles et les débordements de page et du lecteur.

Après une exécution réussie, relire les 24 PNG de chaque dossier `shots/clair/` et `shots/sombre/` en vérifiant cadrage, netteté, icônes de remplacement, textes, contraste et commandes. Corriger les défauts, refaire les captures et actualiser `REPORT.md` manuellement. Git ignore les captures locales.
