# HYVOLT — Audit complet du code

**29 décembre 2026 · Version 0.9.0-alpha.9 · Android versionCode 14**

| Élément | Résultat |
|---|---|
| Dépôt | [Garylax/hyvolt](https://github.com/Garylax/hyvolt), public |
| Version publiée | [v0.9.0-alpha.9](https://github.com/Garylax/hyvolt/releases/tag/v0.9.0-alpha.9) |
| Commit audité | [`8c3484232d37`](https://github.com/Garylax/hyvolt/commit/8c3484232d3702b9fd41e4a1ee1b708eb4bd89325383b9ab06036bd7c3c4d0d4) |
| Correspondance avec les sources publiées | 103 fichiers sur 103 vérifiés par empreinte Git SHA-256 |
| Tests de publication | 68 réussis, 12 fichiers |
| Vérification TypeScript locale | Réussie, y compris `noUnusedLocals` et `noUnusedParameters` |
| APK publié | 6 071 444 octets |
| Modifications effectuées | **Aucune** |

Le rapport est intégralement fourni ici. Aucun fichier du projet n'a été créé, modifié ou supprimé. Aucun push, aucune publication.

---

## Résumé exécutif

**HYVOLT est une alpha techniquement solide, particulièrement pour une application développée aussi rapidement.** Le moteur de séances est déjà conséquent, le fonctionnement local est cohérent, les tests couvrent de nombreux parcours et le mécanisme de téléchargement possède plusieurs protections sérieuses.

Le principal danger immédiat concerne la **conservation des données des utilisateurs**. J'ai reproduit un parcours permettant de sauvegarder un programme apparemment valide qui provoque, au lancement suivant, la disparition du profil et de tout l'historique.

La deuxième faiblesse majeure concerne la confiance accordée aux APK, conséquence directe du choix assumé de la clé publique d'alpha.

Côté performances, le poids des animations est désormais raisonnable. Le premier chantier devrait être la sauvegarde complète de l'application à chaque seconde de séance.

### Bilan des constats

| Sévérité | Nombre | Priorité |
|---|---:|---|
| 🔴 Critique | **2** | Protection des données et authenticité des APK |
| 🟠 Important | **15** | Prochaines versions alpha |
| 🟡 Mineur | **17** | Optimisation, finition et maintenabilité |
| **Total** | **34** | |

### Méthode et limites

J'ai examiné les sources React, TypeScript, CSS et Java, les tests, les configurations Android, les dépendances installées, les ressources, le workflow et les [journaux de la publication officielle](https://github.com/Garylax/hyvolt/actions/runs/52629087187).

J'ai également exécuté des simulations en mémoire du moteur et de l'interface React avec jsdom, notamment pour les changements de date, la conservation des données, les mises à jour et les enregistrements de séances.

Deux limites subsistent. Le réseau du bac à sable a bloqué `npm audit` et la lecture directe du binaire APK. Le contrôle automatique des autorisations a rejeté les deux demandes d'accès réseau supplémentaires avec le message `approval request failed`, sans autre motif communiqué. Les résultats de la CI, les métadonnées GitHub et les avis de sécurité publics restent disponibles.

Je n'ai donc ni désassemblé l'APK publié, ni mesuré la consommation réelle de batterie, de RAM ou les temps de rendu sur téléphone.

**Estimation des corrections**

- **S** — Quelques minutes à quelques heures.
- **M** — Environ une à deux journées, tests compris.
- **L** — Plusieurs journées, migration ou changement d'architecture.

Les chemins Java désignent le dossier `android/app/src/main/java/app/hyvolt/fitness/`.

---

# 🔴 Critique

## C01 — Perte complète du profil et de l'historique après la sauvegarde d'un circuit

**Fichiers** — `src/Extras.tsx:67-85, 364-385, 423-435, 613-644` · `src/engine.ts:215-224` · `src/circuit.ts:35-75` · `src/storage.ts:113-123, 427-490` · `src/main.tsx:121-128`

**Constat — reproduit dans React.**

Le générateur d'un circuit personnel planifié peut réutiliser le programme principal et produire une liste vide. L'éditeur en déduit zéro cycle, malgré une roue dont le minimum affiché est un.

Un programme à zéro cycle peut ensuite être sauvegardé si l'échauffement ou les étirements produisent des étapes.

J'ai reproduit le parcours suivant dans un environnement en mémoire.

1. Programme principal « Intensité maximale », première séance de pompes.
2. Zone de poussée temporairement exclue.
3. Ouverture d'un circuit personnel planifié, corps entier, avec échauffement et étirements.
4. Suppression des exercices du circuit.
5. Utilisation de « Générer un circuit ».
6. Ajout manuel de squats.
7. Sauvegarde du programme.

L'application affiche **« Programme sauvegardé »**.

| État observé | Avant redémarrage | Après redémarrage |
|---|---:|---:|
| Cycles du programme enregistré | 0 | Programme disparu |
| Historique de test | 1 séance | 0 séance |
| Profil configuré | Oui | Non |
| Interface | Programme sauvegardé | Onboarding initial |

La validation de `storage.ts:120` refuse légitimement zéro cycle. En revanche, `read()` retourne alors un profil entièrement neuf. L'effet de sauvegarde dans `main.tsx` écrase immédiatement l'ancienne sauvegarde.

Le problème architectural dépasse ce cas précis. Une seule entrée historique invalide produit le même résultat.

**Impact.** Perte silencieuse et potentiellement définitive de plusieurs mois d'utilisation. L'architecture exclusivement locale rend cette perte particulièrement grave.

**Correction proposée — M**

- Interdire la création d'un circuit contenant moins d'un cycle.
- Ne jamais remplacer le brouillon par une génération vide.
- Exiger au moins une véritable étape `work` avant sauvegarde ou lancement.
- Valider le programme avant son insertion dans `data.programs`.
- Distinguer explicitement une première installation d'une sauvegarde existante illisible.
- Empêcher toute réécriture automatique après un échec de lecture.
- Récupérer les parties valides de la sauvegarde et isoler individuellement les entrées invalides.
- Ajouter un test de régression reproduisant le parcours complet.

**C'est la première correction que je recommande pour l'alpha 10.**

---

## C02 — La clé publique permet d'usurper l'identité de signature de HYVOLT

**Fichiers** — `android/debug.keystore.b64:1-47` · `android/app/build.gradle:19-30` · `.github/workflows/build-apk.yml:31-37` · `ApkUpdater.java:134-145` · `src/releases.ts:26-31, 77-86`

**Constat.** Le keystore contenant la clé privée est publiquement accessible. Les paramètres nécessaires à son utilisation figurent dans Gradle.

L'installateur compare correctement la signature du nouvel APK à celle de l'application installée. Cependant, cette signature peut être produite par n'importe quelle personne disposant du dépôt.

L'encodage Base64 ne fournit aucune confidentialité.

L'API GitHub expose par ailleurs une empreinte SHA-256 pour l'APK publié. Le mécanisme actuel ne la récupère pas. Il ne possède pas non plus de signature indépendante des métadonnées de mise à jour.

Android rappelle explicitement qu'une clé accessible à des tiers compromet l'identité de l'éditeur et peut permettre la distribution d'applications malveillantes sous cette identité. [Documentation Android sur la signature](https://developer.android.com/studio/publish/app-signing).

**Impact.** Un APK frauduleux pourrait être reconnu comme compatible avec la version installée et accéder aux données locales après installation. Il faudrait encore convaincre l'utilisateur de l'installer ou compromettre le canal de distribution. La possession de la clé seule ne permet pas de publier dans le dépôt officiel.

**Correction proposée — M à L**

**Pendant l'alpha, en conservant ton choix actuel**

- Récupérer et contrôler l'empreinte SHA-256 de l'asset GitHub, cache compris.
- Ajouter idéalement un manifeste de mise à jour signé avec une seconde clé privée absente du dépôt.
- Embarquer uniquement la clé publique de vérification correspondante.
- Activer les releases immuables.
- Indiquer clairement dans le README que seuls les APK distribués par le dépôt officiel doivent être utilisés.

**Avant une distribution à grande échelle**

Préparer une identité de signature privée et une stratégie de transition préservant les données.

Cette dernière étape constitue explicitement une remise en question du choix de signature actuel pour l'après-alpha. Changer simplement de clé peut empêcher la mise à jour des installations existantes. La migration devra être préparée.

Une empreinte obtenue depuis la même release améliore l'intégrité du téléchargement. Elle ne suffit pas à protéger contre une compromission complète du dépôt.

---

# 🟠 Important

## I01 — La mise à jour forcée peut être contournée en restant en ligne

**Fichiers** — `src/Update.tsx:77-115, 129-154` · `src/alpha5.test.ts:175-201` · `docs/FEEDBACK_ALPHA4.md:27-29`

**Constat.** Après un refus d'autorisation, une annulation de l'installation ou un échec de téléchargement, le bloc `finally` retire l'écran bloquant. L'utilisateur retrouve l'application avec un bouton « Fermer ».

Un test impose explicitement ce comportement.

**Impact.** Une ancienne version reste utilisable en ligne après détection d'une mise à jour obligatoire. Cela contredit la règle produit indiquée.

**Correction — M.** Séparer les états « mise à jour requise », « téléchargement », « autorisation », « installation » et « échec ». Maintenir l'écran obligatoire après détection d'une version valide tant que l'utilisateur est en ligne, avec possibilité de réessayer. Libérer immédiatement l'accès hors ligne, y compris au redémarrage.

Conserver le démarrage libre lorsque GitHub est inaccessible et qu'aucune version plus récente n'a pu être confirmée.

## I02 — Une mise à jour tardive détruit les brouillons ouverts

**Fichiers** — `src/main.tsx:110, 276-304` · `src/Update.tsx:95-115` · `src/Extras.tsx:61-80`

**Constat — reproduit.** L'application est interactive pendant la vérification GitHub. Lorsque la réponse arrive, `if (screen) return screen` démonte les composants affichés.

J'ai créé un circuit de cinq exercices pendant une vérification simulée. Après interruption de l'installation, le circuit est revenu à l'étape 1 avec zéro exercice.

**Impact.** Perte d'un travail en cours. Une séance démarrée pendant cette fenêtre peut également être interrompue sans passer par son mécanisme habituel de pause.

**Correction — M.** Afficher le verrou de mise à jour au-dessus de l'application sans détruire son état, rendre le contenu sous-jacent inerte et suspendre explicitement le lecteur. Préserver les brouillons localement avant l'ouverture de l'installateur.

## I03 — L'APK distribué est débogable et expose les outils de débogage WebView

**Fichiers** — `.github/workflows/build-apk.yml:35-37, 49-56` · `android/app/build.gradle:27-34` · `capacitor.config.ts:1-7` · Capacitor `CapConfig.java:245, 286-303` et `Bridge.java:682, 901-910`

**Constat.** Le workflow distribue une variante `assembleDebug`. Capacitor active par défaut le débogage WebView et ses journaux lorsque l'application possède le drapeau `FLAG_DEBUGGABLE`.

Le pont Capacitor peut notamment journaliser les paramètres des appels aux plugins, dont les horaires de notifications.

Ce comportement est documenté par [Android pour les variantes debug](https://developer.android.com/build/build-variants) et [l'API WebView](https://developer.android.com/reference/android/webkit/WebView#setWebContentsDebuggingEnabled(boolean)).

**Impact.** Une personne disposant d'un accès de débogage autorisé au téléphone bénéficie de capacités d'inspection supplémentaires sur les données personnelles et l'application.

**Correction — S/M.** Créer une variante `alpha` non débogable, utilisant temporairement la même signature. Désactiver explicitement `android.webContentsDebuggingEnabled` et définir `loggingBehavior` à `none` dans cette variante. Conserver une variante debug distincte pour le développement.

Cette correction est compatible avec la signature fixe actuelle.

## I04 — La CI peut compiler un commit différent de celui qui a déclenché la publication

**Fichier** — `.github/workflows/build-apk.yml:12-17, 50-56`

**Constat.** Le workflow télécharge une archive de `main`, puis crée un tag ciblant également `main`. Ces deux opérations sont réalisées à des moments différents.

**Impact.** Deux pushs rapprochés peuvent entraîner une divergence entre le commit déclencheur, le contenu compilé et le commit réellement tagué.

Je n'ai pas constaté de divergence dans les sources de l'alpha 9. Le risque existe dans le processus.

**Correction — S.** Utiliser `${{ github.sha }}` pour télécharger l'archive et pour la cible de `gh release create`. Ajouter une stratégie de concurrence empêchant deux publications simultanées.

Le téléchargement par tarball peut être conservé pour la compatibilité avec le dépôt Git SHA-256.

## I05 — Permissions CI trop larges et actions référencées par versions mobiles

**Fichier** — `.github/workflows/build-apk.yml:6-10, 18-29, 46-56`

**Constat.** Le job entier dispose de `contents: write`. Les actions suivantes sont référencées par tags majeurs mobiles.

- `actions/setup-node@v5`
- `actions/setup-java@v5`
- `gradle/actions/setup-gradle@v4`
- `actions/upload-artifact@v5`

Les journaux officiels confirment l'attribution de la permission d'écriture.

**Impact.** Une compromission d'une action utilisée par le job de construction pourrait affecter la chaîne de publication.

**Correction — M.** Séparer construction et publication. Donner au premier job `contents: read`, réserver `contents: write` au second, épingler les actions sur des commits vérifiés et activer les releases immuables. L'alpha 9 est actuellement déclarée `immutable: false` par GitHub.

Références officielles — [Sécurisation de GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use) et [releases immuables](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases).

## I06 — Deux alertes npm de sévérité élevée lors de la publication

**Fichiers** — `package.json:12-30` · `package-lock.json:45-105, 1304-1315, 2906-2920, 2981-2995` · `.github/workflows/build-apk.yml:29-30`

**Constat vérifié.** Le job officiel de publication du 29 décembre rapporte 184 paquets audités et **deux vulnérabilités de sévérité élevée**. Le workflow poursuit ensuite la publication.

Versions principales vérifiées dans le lockfile et dans `node_modules` :

| Dépendance | Version |
|---|---|
| Capacitor Android / Core / CLI | 8.7.2 |
| Local Notifications | 8.3.2 |
| React / React DOM | 19.3.1 |
| Lucide React | 0.560.0 |
| TypeScript | 5.9.3 |
| Vite | 7.3.8 |
| Vitest | 4.1.12 |
| jsdom | 26.1.0 |
| Gradle | 8.14.3 |
| Android Gradle Plugin | 8.13.0 |

J'ai vérifié plusieurs avis publics récents. Les versions présentes incluent les correctifs des avis [Capacitor sur les contenus embarqués](https://github.com/ionic-team/capacitor/security/advisories/GHSA-7h4g-wwcm-g79w), [Capacitor sur les routes internes](https://github.com/ionic-team/capacitor/security/advisories/GHSA-jjx3-p5hf-mvvc), [Vite](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) et [Vitest Mocker](https://github.com/advisories/GHSA-qxg6-89mg-rqv8).

Je ne peux pas attribuer honnêtement les deux alertes restantes à des paquets précis. Les journaux ne donnent pas leurs identifiants et la requête détaillée au registre a échoué.

**Impact.** Présence confirmée d'alertes de dépendances. Leur portée sur l'APK ou uniquement sur les outils de développement reste indéterminée.

**Correction — S/M.** Ajouter les résultats détaillés de `npm audit --json` et `npm audit --omit=dev --json` dans la CI, distinguer les dépendances embarquées des outils de compilation et examiner les alertes avant publication. Ajouter un contrôle des dépendances Android.

Éviter un `npm audit fix --force` automatique susceptible d'introduire des ruptures de compatibilité.

## I07 — Minuit supprime les séances actives et les bilans non validés

**Fichiers** — `src/main.tsx:167-183, 312-321` · `src/storage.ts:455-484`

**Constat — reproduit.** Toutes les 15 secondes, la date est vérifiée. Si elle diffère de celle du `run`, celui-ci est supprimé, même lorsqu'une séance est en cours. La lecture du stockage applique la même règle.

J'ai également reproduit une préparation ouverte le 29 décembre, lancée le 30 avec des options calculées le 29.

**Impact.** Une séance débutée à 23 h 50 peut disparaître à minuit avec les séries déjà réalisées. Un bilan non terminé peut également être perdu.

**Correction — M.** Conserver la date de début comme référence historique du `run`. Autoriser la fin d'une séance déjà commencée après minuit. Pour une ancienne séance en pause, proposer le bilan ou l'abandon explicite. Réévaluer les préparations au changement de date.

## I08 — Une séance en pause peut valider un autre programme

**Fichiers** — `src/storage.ts:30-36` · `src/schedule.ts:21` · `src/Planning.tsx:548-557, 577-603` · `src/main.tsx:229-250`

**Constat — reproduit.** Une séance planifiée en pause reste modifiable depuis le calendrier. La validation ultérieure associe l'entrée historique au même identifiant de créneau.

J'ai obtenu le parcours suivant.

1. Mise en pause d'une séance « Intensité maximale ».
2. Remplacement de son créneau par « Force ».
3. Reprise et validation de l'ancienne séance.
4. L'accueil affiche « Séance terminée ».

La séance « Force » n'a jamais été effectuée.

**Impact.** Planning incorrect et disparition d'une séance pourtant prévue.

**Correction — M.** Protéger le créneau correspondant à une séance active ou en pause. Lors d'un véritable remplacement, attribuer une nouvelle identité au créneau. Vérifier la correspondance avant de le considérer comme terminé.

## I09 — Modifier le rythme peut remettre la progression à zéro

**Fichiers** — `src/Setup.tsx:488-509` · `src/schedule.ts:43-53, 99-121` · `src/programs.ts:641-662`

**Constat — reproduit.** Sélectionner de nouveau « Jours fixes » alors que ce mode est déjà actif remplace la date d'ancrage par aujourd'hui.

Dans une autre simulation, passer d'un rythme régulier commençant en janvier 2027 à des jours fixes a conservé cette date future. Les cinq séances suivantes renvoyaient toutes la position zéro.

**Impact.** Répétition des mêmes exercices, perte de la progression prévue et retour involontaire à la phase Découverte.

**Correction — M.** Préserver l'ancre lors d'une resélection. Définir explicitement la migration entre deux modes et conserver la position acquise dans le programme. Ajouter des tests pour les transitions entre les trois rythmes.

## I10 — Les records chronométrés peuvent être enregistrés avec une durée fictive

**Fichiers** — `src/Player.tsx:241-250, 387-415, 478-500` · `src/engine.ts:326-344`

**Constat — reproduit.** Le bouton central valide immédiatement tous les exercices, y compris les tests de répétitions chronométrés.

J'ai validé après une seconde un test prévu pour 30 secondes, puis saisi 14 répétitions.

L'entrée enregistrée contenait les valeurs suivantes.

| Champ | Valeur |
|---|---:|
| Temps réellement comptabilisé | 1 seconde |
| Durée du record | 30 secondes |
| Répétitions | 14 |
| Séance écourtée | Non |
| Séance incomplète | Non |

**Impact.** Records faussés et comparaisons futures incohérentes.

**Correction — S.** Pour `interval === 'test'`, autoriser l'enregistrement du record uniquement après expiration complète du chrono. Conserver une possibilité distincte d'interrompre le test sans enregistrer de record comparable.

## I11 — Toute l'application est sérialisée et sauvegardée chaque seconde

**Fichiers** — `src/Player.tsx:52-76` · `src/main.tsx:52-71, 121-128, 197-207, 295-297` · `src/storage.ts:39-56`

**Constat — mesuré en mémoire.** Le lecteur vérifie le temps cinq fois par seconde et actualise l'état racine chaque seconde écoulée. Chaque changement de `data` provoque une sérialisation complète suivie d'une écriture synchrone dans `localStorage`.

Cela inclut le profil, les programmes, le planning, les anciennes séances et toutes les étapes du lecteur.

Simulation avec des séances de 20 minutes contenant 24 séries :

| Historique simulé | Taille JSON par sauvegarde | Volume sérialisé sur 20 min |
|---:|---:|---:|
| 0 séance | 12 Ko | 14 Mo |
| 365 séances | 412 Ko | 495 Mo |
| 1 000 séances | 1,11 Mo | 1,33 Go |

Une simulation React distincte confirme dix écritures pour dix secondes de fonctionnement.

Ces chiffres représentent le volume logique traité par JavaScript. Ils ne constituent pas une mesure des écritures physiques sur la mémoire flash.

**Impact.** Coût croissant avec l'ancienneté du profil, consommation CPU, allocations mémoire, risque de saccades et de saturation du stockage.

**Correction — M**

- Séparer la progression du lecteur des données permanentes.
- Conserver le chrono dans un état local au lecteur.
- Sauvegarder un point de reprise compact toutes les 5 à 10 secondes.
- Sauvegarder immédiatement aux transitions importantes, à la pause et au passage en arrière-plan.
- Conserver les étapes du programme séparément des compteurs variables.
- À terme, déplacer l'historique vers IndexedDB ou une base SQLite locale si les volumes le justifient.

La miniature de profil est déjà correctement séparée de cette sauvegarde.

## I12 — Certaines anciennes WebView peuvent afficher un écran blanc dès le démarrage

**Fichiers** — `src/main.tsx:59, 108` · `src/engine.ts:272, 280, 294` · `src/ui.tsx:323` · `capacitor.config.ts:1-7` · Capacitor `Bridge.java:106-107, 312-331`

**Constat.** Capacitor accepte par défaut une WebView Android de version 60. Le JavaScript compilé conserve plusieurs appels à `Array.prototype.at()`, notamment dès le premier rendu de `App`.

Cette méthode a été introduite avec [V8 9.2](https://v8.dev/blog/v8-release-92), correspondant à Chrome 92.

La simulation d'un environnement dépourvu de cette méthode provoque immédiatement :

`TypeError: trail.at is not a function`

**Impact.** Certains appareils disposant d'une WebView ancienne peuvent être incapables d'ouvrir HYVOLT, même si la version Android autorise l'installation.

**Correction — S/M.** Définir une version minimale de WebView cohérente avec les fonctionnalités réellement utilisées, prévoir une page d'erreur locale informative et remplacer ou polyfiller les API incompatibles lorsque cela est raisonnable.

Vérifier également `Object.hasOwn`, `flatMap`, les unités `dvh` et les sélecteurs CSS `:has()`.

## I13 — Les plugins Android critiques ne disposent pratiquement d'aucun test natif

**Fichiers** — `android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java:12-17` · `android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java:16-25` · `.github/workflows/build-apk.yml:29-45`

**Constat.** Le test unitaire Android vérifie que 2 + 2 vaut 4. Le test instrumenté vérifie le nom du package.

Les tests TypeScript simulent les plugins Capacitor. Le workflow compile l'APK et vérifie les animations, mais n'exécute aucune suite native sur émulateur.

**Impact.** Une modification cassant la vérification d'un APK, les permissions ou le maintien de l'écran peut passer les 68 tests actuels.

**Correction — M/L.** Ajouter progressivement des tests Android pour les six parcours essentiels.

- Refus d'un APK incompatible.
- Refus d'une version antérieure.
- Validation du cache de téléchargement.
- Retour depuis les autorisations d'installation.
- Activation et libération de `ScreenOn`.
- Respect du mode silencieux et des permissions de notification.

Compléter avec un test de démarrage de l'APK synchronisé sur émulateur.

## I14 — Le lecteur masque des informations essentielles aux lecteurs d'écran

**Fichiers** — `src/Player.tsx:190-202, 241-278` · `src/Planning.tsx:867-879` · `src/Setup.tsx:407-415` · `src/Extras.tsx:232-239`

**Constat.** Le bouton central du lecteur possède un `aria-label` générique « Valider cet exercice ». Celui-ci remplace le nom accessible calculé depuis son contenu, dont le nom de l'exercice et le nombre de répétitions.

Le bouton de série possède également le nom accessible « Calendrier », sans le nombre de jours.

Les barres de progression de préparation et d'onboarding n'ont pas de nom accessible explicite.

Le comportement de remplacement du contenu par `aria-label` est documenté par le [W3C](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/).

**Impact.** Un utilisateur de TalkBack risque de ne pas connaître l'exercice ou son objectif au moment de le valider.

**Correction — S/M.** Donner au bouton un nom contenant le mouvement, la cible et l'action. Annoncer les changements d'étape dans une région accessible, sans annoncer chaque seconde. Nommer les progressions et inclure la valeur de la série dans le bouton calendrier.

## I15 — Le dépôt public contient des informations personnelles et des notes initialement destinées à un dépôt privé

**Fichiers** — `docs/DECISIONS.md:42-67, 213-236` · `docs/ALPHA_BRIEF.md:113-129` · `android/.gitignore:55-58`

**Constat.** Les documents publics contiennent des retranscriptions personnelles, des informations sur des services utilisés par Gary, des décisions internes et des indications sur l'organisation du développement.

`DECISIONS.md` indique encore que le dépôt est privé alors que GitHub confirme sa visibilité publique.

Les exclusions de fichiers `.jks` et `.keystore` sont commentées dans `.gitignore`.

Je n'ai trouvé aucun jeton GitHub, clé API classique ou fichier `.env` suivi dans les sources auditées. La clé Android publique reste l'exception connue.

**Impact.** Exposition inutile d'informations personnelles et risque de publication accidentelle d'une future clé réellement privée.

**Correction — S.** Conserver publiquement les décisions produit utiles, anonymiser les comptes rendus et déplacer les notes personnelles hors du dépôt public. Activer les exclusions des futurs fichiers de signature privés, avec une exception explicite pour le fichier Base64 d'alpha assumé.

Une suppression dans une future version ne ferait pas disparaître automatiquement les contenus déjà présents dans l'historique Git.

---

# 🟡 Mineur

## M01 — La validation des séances sauvegardées reste incomplète

**Fichiers** — `src/storage.ts:103-123, 203-217, 455-484` · `src/Player.tsx:97-105, 233-237`

**Constat — reproduit.** La validation accepte certains types d'étapes inconnus et certaines combinaisons incohérentes. Une séance constituée d'un repos final avec un compte à rebours actif est acceptée, puis provoque une exception lors de la reprise.

Les champs `reps`, certains indices et plusieurs propriétés historiques ne sont pas systématiquement contrôlés.

**Impact.** Une sauvegarde partiellement endommagée peut rendre la reprise impossible.

**Correction — M.** Valider les variantes exactes de `Step`, les indices, les compteurs et les relations entre étapes. Rejeter uniquement la séance invalide et préserver les autres données.

## M02 — Les comptes à rebours allongent sensiblement le temps réel des séances

**Fichiers** — `src/engine.ts:223-295, 346-375` · `src/Extras.tsx:188-191` · `README.md:68`

**Constat.** Les trois secondes de départ sont exclues de `elapsed`, y compris entre deux exercices chronométrés consécutifs sans repos.

Résultats simulés pour « Endurance fondamentale », première séance, sans phases facultatives :

| Plafond choisi | Temps annoncé par les étapes | Temps réel simulé |
|---:|---:|---:|
| 30 min | 29 min 15 s | 31 min 12 s |
| 60 min | 58 min 30 s | 62 min 24 s |
| 180 min | 180 min | 192 min |

Le README définit actuellement un plafond de temps actif. Le moteur respecte cette définition.

**Impact.** L'utilisateur ayant un créneau réellement limité peut dépasser son temps disponible.

**Correction — M.** Afficher une estimation du temps réel incluant les départs supplémentaires. Si le plafond doit représenter le temps total disponible, intégrer ces départs dans le budget de génération. Cette seconde option modifierait explicitement la définition actuelle du plafond.

## M03 — Les explications d'adaptation ne correspondent pas toujours aux règles du moteur

**Fichiers** — `src/ui.tsx:215-220` · `src/engine.ts:111-135, 160-200, 233-244` · `src/Player.tsx:501-507`

**Constat.** Le texte annonce systématiquement une répétition ou trois secondes d'effort supplémentaires et deux secondes de repos en moins par palier.

Pourtant :

- Les tests « Intensité maximale » conservent une durée définie par leur phase.
- En EMOM, un effort augmenté de trois secondes réduit le repos de trois secondes.
- Les circuits personnalisés conservent les quantités saisies manuellement.

**Impact.** L'utilisateur peut penser que l'adaptation ne fonctionne pas.

**Correction — S.** Adapter le message au type de programme, ou indiquer une tendance générale lorsque la variation exacte dépend de la séance suivante.

## M04 — Les rappels peuvent être dupliqués et sont entièrement recréés à chaque modification

**Fichiers** — `src/native.ts:10-30, 58-83` · `src/Settings.tsx:283-379` · `src/main.tsx:150-166`

**Constat — reproduit.** Le moteur déduplique les délais d'une journée, mais pas les dates finales.

Un programme quotidien à 8 h avec deux délais de 0 et 1 440 minutes produit 181 notifications pour seulement 91 instants distincts.

Le code construit toutes les dates sur 91 jours, les trie puis conserve les 400 premières. L'interface permet jusqu'à 1 441 délais différents, représentant théoriquement plus de 130 000 dates intermédiaires.

Chaque reprogrammation commence par annuler toute la file existante.

**Impact.** Alertes simultanées, appels natifs inutiles, réveils supplémentaires et réduction de l'horizon de planification.

**Correction — M.** Dédupliquer les timestamps définitifs, arrêter la génération lorsque l'horizon utile est suffisamment couvert et conserver des identifiants stables pour modifier seulement les notifications nécessaires. Regrouper les demandes de reprogrammation rapprochées.

## M05 — La réinitialisation complète ne supprime pas explicitement les notifications déjà affichées

**Fichiers** — `src/main.tsx:84-93, 150-166` · `src/storage.ts:65-69` · `src/native.ts:58-67` · `src/Settings.tsx:188-219`

**Constat.** La réinitialisation efface les clés Web et entraîne l'annulation des notifications programmées. Elle n'appelle pas `removeAllDeliveredNotifications()`.

Le plugin Android conserve explicitement les notifications déjà délivrées lors d'une annulation de programmation, dans `LocalNotificationManager.kt:383-420`.

**Impact.** Des rappels déjà affichés peuvent rester visibles après avoir demandé l'effacement complet.

**Correction — S.** Ajouter un nettoyage natif explicite des notifications programmées et délivrées lors du reset, avec traitement des erreurs.

## M06 — Le stockage personnel mérite une politique de conservation plus précise

**Fichiers** — `src/storage.ts:39-68, 427-454` · `src/main.tsx:121-128` · `android/app/src/main/AndroidManifest.xml:4-10`

**Constat.** Profil, données corporelles, douleurs, historique et photo sont stockés sans chiffrement applicatif. Les anciennes clés `hyvolt.v2` et `hyvolt.v3` sont conservées après migration jusqu'à une réinitialisation complète.

`allowBackup="false"` constitue une protection utile. Android précise néanmoins que certains fabricants peuvent continuer à autoriser les transferts directs entre appareils. [Documentation Android sur les sauvegardes](https://developer.android.com/identity/data/autobackup).

**Impact.** Conservation de données anciennes devenues inutiles et confidentialité dépendant essentiellement de la protection du téléphone.

**Correction — M.** Supprimer les anciennes clés uniquement après vérification d'une migration réussie et d'une sauvegarde de récupération. Définir explicitement les règles `dataExtractionRules` pour Android récent. Étudier un stockage chiffré adossé à Android Keystore avant une diffusion plus large.

Tout cela peut rester entièrement local.

## M07 — Absence de politique CSP et périmètre FileProvider légèrement trop large

**Fichiers** — `index.html:1-15` · `capacitor.config.ts:1-7` · `android/app/src/main/res/xml/file_paths.xml:1-5`

**Constat.** Aucune Content Security Policy n'est définie. Le FileProvider autorise le partage du dossier `Pictures/` ainsi que du cache `updates/`.

La photographie de profil est actuellement importée avec un champ fichier sans attribut `capture`, puis conservée dans `localStorage`. Le chemin Android `Pictures/` n'est donc pas utilisé directement par cette fonctionnalité.

Je n'ai identifié aucune injection HTML exploitable dans les composants examinés.

**Impact.** Défenses supplémentaires absentes en cas d'introduction ultérieure de contenu dynamique non fiable.

**Correction — S/M.** Définir une CSP compatible avec Capacitor, limitée aux ressources locales, aux images `data:` et `blob:` et à l'API GitHub pour les connexions Web. Tester les styles et le pont natif. Retirer le chemin `Pictures/` si les tests confirment son inutilité avec le sélecteur Android.

## M08 — Les photos sont décodées intégralement avant réduction

**Fichier** — `src/Account.tsx:16-42, 62-75`

**Constat.** La photo originale est ouverte avec `new Image()` et `image.decode()` avant son redimensionnement à 256 pixels maximum. Aucun plafond sur la taille du fichier source n'est défini.

Une image de 48 mégapixels représente théoriquement environ 192 Mo sous forme RGBA non compressée. Le décodeur peut optimiser cette consommation selon l'appareil.

**Impact.** Un pic mémoire important reste possible sur un téléphone modeste avec une photo haute résolution.

**Correction — S/M.** Limiter raisonnablement les fichiers acceptés et utiliser un décodage redimensionné lorsque la WebView le permet, ou un échantillonnage natif Android. Conserver le recadrage et le réencodage JPEG existants.

## M09 — Les miniatures utilisent les animations complètes et la recherche recrée les images

**Fichiers** — `src/animations.tsx:23-45, 66-73` · `src/Library.tsx:127-190` · `src/style.css:731-735, 1642-1677`

**Constat.** Les miniatures de 44 × 44 pixels utilisent les mêmes WebP animés de 480 × 360 que le lecteur.

La bibliothèque ouverte contient 41 exercices et 14 images animées. Le chargement différé est déjà activé.

La recherche utilise `key={query}`, ce qui démonte puis recrée toutes les catégories à chaque caractère. J'ai confirmé le remplacement d'une image dont le résultat restait pourtant identique.

La préférence de réduction des mouvements désactive les animations CSS mais n'arrête pas les WebP.

**Impact.** Décodages et reconstructions DOM évitables, avec une consommation potentielle de batterie et de mémoire.

**Correction — M.** Conserver les animations complètes dans le lecteur et les fiches. Limiter l'animation des miniatures réellement visibles, proposer une image statique lorsque la réduction des mouvements est demandée et utiliser des identifiants React stables.

Ne pas supprimer les animations actuelles qui constituent une amélioration importante de l'alpha 9.

## M10 — Les roues numériques génèrent jusqu'à 1 482 éléments DOM

**Fichiers** — `src/ui.tsx:258-338` · `src/Extras.tsx:637-661` · `src/Setup.tsx:302-312` · `src/Settings.tsx:349-360`

**Constat — mesuré dans React.**

| Écran | Graduations présentes dans le DOM |
|---|---:|
| Calibration sans barre de traction | 1 006 |
| Création d'un circuit | 1 482 |
| Une roue de délai maximal de rappel | 1 441 |

`useMemo` évite déjà une partie des reconstructions JSX. Toutes les graduations existent néanmoins simultanément dans le DOM.

**Impact.** Coût de montage, de mise en page et de mémoire pour des valeurs majoritairement invisibles.

**Correction — M.** Virtualiser les grandes roues en conservant une largeur de défilement totale et seulement les graduations proches de la sélection. Préserver le comportement tactile, le scroll-snap et les commandes clavier.

## M11 — L'historique est parcouru à répétition et affiché intégralement

**Fichiers** — `src/main.tsx:63-71, 197-198` · `src/storage.ts:30-36` · `src/Planning.tsx:818-835, 931-937` · `src/History.tsx:33-41, 97-114` · `src/Statistics.tsx:159-164`

**Constat.** `pending()` filtre l'historique complet à chaque appel. La vue mensuelle peut ainsi effectuer jusqu'à 31 parcours de l'historique pour un rendu.

Le composant racine reconstruit également l'ensemble des dates entraînées à chaque modification du chrono. L'historique déplié monte toutes les entrées.

**Impact.** Dégradation progressive des performances pour les utilisateurs réguliers.

**Correction — M.** Construire une fois par modification de l'historique un index `Map` par date et créneau. Mémoïser les statistiques et les dates entraînées. Afficher l'historique par groupes de 30 à 50 entrées.

## M12 — Quelques économies de poids restent possibles sur les polices et le démarrage

**Fichiers** — `src/main.tsx:13-51` · `src/style.css:1-7` · `android/app/build.gradle:27-34`

**Mesures vérifiées dans le dossier `dist` existant**, dont les tailles correspondent aux journaux Vite officiels.

| Ressource | Taille brute |
|---|---:|
| 14 WebP animés | 1 827 518 octets |
| JavaScript principal | 377 293 octets |
| JavaScript complémentaire | 4 544 octets |
| Polices WOFF2 | 94 612 octets |
| Polices WOFF | 39 288 octets |
| CSS | 25 641 octets |
| SVG et HTML | 2 320 octets |
| **Total Web** | **2 371 216 octets** |

Les animations représentent 77,1 % des ressources Web brutes. La bibliothèque Barlow embarque les formats WOFF et WOFF2 pour les mêmes variantes.

Le JavaScript principal représente environ 123,57 Ko après compression gzip. Les principaux écrans sont importés statiquement au démarrage.

La variante distribuée ne bénéficie pas d'une configuration explicite de réduction du code Android.

**Impact.** Quelques dizaines de kilo-octets facilement récupérables, avec une marge d'amélioration supplémentaire sur le chargement initial et la partie native.

**Correction — S/M.** Importer explicitement les deux fichiers Barlow WOFF2, économisant 39 288 octets bruts. Évaluer `React.lazy` pour les statistiques et les écrans secondaires. Tester R8 et la réduction des ressources sur une variante alpha dédiée, en vérifiant les plugins Capacitor.

Je déconseille de dégrader davantage la qualité des WebP à ce stade.

## M13 — Certains titres automatiques restent dans l'ancienne langue

**Fichiers** — `src/Extras.tsx:88-96, 124-132` · `src/programs.ts:686-705` · `src/Statistics.tsx:65-68`

**Constat — reproduit.** Une séance libre générée en français conserve le titre automatique « Séance libre · Corps entier » après passage de l'application en anglais.

Les statistiques regroupent les meilleurs temps par nom affiché.

**Impact.** Historique partiellement bilingue et risque de séparation des statistiques d'un même type de séance.

**Correction — S/M.** Distinguer les titres générés des noms saisis manuellement. Stocker un type de séance et une zone pour les premiers, puis traduire au rendu. Utiliser une clé stable pour les statistiques.

## M14 — Les traductions servent d'identifiants techniques

**Fichiers** — `src/circuit.ts:4-7` · `src/animations.tsx:5-26` · `src/programs.ts:30-46, 707-716` · `src/catalog.ts:473-482` · `src/storage.ts:375-425`

**Constat.** Les exercices intégrés sont identifiés par leur nom français dans les circuits et les programmes. Les animations utilisent le nom anglais. Les descriptions reposent partiellement sur leur position dans un tableau parallèle.

Les migrations existantes montrent déjà le coût des renommages.

**Impact.** Une correction de traduction peut casser une animation, une référence de circuit sauvegardée ou un rapprochement historique.

**Correction — L.** Introduire un identifiant stable pour chaque exercice intégré, regrouper les traductions, descriptions et références d'animation dans une même entrée et maintenir une table de migration des anciens noms.

À effectuer progressivement avec des tests de compatibilité des sauvegardes.

## M15 — Quelques fichiers concentrent trop de responsabilités et le typage laisse passer des états impossibles

**Fichiers** — `src/main.tsx:52-599` · `src/Planning.tsx:1-972` · `src/Extras.tsx:50-525` · `src/engine.ts:4-31, 64-72` · `src/style.css:1-1796` · `tsconfig.json:1-12`

**Mesures du code actuel**

| Fichier | Lignes |
|---|---:|
| `style.css` | 1 796 |
| `Planning.tsx` | 972 |
| `programs.ts` | 717 |
| `Extras.tsx` | 665 |
| `Library.tsx` | 626 |
| `main.tsx` | 600 |
| `Setup.tsx` | 592 |
| `Player.tsx` | 565 |
| `storage.ts` | 491 |
| **Ensemble de `src/`** | **13 306** |
| Dont les tests | 3 072 |

Le mode strict TypeScript est actif. Une analyse complémentaire avec `noUncheckedIndexedAccess` a cependant produit **187 diagnostics dans les fichiers applicatifs hors tests**.

Ce chiffre mesure les accès dont la validité n'est pas prouvée au compilateur. Il ne représente pas 187 bugs confirmés.

Les noms très courts `p`, `o`, `d`, `r`, `s`, `l`, les nombreux indices numériques et les assertions `!` compliquent la vérification de certains parcours.

**Impact.** Coût de maintenance croissant, particulièrement lors des migrations et des modifications du planning.

**Correction — L, progressive.**

- Extraire de `main.tsx` la persistance, la navigation, les rappels et la gestion du lecteur.
- Séparer calendrier, édition de journée et semaine dans `Planning.tsx`.
- Renommer `Extras.tsx` selon sa responsabilité principale de préparation.
- Utiliser une union discriminée pour les étapes de séance.
- Introduire des types pour les langues, objectifs, thèmes et zones.
- Activer progressivement `noUncheckedIndexedAccess`.
- Découper le CSS par fonctionnalité sans imposer de changement de framework.

## M16 — Plusieurs tests casseront mécaniquement à la prochaine version

**Fichiers** — `src/alpha3.test.ts:133-150` · `src/alpha5.test.ts:57-63` · `src/alpha7.test.ts:17-24`

**Constat.** Des tests imposent littéralement `0.9.0-alpha.9`, `versionCode 14` et utilisent `v0.9.0-alpha.10` comme exemple de version future.

Lorsque l'application deviendra alpha 10, l'exemple ne sera plus supérieur à la version installée.

**Impact.** Échecs de CI lors des changements de version, même sans régression fonctionnelle.

**Correction — S.** Tester la cohérence entre `package.json`, le lockfile et Gradle directement. Injecter une version installée fictive dans les tests du comparateur et déplacer progressivement les suites `alphaX.test.ts` vers des noms fonctionnels comme `migrations.test.ts` ou `updates.test.ts`.

## M17 — Les instructions de compilation Android locale sont incomplètes

**Fichiers** — `README.md:23-34` · `android/gradlew:216` · `android/gradlew.bat:77` · `android/gradle/wrapper/gradle-wrapper.properties:1-7` · `.github/workflows/build-apk.yml:26-37`

**Constat.** Le README recommande `./gradlew assembleDebug`, mais le fichier `android/gradle/wrapper/gradle-wrapper.jar`, indispensable à cette commande, est absent des 103 fichiers publiés.

Le README ne décrit pas non plus la restauration du keystore depuis le Base64, pourtant effectuée par la CI.

Cette dernière fonctionne parce qu'elle installe Gradle séparément.

**Impact.** Une nouvelle machine de développement ne peut pas reproduire directement la compilation documentée.

**Correction — S.** Fournir un Gradle Wrapper complet avec vérification de l'empreinte de distribution, ou documenter précisément l'utilisation de Gradle 8.14.3 installé séparément. Inclure l'étape de restauration de la signature d'alpha.

---

# Points forts / à ne pas casser

## 1. Le passage aux WebP est réussi sur le plan du poids

| Version | Taille de l'APK |
|---|---:|
| [Alpha 7.1](https://github.com/Garylax/hyvolt/releases/tag/v0.7.1-alpha.7) | 8,41 Mo |
| [Alpha 8](https://github.com/Garylax/hyvolt/releases/tag/v0.8.0-alpha.8) | 8,42 Mo |
| [Alpha 9](https://github.com/Garylax/hyvolt/releases/tag/v0.9.0-alpha.9) | **6,07 Mo** |

**Réduction de 27,85 % entre l'alpha 8 et l'alpha 9.**

Les 14 animations ont été contrôlées directement dans les fichiers WebP.

- Résolution uniforme de 480 × 360.
- Entre 40 et 80 images par animation.
- Boucle infinie contrôlée par les tests.
- Durées comprises entre 4 et 8 secondes.
- Plus petit fichier de 19 732 octets pour la planche.
- Plus gros fichier de 176 836 octets pour les pompes serrées.

`src/animations.test.tsx:26-68` vérifie la correspondance avec le catalogue et le fallback. Le workflow compare également les fichiers originaux, ceux de `dist` et ceux de l'APK.

C'est une excellente précaution contre les régressions de packaging.

## 2. Le téléchargement de mise à jour possède déjà de bonnes protections

**Fichiers** — `ApkUpdater.java:46-145` · `src/releases.ts:32-92`

Le plugin natif réalise plusieurs contrôles pertinents.

- URL initiale limitée au dépôt officiel.
- HTTPS obligatoire.
- Liste explicite des hôtes autorisés après redirection.
- Maximum de cinq redirections.
- Délais de connexion et de lecture.
- Limitation à 100 Mo, également vérifiée pendant la réception.
- Téléchargement par blocs de 32 Ko.
- Exécution sur un thread dédié.
- Vérification de la taille reçue.
- Suppression des fichiers partiels.
- Vérification du package Android, de la version, du `versionCode` et du certificat.
- Réutilisation du cache après une installation interrompue.

Ces mécanismes doivent être conservés lors du renforcement de l'authenticité des mises à jour.

## 3. Les permissions Android sont globalement cohérentes

**Fichiers** — `AndroidManifest.xml:4-42` · manifeste Android de `@capacitor/local-notifications:26-29`

| Permission identifiée | Origine | Justification |
|---|---|---|
| `INTERNET` | HYVOLT | Mises à jour GitHub |
| `VIBRATE` | HYVOLT | Transitions de séance |
| `REQUEST_INSTALL_PACKAGES` | HYVOLT | Installation des APK |
| `POST_NOTIFICATIONS` | Plugin | Rappels |
| `SCHEDULE_EXACT_ALARM` | Plugin | Rappels précis |
| `RECEIVE_BOOT_COMPLETED` | Plugin | Restauration des rappels |
| `WAKE_LOCK` | Plugin | Gestion des notifications |

Il s'agit des permissions identifiées dans les manifestes sources examinés. Le manifeste final fusionné n'a pas pu être extrait du binaire publié.

Aucune demande directe de permission de localisation, microphone, contacts, caméra ou lecture générale du stockage n'a été trouvée dans ces manifestes.

Le FileProvider est non exporté et les autorisations de lecture de l'APK sont limitées à l'intention d'installation.

## 4. Le maintien de l'écran est correctement associé au cycle de vie de la séance

**Fichiers** — `src/Player.tsx:51-76` · `src/native.ts:85-102` · `ScreenOn.java:9-18`

L'application utilise `FLAG_KEEP_SCREEN_ON` pendant la séance active, avec libération lors de la pause et du démontage du lecteur.

Elle suspend également la séance quand le document devient invisible.

Cette approche est adaptée à l'usage sportif. Je conserverais le maintien automatique de l'écran. La priorité énergétique concerne davantage les traitements répétés et les animations que ce comportement volontaire.

## 5. Le chronomètre utilise une base temporelle adaptée

**Fichiers** — `src/Player.tsx:52-76` · `src/engine.ts:346-377`

L'utilisation de `performance.now()` permet de rattraper plusieurs secondes après un retard du thread JavaScript.

Le moteur respecte la pause, les transitions et le budget de temps actif. Les intervalles sont nettoyés au démontage.

Il faut préserver cette logique lors de l'isolation du lecteur. Une simple décrémentation aveugle à chaque `setInterval` constituerait une régression.

## 6. Le plugin audio est sobre

**Fichiers** — `WorkoutAudio.java:11-21` · `src/native.ts:103-142` · `src/sound.test.ts:10-56`

Les sons sont synthétisés localement, sans bibliothèque audio volumineuse.

Le code vérifie le mode silencieux, le volume multimédia et le réglage utilisateur. Un `AudioContext` est réutilisé et les oscillateurs sont arrêtés.

Je n'ai identifié aucun défaut majeur dans ce plugin.

## 7. La confidentialité est cohérente avec le positionnement local

**Fichiers** — `src/Account.tsx:16-75` · `src/storage.ts:54-68` · `src/releases.ts:32-49` · `capacitor.config.ts:1-7`

- Aucun compte utilisateur.
- Aucun backend métier identifié.
- Aucun SDK publicitaire ou analytique identifié.
- Aucun envoi de profil ou d'historique détecté dans les appels réseau applicatifs.
- Miniature JPEG limitée à 256 pixels.
- Révocation correcte de l'URL temporaire d'image.
- Contrôle du préfixe des photos chargées depuis le stockage.
- WebView configurée sur les ressources locales.
- Aucun `allowNavigation` distant configuré.
- Aucun usage applicatif détecté de `dangerouslySetInnerHTML` ou d'`eval`.

La recherche de mises à jour communique nécessairement avec GitHub. Les données d'entraînement ne figurent pas dans les requêtes examinées.

## 8. La couverture fonctionnelle des tests est déjà appréciable

Le projet contient **3 072 lignes de tests sur 13 306 lignes dans `src/`**, soit environ 23 % du volume.

La publication officielle confirme les 68 tests réussis en 4,48 secondes.

Les sujets couverts comprennent notamment :

- Génération des séances et plafonds de durée.
- Exclusions et matériel.
- Séances libres et planifiées.
- Programmes et rotations.
- Variantes EMOM.
- Migrations des anciennes sauvegardes.
- Historique et statistiques.
- Parcours React avec jsdom.
- Utilisation hors ligne.
- Comparaison des versions.
- Notifications et signaux sonores simulés.
- Présence des WebP animés.

Il n'existe pas de mesure de couverture de branches que je puisse annoncer de façon fiable. Le volume de tests représente néanmoins un bon point de départ.

## 9. L'accessibilité de base est déjà prise en compte

**Fichiers** — `src/ui.tsx:33-120, 188-208, 258-364, 397-425` · `src/style.css:89-126, 446-450, 731-735`

Bonnes pratiques présentes :

- Boutons HTML natifs.
- Utilisation fréquente de `aria-pressed`, `aria-expanded` et `role="switch"`.
- Roues numériques accessibles au clavier.
- Dialogues natifs.
- Indicateurs de focus.
- Gestion de la préférence de réduction des mouvements CSS.
- Mise à jour de la langue du document.
- Nombreuses zones tactiles d'au moins 48 pixels.

Les corrections d'accessibilité peuvent donc s'appuyer sur une base existante.

---

# Ordre de traitement recommandé

## Alpha 10 — Sécuriser les données et les mises à jour

**Objectif prioritaire : aucune perte silencieuse de données.**

| Ordre | Travail | Références |
|---:|---|---|
| 1 | Empêcher l'écrasement des sauvegardes invalides | C01 |
| 2 | Corriger les circuits à zéro cycle et ajouter les tests de régression | C01, M01 |
| 3 | Préserver les séances et bilans au changement de date | I07 |
| 4 | Restaurer le caractère obligatoire des mises à jour en ligne | I01, I02 |
| 5 | Corriger les tests dépendants du numéro de version | M16 |
| 6 | Identifier les deux alertes npm | I06 |
| 7 | Fixer le commit de compilation et de publication | I04 |

Je limiterais volontairement les nouvelles fonctionnalités de cette version.

## Alpha 11 — Fiabiliser la progression et les records

- Corriger la validation prématurée des records.
- Protéger les créneaux associés aux séances en pause.
- Préserver la rotation lors des changements de rythme.
- Clarifier la durée réelle des séances.
- Adapter les explications de progression au programme.
- Corriger les titres automatiques bilingues.

**Références —** I08, I09, I10, M02, M03, M13.

## Alpha 12 — Optimiser les performances

- Isoler le chronomètre de l'état global.
- Introduire une persistance compacte des séances actives.
- Indexer l'historique.
- Virtualiser les grandes roues numériques.
- Stabiliser le rendu des miniatures.
- Dédupliquer et optimiser les rappels.
- Réduire les ressources de police inutiles.

**Références —** I11, M04, M08 à M12.

### Mesures de validation recommandées

| Indicateur | Objectif proposé |
|---|---|
| Sauvegardes complètes pendant le chrono | Aucune hors transition fonctionnelle |
| Points de reprise | Toutes les 5 à 10 secondes maximum |
| Historique de test | 365 puis 1 000 séances |
| Séance longue de validation | 60 minutes |
| Notifications simultanées identiques | 0 |
| Régression des animations embarquées | 0 fichier manquant |

## Alpha 13 — Renforcer Android et la distribution

- Distribuer une variante alpha non débogable.
- Restreindre les permissions GitHub Actions.
- Contrôler l'intégrité des téléchargements et des APK en cache.
- Définir les règles de sauvegarde Android.
- Vérifier la compatibilité des WebView anciennes.
- Tester les plugins natifs sur émulateur.
- Corriger le parcours de compilation locale.
- Nettoyer les documents publics.

**Références —** C02, I03, I05, I12, I13, I15, M05 à M07, M17.

Le durcissement de la CI et la désactivation du débogage peuvent être avancés dès l'alpha 10 s'ils restent indépendants des corrections de sauvegarde.

## Avant la bêta — Consolider la structure

- Identifiants indépendants des traductions.
- Découpage des composants les plus volumineux.
- Renforcement progressif des types.
- Tests de couverture et de migrations.
- Audit TalkBack sur appareil physique.
- Décision définitive concernant la signature de distribution et la transition depuis l'alpha.

**Références —** C02, I14, M14, M15.

---

# Conclusion

HYVOLT dispose déjà d'une bonne base pour poursuivre les tests personnels. Je ne vois aucune justification technique à une réécriture générale, à l'ajout d'un serveur ou à l'abandon de Capacitor.

Les trois investissements présentant le meilleur rapport entre effort et bénéfice sont, dans l'ordre :

1. **Empêcher la destruction des sauvegardes.**
2. **Fiabiliser la mise à jour et l'identité des APK.**
3. **Sortir le chronomètre de la sauvegarde globale.**

Le poids de 6,07 Mo est satisfaisant pour les fonctionnalités embarquées. Les animations WebP ne sont plus le principal sujet d'optimisation.

La priorité de la prochaine alpha devrait être la confiance de l'utilisateur dans la conservation de ses séances, de son historique et de sa progression.