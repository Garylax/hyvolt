# Brief 0.9.5-alpha.9 (versionCode 19)

Gary veut tester la structure des 4 écrans corrigés par Claude, avec nos icônes et notre DA. Maquettes clair : docs/samples/ecrans-corriges-1.png (Aujourd'hui), -2 (Bibliothèque), -3 (Réglages), -4 (Bilan). Regarde-les.

Décision logo : cartouche penché sur Aujourd'hui seulement. Bibliothèque/Réglages/Bilan : titre d'écran en haut à gauche, retour en dessous si sous-écran. Ne pas mettre le logo partout comme les maquettes.

Appliquer la STRUCTURE des maquettes en clair ET sombre, DA noir/volt #c1ed32 en fonds seulement, texte noir en clair, arrondis, boutons pilule, nos icônes existantes (barre du bas et autres), pas celles des maquettes.

- Aujourd'hui : date, titre, pastille Série claire, carte séance du jour claire (lieu, étiquette thème, nom, contenu, grande durée, bouton principal volt pleine largeur « Préparer ma séance »), séance libre secondaire, carte Prochaine séance compacte si elle existe déjà, accès profil/réglages en haut. États repos / plusieurs séances / séance libre conservés.
- Bibliothèque : titre, segments Exercices/Programmes volt, recherche + boutons vue/filtre existants, Tout replier, catégories dépliables avec compteur si possible, lignes exercice en cartes (miniature animation 16:9, nom, matériel/muscles, chevron), bouton Nouvel exercice si la fonction existe déjà, sinon ne pas l'inventer.
- Réglages : titre + retour dessous, sections groupées en cartes avec icônes existantes (Mon profil, Mes préférences, Mon programme, Mes notifications), boutons/lignes pleine largeur, langue, thème Clair/Sombre/Système en segments volt, interrupteurs, vérifier mises à jour, version, réinitialiser en rouge. Toutes les fonctions actuelles conservées.
- Bilan : titre d'état (Séance terminée/écourtée), contexte programme, carte stats 3 colonnes (Temps/Cycles/Séries avec icônes), ressenti 1-5 en cartes sélectionnables, carte Prochaine séance avec adaptation réelle, fatigue en segments, douleur interrupteur, garder l'intensité, bouton principal volt Valider. Reprendre la séance si fonction existante.

Aucune fonction perdue, aucun élément décoratif non fonctionnel, données réelles. Élément de maquette absent de l'app : ne pas l'inventer, le signaler dans ton rapport final.

Version 0.9.5-alpha.9, versionCode 19, synchronisée package.json, package-lock.json, android/app/build.gradle.

Ne pas régresser : Programme 0.9.4, DA light mono, navigation titre/retour, photo profil caméra/recadrage, mode Système natif, correctifs C01/C02, animations WebP 16:9, mise à jour en ligne seulement, pas de PackageInstaller.

Contrôle visuel avant release : régénère les captures tools/visual-check/ clair et sombre, relis les 4 écrans refaits comparés aux maquettes plus écrans principaux, corrige les défauts évidents (padding, débordements, alignements, contrastes, jour actif gris), recapture. Captures locales, ne pas les pousser si elles sont ignorées par git ; vérifie .gitignore.

Tests verts, build OK. Ne pousse pas sur GitHub, ne publie pas de release : je m'en occupe après review. Rapport final : changements, tests, contrôle visuel, écarts vs maquettes, éléments non inventés.
