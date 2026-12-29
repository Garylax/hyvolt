# Brief alpha 0.9 (go Gary, 29 décembre 2026 au soir)

Lis d'abord docs/FEEDBACK_ALPHA8.md. Version cible : 0.9.0-alpha.9, versionCode 14,
synchronisée dans package.json, package-lock.json, android/app/build.gradle.
Ne pousse rien sur GitHub, ne publie rien : Muse s'en charge après review.
Lance npm test et npm run build à la fin, corrige jusqu'au vert.

## 1. Noms classiques (fini le nordique)
Ids internes inchangés, migration douce (planning, historique, records préservés) :
Valkyrie→Récupération active, Freya→Mobilité & gainage, Asgard→Endurance
fondamentale, Bifrost→Volume long, Midgard→Cardio-training, Loki→HIIT,
Fenrir→Endurance musculaire, Valhalla→Hypertrophie, Thor→Force,
Ragnarök→Intensité maximale. Équivalents EN clairs (Active recovery,
Mobility & core, Aerobic base, Long volume, Cardio training, HIIT,
Muscular endurance, Hypertrophy, Strength, Max intensity).
Descriptions réécrites courtes, sans aucune référence nordique.
Aucun nom nordique dans l'UI ; la migration des anciennes données peut les
connaître en interne. Vérifie aussi les noms sauvegardés dans l'historique
(savedName) : ils doivent s'afficher avec les nouveaux noms.

## 2. Navigation : un seul onglet Programme
Fusionne les onglets Programme et Séances en UN onglet « Programme ».
Résultat : 3 onglets Aujourd'hui / Programme / Bibliothèque.
Audite ce que font les écrans actuels (Planning.tsx, History.tsx, main.tsx)
pour ne perdre AUCUNE fonction : calendrier, séances à venir, bouton gris
Historique, vue semaine, modification du planning, multi-séances par jour,
préparer une séance, détail d'un jour, suppression d'une séance d'historique.
Chaque information une seule fois, ordre logique, pas fouillis.
Tous les liens internes (icône série/flamme, prochaine séance, boutons
existants) mènent au bon endroit dans le nouvel onglet.
Attention : ne supprime ni ne remplace aucun autre écran (Accueil,
Bibliothèque, profil, stats restent comme ils sont).

## 3. Liste des programmes
Dans la Bibliothèque, noms des séances en blanc (thème sombre ; en thème
clair, garde un contraste lisible équivalent, pas de blanc sur blanc).

## 4. Animations en WebP animé (plus de MP4)
Les vidéos MP4 ne se lisent pas sur le téléphone de Gary (placeholder).
Convertis les 14 MP4 de public/videos/ en WebP animé avec ffmpeg
(libwebp_anim, boucle infinie), par exemple fps=10, 480x360 (4:3),
qualité ~65 : ajuste si le poids total dépasse ~2 Mo ou si le mouvement
devient illisible. Place-les dans public/animations/<slug>.webp.
Affiche-les en <img> (composant dans src/videos.tsx ou renommé proprement),
boucle automatique native de l'image, aucun autoplay/codec vidéo.
Fallback placeholder haltère uniquement si l'image est absente ou en erreur.
Supprime les MP4 de public/videos/ et le code blob/fetch devenu inutile.
Mets à jour le workflow .github/workflows/build-apk.yml : l'étape de
vérification doit contrôler les WebP (cmp source/dist/APK), plus les MP4.
Mets à jour les tests vidéos en conséquence.

## À ne pas régresser
4 tendances (Polyvalence, Muscle, Endurance, Remise en forme) ; que de vrais
exos crossfit/fitness (pas de marche/vélo/course) ; libellés de séances par
contenu ; phase Découverte ; bibliothèque catégories dépliées + Tout replier ;
bouton Annuler création custom ; check sauvegarde ; série en blanc ; icône
profil blanche ; stats Résumé/Graphe ; 3-2-1 sonore + réglage ; adaptation
ressenti ; mise à jour seulement si en ligne, démarrage libre hors-ligne ;
pas de PackageInstaller ; clé de signature android/debug.keystore.b64 intacte.

## Tests
Ajoute/ajuste des tests : nouveaux noms affichés (FR/EN), aucun nom nordique
dans les libellés UI, navigation 3 onglets avec fonctions Programme+Séances
présentes, animations WebP référencées pour les 14 exercices et fallback.
