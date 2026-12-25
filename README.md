# HYVOLT · Alpha

Application de fitness Android hors ligne. React, TypeScript et Vite sont embarqués via Capacitor 8. Les données restent dans le stockage local de l’application sous la clé `hyvolt.v1`. Aucun compte ni service distant. Les données ne sont pas chiffrées par l’application. Effacer le stockage ou désinstaller l’APK supprime l’historique.

## Développement

Utiliser Node.js 22.12+ ou 24 et npm. Depuis la racine du projet, lancer

```sh
npm ci
npm run dev
```

Ouvrir l’adresse locale affichée par Vite et choisir une fenêtre mobile. Pour repartir de zéro sur le web, supprimer la clé `hyvolt.v1` dans le stockage local de cette origine puis recharger. Les données du navigateur et celles de l’APK sont indépendantes.

```sh
npm test
npm run build
```

Vitest couvre le générateur, le chronomètre et un parcours React sous jsdom. Le build vérifie les types et produit `dist/` avec les polices et illustrations locales.

## APK Android de test

Le projet Android est déjà dans le dépôt. Prévoir Android Studio, le JDK 21, le SDK Android 36 et les outils de plateforme. Configurer `JAVA_HOME` et `ANDROID_HOME` ou utiliser le JDK et le SDK configurés dans Android Studio. La première compilation télécharge les dépendances Gradle.

```sh
npm run sync
cd android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

La dernière commande suppose un téléphone connecté avec débogage USB autorisé. On peut aussi transférer `android/app/build/outputs/apk/debug/app-debug.apk` sur le téléphone et l’installer. Sous Windows, utiliser `gradlew.bat`. Pour utiliser Android Studio, lancer `npx cap open android` depuis la racine après la synchronisation. Répéter `npm run sync` après toute modification web. Ce script reconstruit l’application puis exécute `cap sync android`.

## Essai rapide

1. Renseigner le profil, vérifier le matériel et activer le jour courant pour 3 minutes. Le test de pompes est facultatif.
2. Depuis Programme, ouvrir Aujourd’hui et préparer la séance. Modifier la durée du jour ou exclure une zone. Dans Aperçu, les flèches remplacent un exercice quand une variante compatible existe.
3. Toucher la zone centrale pour valider une série. Les intervalles chronométrés avancent seuls. Ajuster les répétitions avec la molette ou au bilan. Essayer la pause, quitter le lecteur puis reprendre le même jour.
4. Donner le ressenti et valider ou refuser la proposition. Consulter l’historique. Tester aussi une séance libre ciblée depuis Aujourd’hui.
5. Sur le téléphone, contrôler en mode avion les bips, la vibration, le maintien de l’écran et un rappel programmé dans les réglages. Autoriser les notifications. Android peut différer les rappels selon ses réglages d’économie d’énergie. Le web enregistre uniquement les préférences.

## Règles de l’alpha

- Le planning se répète chaque semaine. Un autre sport occupe son jour et retire le cardio de la rotation générale. Les zones sont des familles d’exercices. Les exclusions ne modélisent pas toutes les articulations sollicitées.
- Le test facultatif classe le niveau selon le maximum de pompes, avec des seuils à 8 et 21. Sinon le niveau déclaré s’applique. Les données personnelles facultatives restent descriptives.
- Chaque répétition classique compte pour 3 secondes dans le calcul. Le plafond inclut les repos, l’échauffement et les étirements. Le lecteur s’arrête au plafond de temps actif, même si les répétitions prennent plus longtemps ou si du repos est ajouté. Les pauses et le passage en arrière-plan suspendent le chrono.
- Les intervalles cardio suivent un rythme de 20 secondes d’effort et 10 secondes de repos. Une séance facile propose une répétition de plus et 2 secondes de repos de moins sur les séries classiques. Difficulté élevée, fatigue, douleur ou échec proposent l’inverse. L’écart cumulé est limité à trois paliers. Les douleurs signalées au bilan restent exclues jusqu’à modification du profil.
- Les illustrations SVG réutilisent des postures schématiques. Les exercices personnels entrent dans la rotation selon leur zone et leur matériel. Le texte saisi reste dans sa langue d’origine.
