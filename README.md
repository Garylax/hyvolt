# HYVOLT · Alpha

Application de fitness Android hors ligne. React, TypeScript et Vite sont embarqués via Capacitor 8. Le profil, les séances et les rappels restent sur l’appareil sous la clé `hyvolt.v4`. La photo est enregistrée séparément sous forme de miniature JPEG dans `hyvolt.photo`. Aucun compte requis. Seule la recherche et la récupération des mises à jour utilisent GitHub. Les données ne sont pas chiffrées par l’application. Effacer le stockage ou désinstaller l’APK supprime l’historique.

## Développement

Utiliser Node.js 22.12+ ou 24 et npm. Depuis la racine du projet, lancer

```sh
npm ci
npm run dev
```

Ouvrir l’adresse locale affichée par Vite et choisir une fenêtre mobile. Pour repartir de zéro sur le web, utiliser « Réinitialiser complètement » dans Réglages. Les données du navigateur et celles de l’APK sont indépendantes.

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

## Mises à jour Android

Au lancement, HYVOLT vérifie les versions publiées sur GitHub. Si une version plus récente dispose d’un APK, « Mise à jour en cours » bloque l’accès, le téléchargement démarre et HYVOLT ouvre l’installateur. Android peut demander d’autoriser cette source puis de confirmer l’installation. Après une interruption, « Réessayer » reprend avec l’APK en cache s’il est valide. Sans réseau, HYVOLT démarre librement, même si une mise à jour a déjà été détectée.

Pour la publication, conserver le même identifiant Android et la même clé de signature, augmenter `versionCode` et aligner `versionName` sur la version du paquet npm. Le tag `v0.9.0-alpha.9` correspond par exemple à `versionName "0.9.0-alpha.9"` et `versionCode 14`. Dans le navigateur, la vérification manuelle des réglages donne un lien direct vers l’APK.

## Essai rapide

1. Renseigner le profil, vérifier le matériel et activer le jour courant pour 3 minutes. Le test de pompes est facultatif.
2. Dans Programme, choisir un programme et toucher un jour. Ajouter une deuxième séance puis déplier chaque séance pour accéder à ses détails. Préparer la séance depuis l’onglet Aujourd’hui ou le jour courant du calendrier de Programme, puis ajuster la durée ou exclure une zone. « Éditer le programme » permet de remplacer un exercice par une variante compatible.
3. Toucher la zone centrale pour valider une série. Les intervalles chronométrés avancent seuls. Essayer la pause, quitter le lecteur puis reprendre le même jour.
4. Donner le ressenti et valider ou refuser la proposition. Ouvrir une entrée du calendrier de Programme, puis consulter Mes statistiques dans le profil. Dans Bibliothèque, explorer les exercices et les programmes. Depuis Aujourd’hui, créer une séance libre, la sauvegarder puis la relancer.
5. Sur le téléphone, contrôler en mode avion les bips, la vibration, le maintien de l’écran et un rappel programmé dans les réglages. À l’activation du rappel, autoriser les notifications puis les alarmes exactes si Android le demande. Si les alarmes exactes sont refusées, HYVOLT programme des rappels approximatifs. Android peut différer les rappels selon ses réglages d’économie d’énergie. Le web enregistre uniquement les préférences.

## Règles de l’alpha

L’accueil et la bibliothèque regroupent les programmes par tendance. L’objectif choisi à l’inscription détermine le programme initial. On peut ensuite changer de programme dans l’onglet Programme sans modifier son objectif.

| Tendance | Programme par défaut | Autres programmes |
| --- | --- | --- |
| Polyvalence | Cardio-training | HIIT, Intensité maximale |
| Muscle | Hypertrophie | Endurance musculaire, Force |
| Endurance | Endurance fondamentale | Volume long |
| Remise en forme | Récupération active | Mobilité & gainage |

L’alpha 0.9 affiche les noms des programmes et le contenu des séances en français ou en anglais, y compris dans l’historique. Programme regroupe les vues Semaine, Calendrier et À venir. Le bouton Historique figure sous chaque vue. Les circuits personnels gardent leur nom. Dans les anciens circuits, leurs copies planifiées et les étapes restant à jouer, les pas latéraux remplacent la marche active, le vélo stationnaire et la course à pied à durée égale. L’historique conserve les exercices effectués.

- Chaque programme alterne trois séances sur quatre phases (Découverte, Volume, Densité et Récupération). Les ajouts et retraits décalent la rotation du programme concerné.
- Une date peut accueillir plusieurs séances. Dans Programme, toucher le jour puis « Ajouter une séance » pour choisir un programme ou un circuit enregistré. Les séances se déplient séparément. Chaque séance terminée libère la place à la suivante sur l’accueil. Les rappels gardent un horaire commun pour la journée.
- Bibliothèque et Séance libre donnent accès aux mêmes programmes. La progression libre suit l’historique de chaque programme indépendamment du calendrier. Les circuits personnels sont enregistrés sur cet appareil. Une séance planifiée conserve sa propre copie même si le modèle est supprimé.
- Endurance musculaire lance un exercice à chaque minute. Une validation anticipée allonge le repos jusqu’au départ suivant. Intensité maximale propose un test chronométré unique. Saisir le nombre de répétitions dans le bilan pour comparer les résultats à exercice et durée identiques.
- La calibration facultative utilise les maximums de pompes, tractions, squats et gainage. Les valeurs personnelles de départ (27 ans, 175 cm, 70 kg) sont modifiables et restent descriptives. Les zones d’exclusion désignent des familles d’exercices et ne couvrent pas toutes les articulations sollicitées.
- Chaque répétition classique compte pour 3 secondes dans le calcul. Le plafond inclut les repos, l’échauffement et les étirements. Le lecteur s’arrête au plafond de temps actif, même si les répétitions prennent plus longtemps ou si du repos est ajouté. Les pauses et le passage en arrière-plan suspendent le chrono.
- Les notes de 1 à 5 proposent respectivement +3, +1, 0, −1 ou −3 paliers. Un palier supplémentaire correspond à une répétition ou trois secondes d’effort en plus par série et deux secondes de repos en moins, dans les limites des exercices. Fatigue forte, douleur ou séance incomplète entraînent une proposition de baisse. Le cumul est limité à trois paliers dans chaque sens. Les zones douloureuses restent exclues jusqu’à la date de reprise.
- Dans Mes statistiques, « Résumé » affiche les totaux et les meilleurs temps. « Graphe » affiche les courbes de durée et de nombre de séances. Le temps total inclut le temps actif enregistré, même pour les séances écourtées. Une séance compte dès qu’elle contient une série validée. Les périodes commencent le lundi, le premier du mois, le premier janvier ou au début de l’historique. Supprimer une entrée recalcule les statistiques et la série de jours. Le planning, les adaptations validées et les exclusions restent en place.
- Les 14 animations WebP locales de `public/animations/` tournent en boucle dans la bibliothèque et le lecteur. En mode avion, vérifier la posture de la planche et le mouvement des squats dans ces deux écrans. Les exercices personnels entrent dans la rotation selon leur zone et leur matériel. Le texte saisi reste dans sa langue d’origine.
