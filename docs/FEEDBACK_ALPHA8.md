# Retour alpha 0.8 (Gary, 29 décembre 2026, soir)

- Noms nordiques : mauvaise idée finalement. Garder des noms de programmes/séances classiques, qui disent leur contenu.
- Onglets Programme et Séances : informations fouillis, qui se croisent. Réorganiser ; Muse choisit de garder 1 ou 2 onglets.
- Liste des programmes : nom des séances en blanc.
- Animations : ne marchent toujours pas sur son téléphone (capture 29/12 23h08, Planche : placeholder haltère à la place de la vidéo, alors que la planche fait partie des 14 animées). Le correctif 0.7.1 (lecture blob) ne suffit pas ; changer d'approche et vérifier sur appareil réel.

## Retour 0.9.1 (Gary, 30 décembre 2026)
- Animations WebP : cropées et de mauvaise qualité sur son téléphone (capture Pompes). Cause : sources 16:9 recadrées en 4:3 480×360 à 10 fps. Correction proposée : cadre 16:9 sans crop, résolution et qualité supérieures, échantillon pompes à valider avant de reconvertir les 14.
- Onglet Programme : retirer le segment « À venir », doublon avec Semaine et Calendrier (demandé par Gary le 30/12).
- Process : si Muse trouve un choix de Gary peu pertinent, en discuter avec lui avant de lancer le dev (posé par Gary le 30/12).
- Animation pompes sur genoux : personnage pieds nus, incohérent avec les autres animations en chaussures (relevé par Gary le 30/12). À régénérer ou corriger.
- Même animation : cuisses disproportionnées (Gary, 30/12). Retake avec proportions réalistes et chaussures.
- Référence personnage pour la suite des animations : le mec du pont fessier (proportions, gabarit), image de référence dans docs/samples/reference-pont-fessier.png (Gary, 30/12).
- Chaussures partout sur les animations (Gary, 30/12) : régénérer celles où le personnage est pieds nus, en gardant le gabarit du pont fessier comme référence.
- Animations pieds nus à régénérer avec chaussures (vérifié sur planche contact des 14) : dead bug, pont fessier, pompes sur genoux, planche. Les 10 autres sont déjà en chaussures.
- Mode clair : problème signalé par Gary le 30/12, capture accueil à l'appui (fond à lignes diagonales très présentes). À préciser/corriger.
- Précision Gary 30/12 : en mode clair, certains éléments restent en mode sombre (carte séance noire, pastille Série noire sur l'accueil). Tout doit passer en clair.
- Profil en mode clair : chiffres en vert volt illisibles/laids, doivent être noirs (Gary, 30/12).
- Photo de profil : boutons « Changer la photo » / « Retirer la photo » trop gros ; pouvoir recadrer la photo choisie et prendre une photo directement avec l'appareil (Gary, 30/12).
- Google Flow validé par Gary le 30/12 pour les animations (test pompes sur genoux, 12 crédits, modèle Omni 1.2 Flash), à condition que ça boucle proprement.
- Logo HYVOLT mal adapté au mode clair (Gary, 30/12). Gary demande un PDF complet DA + UX/UI de l'app, niveau vraie entreprise.
- Mode « Système » pour la couleur d'interface semble ne pas fonctionner sur le téléphone de Gary (30/12). À diagnostiquer sur appareil réel (prefers-color-scheme WebView).
- CORRECTION Gary 30/12 : les chiffres du profil n'ont pas à passer en noir. Le problème est le vert olive terne du mode clair : le remplacer par un vrai bon vert lisible, dans toute l'app. Remplace la note précédente « chiffres en noir ».
- Boucle propre Flow validée en méthode : image début=fin (position de départ de l'exercice, chaussures), type Images, 12 crédits par vidéo 4 s 720p Omni 1.2 Flash. Pas de fondu (Gary).
- Figma abandonné par Gary le 30/12 (« on oublie le figma »), commentaires non lus. Vert light : plus électrique que #5C9A00 demandé.
- DA light validée par Gary le 30/12 : mono noir pour texte/icônes, volt uniquement en fonds et sur noir, aucun vert texte alternatif. Logo en cartouche noir avec logo dark dedans, ensemble en angle (sticker penché), position fixe identique sur toute l'app (ne se balade plus gauche/droite), un peu plus petit.
- Bouton retour à droite rejeté par Gary le 30/12 : il doit être sous le logo, à gauche.
- Hiérarchie programmes illisible pour Gary le 30/12 : thème principal + programmes qui le composent + sous-programmes qui composent les programmes. À simplifier/aplatir.
- Navigation : titre d'écran à la place du logo dans les menus, bouton retour en dessous à gauche ; logo réservé à l'accueil (décidé avec Gary le 30/12, remplace logo fixe partout).
- Thème/tendance : doit rester affiché pour que l'utilisateur comprenne pourquoi il fait du sport (Gary, 30/12), mais comme étiquette du programme, pas comme niveau hiérarchique. Phases : Gary ne sait pas de quoi il s'agit, Muse tranche : noms de phases cachés, progression semaine simple.
- Maquette Programme de Claude validée par Gary le 30/12 (« maquette parfaite »), PDF dans workspace/user/files/, rendus docs/samples/maquette-programme-claude-*.png. Garder nos icônes de barre du bas, reste comme la maquette : titre + icône historique, étiquette thème, semaine x sur 4 + séances faites, 4 segments, sélecteur volt, plage dates, jours compacts, carte aujourd'hui avec Commencer la séance, week-end groupé.
- Écrans corrigés Claude (PDF 4 pages, clair) envoyés par Gary le 30/12 : Aujourd'hui, Bibliothèque, Réglages, Bilan. Gary veut tester leur structure en gardant nos icônes et notre DA. Attention : logo présent sur tous ces écrans, contraire à la décision logo accueil seulement.
