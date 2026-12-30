# Brief 0.9.1 — correction des 2 points critiques de l'audit

Gary a demandé : « Corrige les points critiques dans la 0.9.0 » (30/12/2026).
Version livrée : **0.9.1-alpha.9, versionCode 15** (jamais republier un numéro interne).
Périmètre : UNIQUEMENT C01 et C02 de `docs/AUDIT_0.9.md` (lis ces deux sections en entier).
Aucun point important/mineur, aucune nouvelle feature, aucune refonte UI.

## C01 — Perte complète profil/historique : correction complète
- Interdire tout circuit à moins d'1 cycle, à la création comme à la sauvegarde.
- Ne jamais remplacer un brouillon par une génération vide.
- Exiger au moins une vraie étape `work` avant sauvegarde ou lancement.
- Valider le programme avant insertion dans `data.programs`.
- Distinguer première installation et sauvegarde existante illisible ; empêcher toute
  réécriture automatique après échec de lecture (jamais écraser une sauvegarde
  existante par un profil neuf). L'app doit rester utilisable et le signaler
  clairement si elle ne peut pas relire les données, sans les détruire.
- Récupérer les parties valides, isoler individuellement les entrées invalides
  (une entrée historique invalide ne doit pas tout effacer ; idem programme invalide).
- Tests : régression reproduisant le parcours complet de l'audit (programme
  Intensité maximale, zone poussée exclue, circuit personnel planifié corps entier
  avec échauffement/étirements, suppression des exos, « Générer un circuit », ajout
  manuel squats, sauvegarde, redémarrage : profil et historique intacts), plus
  lecture corrompue et partiellement invalide.

## C02 — Clé de signature publique : mitigations alpha
- NE PAS retirer ni changer la clé actuelle (déjà publique, historique git ; la
  changer casserait l'installation par-dessus). Rotation = migration avant bêta.
- Récupérer l'empreinte SHA-256 (digest) de l'asset APK depuis l'API GitHub et la
  contrôler avant installation, cache compris. Mismatch = refus d'installation,
  message clair FR/EN dans l'app, app utilisable. Si le digest est absent de l'API,
  ne pas bloquer une mise à jour légitime (comportement à documenter dans le code/test).
  Tests sur ce contrôle (match, mismatch, cache, digest absent).
- README : seuls les APK du dépôt officiel doivent être utilisés ; risque résiduel
  documenté honnêtement + migration de signature prévue avant bêta/distribution large.
- Pas de manifeste signé par une seconde clé dans cette version (pas de nouveau
  secret bricolé) ; le laisser en recommandation dans le README.

## Version et livraison
- 0.9.1-alpha.9 / versionCode 15 synchronisés : package.json, package-lock.json,
  android/app/build.gradle (versionName + versionCode), et tout test qui fige la version.
- Tests verts (`npm test`), build OK (`npm run build`).
- Ne pas régresser : noms classiques, 3 onglets, animations WebP, mise à jour
  seulement si en ligne, démarrage libre hors-ligne, aucun écran bloquant hors
  installation confirmée, pas de PackageInstaller.
- Ne pas pousser, ne pas publier : l'orchestrateur s'en charge après review.
