# Retour alpha 0.8 (Gary, 29 décembre 2026, soir)

- Noms nordiques : mauvaise idée finalement. Garder des noms de programmes/séances classiques, qui disent leur contenu.
- Onglets Programme et Séances : informations fouillis, qui se croisent. Réorganiser ; Muse choisit de garder 1 ou 2 onglets.
- Liste des programmes : nom des séances en blanc.
- Animations : ne marchent toujours pas sur son téléphone (capture 29/12 23h08, Planche : placeholder haltère à la place de la vidéo, alors que la planche fait partie des 14 animées). Le correctif 0.7.1 (lecture blob) ne suffit pas ; changer d'approche et vérifier sur appareil réel.

## Retour 0.9.1 (Gary, 30 décembre 2026)
- Animations WebP : cropées et de mauvaise qualité sur son téléphone (capture Pompes). Cause : sources 16:9 recadrées en 4:3 480×360 à 10 fps. Correction proposée : cadre 16:9 sans crop, résolution et qualité supérieures, échantillon pompes à valider avant de reconvertir les 14.
