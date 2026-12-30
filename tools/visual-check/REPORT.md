# HYVOLT 0.9.3-alpha.9 · Contrôle du 30 décembre 2026

**Version Android 17 · 84 tests réussis dans 15 fichiers · build TypeScript et Vite réussi · 92 captures locales**

La version de `package.json`, les deux entrées du verrou npm et `versionName` sont alignées. Le suffixe de test a été retiré. Les changements locaux antérieurs sont conservés. Aucun envoi sur GitHub et aucune publication.

## Contrôle visuel

[Procédure](README.md) · [Script](check.mjs) · [46 PNG clairs](shots/clair/) · [46 PNG sombres](shots/sombre/)

Chromium headless 159.0.8154.112, interface française, contexte mobile tactile isolé par thème, date fixée au 30 décembre 2026. Fenêtre de 390 × 844 pixels CSS, avec essais à 320 × 568 et 360 × 640. Le profil de démonstration comporte deux lieux, trois jours d’entraînement par semaine, onze séances passées et un circuit personnel. Les captures sont ignorées par Git.

| Captures dans chaque dossier | Ce qui a été vérifié |
| --- | --- |
| 00, 00b | Bienvenue et inscription. Un seul cartouche, choix actif et progression lisibles. |
| 01, 01b, 01c | Accueil, repos et plusieurs séances. La correction du soir est appliquée. La carte du jour, les lignes dépliables et Série utilisent des fonds clairs en mode clair. Les trois restent sombres en mode sombre. |
| 01d, 01e | Séance libre et création. Retour et Annuler côtoient le logo sans le déplacer. |
| 02, 02b, 03, 04, 05 | Semaine, suite des sept jours, Calendrier, détail déplié et Historique. Seuls Semaine et Calendrier sont proposés. La légende emploie « Prévue ». |
| 06 à 09b | Bibliothèque en liste et grille, Pompes, Pompes serrées et Pompes inclinées. Le cadre 16:9 reste entier. L’haltère de la fiche sans animation suit le thème. |
| 10, 11 | Programmes et détail Cardio-training. Les intitulés classiques et les trois variantes sont lisibles. |
| 12, 12b, 13 | Réglages, sélection Système et version. Le contrôle change le thème émulé dans les deux sens et recharge l’application. |
| 13b à 13f | Édition du profil, lieux et matériel, rythme, calibration et rappels. Les icônes, cases, chiffres et sélections restent distincts. |
| 14, 14b à 14g | Avatar vide, sources, cadrage initial, déplacement à 1,8×, miniature validée et vues compactes. Le libellé Zoom et sa valeur tiennent sur une ligne. À 320 px, les deux actions photo passent sur deux lignes. |
| 15, 16 | Statistiques et graphes. Les chiffres, courbes et points sont noirs sur fond clair. |
| 17 à 19b | Durée, douleur et préparation avant et après défilement. Les commandes du bas restent accessibles. |
| 20 à 23 | Lecteur, format compact, deuxième cycle avec bandeau et pause. Logo, temps, commandes et animation restent visibles. |
| 24, 24b | Bilan et adaptation. Le ressenti sélectionné, les options et la validation restent lisibles. |

Le script a terminé sans erreur JavaScript, débordement horizontal, troncature du lecteur ou anomalie de ratio détectée. Il compare les coordonnées et dimensions du logo sur tout le parcours. Le cartouche noir arrondi, incliné à −4°, est fixé en haut à gauche. Son V est volt et les autres lettres sont blanches. Le contrôle du mode clair recherche les textes verts et les fonds sombres hors cartouche et vérifie spécifiquement les fonds de Série et de la séance simple ou multiple. La relecture a aussi porté sur les motifs, les libellés et les commandes, y compris dans les écrans défilants.

## Programme

L’ancienne liste réutilisait les créneaux planifiés encore disponibles et ouvrait le détail du jour. Semaine montre la séance, le lieu quand plusieurs lieux existent et la durée. En présence de plusieurs séances, la ligne en indique le nombre et le temps total. Le détail permet de déplier chaque séance pour voir son lieu, ses cycles et ses exercices, la modifier ou la supprimer. Le lancement reste disponible pour le jour courant. Calendrier donne accès aux autres mois et à l’historique, également disponible sous Semaine.

Le raccourci « Prochaine séance » ouvre le jour prévu. Au retour, le calendrier se positionne sur le mois correspondant. Le passage de décembre 2026 à janvier 2027 est couvert par Vitest et le navigateur. La fonction de calcul des prochaines dates reste utilisée pour les jours de repos. « À suivre » dans le lecteur désigne toujours le prochain exercice.

## Photo locale

Le plugin Capacitor du dépôt `ProfileCamera` demande la permission Android au moment de prendre une photo. L’appareil photo écrit dans le cache privé par une URI FileProvider. La WebView lit le fichier local via Capacitor, puis le cache est supprimé après lecture. Aucun envoi de la photo à un serveur. Un refus ou une caméra indisponible laisse le choix de la galerie. Une annulation de prise de vue conserve les choix disponibles. Sur le web, les deux entrées passent par un champ fichier, avec indication de capture pour l’appareil photo.

Le cercle montre la partie visible de la miniature carrée. Le zoom va de 1× à 4× et le déplacement au doigt, à la souris ou au clavier est borné aux dimensions de l’image. Seule la validation écrit un JPEG de 256 × 256 au maximum dans `hyvolt.photo`. Le script utilise une image fixe extraite de Pompes, vérifie le déplacement, l’absence d’écriture avant validation, la taille du JPEG, l’annulation du remplacement puis la suppression. Les tests avec pont simulé couvrent le refus, l’annulation native, la lecture impossible, le nettoyage, le retour Android et la conservation de l’ancienne photo en cas de quota dépassé.

## Diagnostic du mode Système

**Constat dans le code initial.** La préférence 2 activait déjà un écouteur de `matchMedia('(prefers-color-scheme: light)')`. Cette requête était l’unique source du thème. Le manifeste incluait déjà `uiMode` dans `configChanges`. L’activité de lancement utilisait le thème de démarrage. Ensuite, `BridgeActivity.onCreate` appliquait `AppTheme.NoActionBar`, déjà dérivé de DayNight. Le thème de base de l’application était explicitement Light. Il serait donc inexact d’attribuer à ce seul thème de base le symptôme signalé.

**Défaillance isolée.** Une WebView qui continue à annoncer la même préférence ou n’émet aucun changement laisse l’ancienne interface figée. La déclaration `uiMode` permet à l’activité de traiter la configuration sans recréation. L’ancien code ne transmettait pas cette configuration à React. De plus, les couleurs fixes de la carte et de Série persistaient même lorsque la classe claire était bien appliquée. Ce dernier défaut était indépendant de la détection du thème. Aucun relevé du téléphone de Gary ne permet d’établir lequel de ces effets il a observé.

**Correction.** Le thème de base est désormais DayNight. En mode Système, `SystemTheme.current()` lit `Configuration.uiMode & UI_MODE_NIGHT_MASK`. Les callbacks Capacitor de changement de configuration et de reprise émettent `hyvolt-theme`. Le hook [useTheme](../../src/theme.ts) relit alors la valeur Android. Une réponse ancienne ne peut pas écraser une décision plus récente. La racine du document et les icônes des barres système suivent le thème effectif. Les thèmes forcés restent indépendants du téléphone. Sur le web ou si la valeur native est indéfinie, la requête média reste disponible. Les erreurs du pont sont signalées dans la console.

**Niveau de preuve.** Playwright vérifie la bascule sans rechargement, le maintien du choix Système après rechargement et les thèmes imposés. Vitest simule notamment une WebView figée à sombre tandis qu’Android demande le clair, puis un retour au sombre. Les sources Java de l’application ont compilé avec le JDK 21, le SDK 36 et les dépendances locales. AAPT2 a compilé et lié les ressources en vérification séparée. La synchronisation Capacitor a réussi. La tentative Gradle a perdu la communication avec son processus de compilation. Aucun APK de cette version n’a été assemblé. Aucun essai physique n’a été réalisé.

### Vérification restante sur Android

1. Dans Réglages, sélectionner Système. Basculer le mode nuit par le panneau rapide, puis revenir depuis les réglages du téléphone. Vérifier le fond, la carte, Série, la barre d’état et la conservation de l’écran ouvert. Refaire l’essai après relance.
2. Refaire les bascules en Clair puis en Sombre imposés. Dans ces deux cas, l’interface doit conserver son apparence.
3. Depuis le profil, refuser la caméra et choisir la galerie. Ensuite, autoriser la caméra, prendre une photo en portrait et en paysage, déplacer, zoomer et valider. Vérifier le résultat après relance et l’annulation par Retour.

## Non-régression

Les 84 tests incluent la récupération des sauvegardes et la protection de l’original, les mises à jour et la vérification Java du SHA-256. L’installation reste conditionnée au réseau, le démarrage hors ligne reste libre et aucun PackageInstaller n’a été ajouté. Les trois onglets et les noms classiques sont conservés. Les 14 WebP de 854 × 480 ont été décodés dans Chromium. Leurs 4 942 022 octets sont identiques dans les sources, le build et les fichiers web synchronisés pour Android.
