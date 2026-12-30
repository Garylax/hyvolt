# HYVOLT · Alpha

Application de fitness Android hors ligne. React, TypeScript et Vite sont embarqués via Capacitor 8. Le profil, les séances et les rappels restent sur l’appareil sous la clé `hyvolt.v4`. La photo est enregistrée séparément sous forme de miniature JPEG dans `hyvolt.photo`. Aucun compte requis. Seule la recherche et la récupération des mises à jour utilisent GitHub. Les données ne sont pas chiffrées par l’application. Effacer le stockage ou désinstaller l’APK supprime l’historique.

Si la sauvegarde est illisible, HYVOLT affiche un avertissement et fonctionne en mémoire sans écraser les données. Relancer l’application pour retenter la lecture. En cas de récupération partielle, HYVOLT isole les entrées invalides et conserve une copie de l’original sous `hyvolt.v4.recovery` avant d’enregistrer les modifications. Si la copie échoue, l’original reste en place. La réinitialisation complète efface également cette copie.

## Apparence et photo de profil

Dans Réglages, « Système » suit le mode nuit Android au lancement, lors d’un changement de configuration et à la reprise. Le navigateur utilise `prefers-color-scheme`. Les choix Clair et Sombre restent prioritaires tant qu’ils sont sélectionnés.

Dans Mon profil, choisir une photo de la galerie ou en prendre une. Sur Android, HYVOLT demande la permission caméra uniquement pour la prise de vue. En cas de refus, la galerie reste disponible. Sur le web, le sélecteur de fichier peut proposer l’appareil photo selon le navigateur. Déplacer la photo au doigt ou avec les flèches et ajuster le zoom avant de valider. Seule la miniature recadrée est conservée dans le profil. Annuler ou revenir en arrière conserve la photo précédente.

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

Vitest couvre le générateur, le chronomètre et les parcours React sous jsdom. Avec le JDK 21 dans le PATH, `npm test` exécute aussi le contrôle SHA-256 Java sur des fichiers de test, sans SDK Android. Le build vérifie les types et produit `dist/` avec les polices et illustrations locales.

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

**Utiliser exclusivement les APK des [publications du dépôt officiel Garylax/hyvolt](https://github.com/Garylax/hyvolt/releases).** La clé privée de signature de l’alpha est publique. Un tiers peut donc signer un APK frauduleux qu’Android pourrait accepter comme mise à jour et qui aurait alors accès aux données locales.

Au lancement en ligne, HYVOLT vérifie les versions publiées sur GitHub. Lorsqu’une mise à jour avec APK est disponible, HYVOLT affiche la progression et ouvre l’installateur après vérification. Android peut demander d’autoriser cette source puis de confirmer l’installation. Sans réseau, HYVOLT démarre librement, même si une mise à jour a déjà été détectée.

L’application Android vérifie le paquet, la version et la signature. Si l’API GitHub fournit une empreinte SHA-256 pour l’APK, HYVOLT la compare au fichier téléchargé, y compris lors d’une reprise depuis le cache. Une empreinte différente ou mal formée interrompt l’installation et laisse l’application accessible. Si GitHub omet l’empreinte, seuls les contrôles habituels s’appliquent pour permettre la mise à jour des anciennes publications.

L’empreinte provient de la même publication que l’APK. Une compromission du dépôt permettrait de modifier les deux. La clé actuelle est conservée pendant l’alpha pour permettre les mises à jour sur place. **Avant la bêta ou une diffusion large**, une migration vers une clé privée est prévue avec une stratégie de conservation des données. Il est également recommandé de signer le manifeste de mise à jour avec une seconde clé privée conservée hors du dépôt et d’embarquer uniquement sa clé publique de vérification. Ce mécanisme reste à mettre en place.

Pour la publication, conserver le même identifiant Android et la même clé de signature, augmenter `versionCode` et aligner `versionName` sur la version du paquet npm. Le tag `v0.9.1-alpha.9` correspond par exemple à `versionName "0.9.1-alpha.9"` et `versionCode 15`. Dans le navigateur, la vérification manuelle des réglages donne un lien direct vers l’APK.

## Essai rapide

1. Renseigner le profil, vérifier le matériel et activer le jour courant pour 3 minutes. Le test de pompes est facultatif.
2. Dans Programme, choisir un programme et toucher un jour. Ajouter une deuxième séance puis déplier chaque séance pour accéder à ses détails. Préparer la séance depuis l’onglet Aujourd’hui ou le jour courant du calendrier de Programme, puis ajuster la durée ou exclure une zone. « Éditer le programme » permet de remplacer un exercice par une variante compatible.
3. Toucher la zone centrale pour valider une série. Les intervalles chronométrés avancent seuls. Essayer la pause, quitter le lecteur puis reprendre le même jour.
4. Donner le ressenti et valider ou refuser la proposition. Ouvrir une entrée du calendrier de Programme, puis consulter Mes statistiques dans le profil. Dans Bibliothèque, explorer les exercices et les programmes. Depuis Aujourd’hui, créer une séance libre, la sauvegarder puis la relancer.
5. Sur le téléphone, contrôler en mode avion les bips, la vibration, le maintien de l’écran et un rappel programmé dans les réglages. À l’activation du rappel, autoriser les notifications puis les alarmes exactes si Android le demande. Si les alarmes exactes sont refusées, HYVOLT programme des rappels approximatifs. Android peut différer les rappels selon ses réglages d’économie d’énergie. Le web enregistre uniquement les préférences.

## Règles de l’alpha

La tendance est affichée en étiquette sur chaque programme. Le profil et les réglages se trouvent dans l’en-tête d’Aujourd’hui. L’objectif choisi à l’inscription détermine le programme initial. On peut ensuite changer de programme dans l’onglet Programme sans modifier son objectif.

| Tendance | Programme par défaut | Autres programmes |
| --- | --- | --- |
| Polyvalence | Cardio-training | HIIT, Intensité maximale |
| Muscle | Hypertrophie | Endurance musculaire, Force |
| Endurance | Endurance fondamentale | Volume long |
| Remise en forme | Récupération active | Mobilité & gainage |

L’alpha 0.9 affiche les noms des programmes et le contenu des séances en français ou en anglais, y compris dans l’historique. Programme regroupe les vues Semaine et Calendrier. Sur Aujourd’hui, « Prochaine séance » ouvre le premier créneau prévu à partir de demain. Le retour affiche le mois correspondant dans Calendrier. L’icône en haut à droite ouvre l’historique depuis chaque vue. Ouvrir la date puis déplier la séance pour consulter le bilan ou supprimer cette entrée après confirmation. Les circuits personnels gardent leur nom. Dans les anciens circuits, leurs copies planifiées et les étapes restant à jouer, les pas latéraux remplacent la marche active, le vélo stationnaire et la course à pied à durée égale. L’historique conserve les exercices effectués.

- Toucher la carte du programme pour voir les séances, changer de programme ou modifier le rythme. Le rythme est également accessible sous le calendrier et dans Réglages. Toucher la plage de dates pour changer de semaine. Un week-end de repos regroupe les deux jours et permet de choisir la date à ouvrir.
- Les quatre segments suivent les semaines civiles à partir du lundi de la semaine de départ du planning. Le segment en cours indique la part des créneaux prévus avec au moins une série validée. Les séances libres ne remplissent pas ces créneaux. Chaque programme alterne trois séances. Les ajouts et retraits décalent la rotation du programme concerné.
- Dans la carte du jour, toucher le nom ou la date pour ouvrir le détail. « Commencer la séance » ouvre la même préparation que sur l’accueil. En cas de pause ou de bilan en attente, retourner sur Aujourd’hui pour terminer la séance en cours.
- Une date peut accueillir plusieurs séances. Dans Programme, toucher le jour puis « Ajouter une séance » pour choisir un programme ou un circuit enregistré. Les séances se déplient séparément. Chaque séance terminée libère la place à la suivante sur l’accueil. Les rappels gardent un horaire commun pour la journée.
- Dans Bibliothèque, le compteur à droite de chaque zone suit la recherche et les filtres. « Nouvel exercice » ouvre la création au-dessus de la barre de navigation.
- Bibliothèque et Séance libre donnent accès aux mêmes programmes. La progression libre suit l’historique de chaque programme indépendamment du calendrier. Les circuits personnels sont enregistrés sur cet appareil. Une séance planifiée conserve sa propre copie même si le modèle est supprimé.
- Endurance musculaire lance un exercice à chaque minute. Une validation anticipée allonge le repos jusqu’au départ suivant. Intensité maximale propose un test chronométré unique. Saisir le nombre de répétitions dans le bilan pour comparer les résultats à exercice et durée identiques.
- La calibration facultative utilise les maximums de pompes, tractions, squats et gainage. Les valeurs personnelles de départ (27 ans, 175 cm, 70 kg) sont modifiables et restent descriptives. Les zones d’exclusion désignent des familles d’exercices et ne couvrent pas toutes les articulations sollicitées.
- Chaque répétition classique compte pour 3 secondes dans le calcul. Le plafond inclut les repos, l’échauffement et les étirements. Le lecteur s’arrête au plafond de temps actif, même si les répétitions prennent plus longtemps ou si du repos est ajouté. Les pauses et le passage en arrière-plan suspendent le chrono.
- Les notes de 1 à 5 proposent respectivement +3, +1, 0, −1 ou −3 paliers. Un palier supplémentaire correspond à une répétition ou trois secondes d’effort en plus par série et deux secondes de repos en moins, dans les limites des exercices. Fatigue forte, douleur ou séance incomplète entraînent une proposition de baisse. Le cumul est limité à trois paliers dans chaque sens. Les zones douloureuses restent exclues jusqu’à la date de reprise.
- Dans Mes statistiques, « Résumé » affiche les totaux et les meilleurs temps. « Graphe » affiche les courbes de durée et de nombre de séances. Le temps total inclut le temps actif enregistré, même pour les séances écourtées. Une séance compte dès qu’elle contient une série validée. Les périodes commencent le lundi, le premier du mois, le premier janvier ou au début de l’historique. Supprimer une entrée recalcule les statistiques et la série de jours. Le planning, les adaptations validées et les exclusions restent en place.
- Les 14 animations WebP locales de `public/animations/` tournent en boucle dans la bibliothèque et le lecteur. En mode avion, vérifier la posture de la planche et le mouvement des squats dans ces deux écrans. Les exercices personnels entrent dans la rotation selon leur zone et leur matériel. Le texte saisi reste dans sa langue d’origine.
