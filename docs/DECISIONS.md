# HYVOLT — Décisions à prendre avant de coder

> Checklist canonique du projet. Numérotation stable : on ne renumérote jamais.
> Chaque point : **ouvert**, **tranché** (avec la décision) ou **en attente**.
> La mention « défaut proposé » est la recommandation de Muse : Gary peut valider
> en bloc (« défauts OK sauf… ») ou trancher point par point.
> >
> Créé le 24 décembre 2026. Aucun développement ne démarre avant validation du
> périmètre MVP (points 1 à 8 et 52 à 56 au minimum).

## A. Vision et périmètre

1. **Pour qui ?** Toi seul au départ, ou pensée dès le début pour d'autres
   utilisateurs (amis, public) ? — Défaut proposé : toi seul en V1, architecture
   prête pour ouvrir ensuite.
Moi seulement pour commencer
2. **Objectif n°1 de l'app** : te faire progresser en polyvalence muscle +
   endurance, ou remplacer Freeletics/Campus au quotidien ? — Défaut : les deux,
   polyvalence d'abord.
L'objectif est pour moi de mettre en place une routine de sport. Actuellement je fais quelques pompes et quelques tractions par jour mais j'aimerais bien avoir une vraie routine. Et je pense que avoir une application comme Freeletics, déjà ça va de 1, ça va pouvoir me cadrer, du coup me donner des séances à faire sans avoir à réfléchir aux exercices que j'ai à faire ni à quand les faire dans la semaine. Je aurai la notification et que ce sera comme ça, pas autrement. Et par la suite après ça va être de diversifier les programmes, donc faire un peu plus de cardio par exemple si je prépare une course, plus de haut du corps, etc...
3. **Ce que l'app ne fera jamais** (anti-périmètre) : nutrition ? social ?
   classement entre amis ? Défaut proposé : pas de nutrition ni de social en V1.
pour la v1, on ne fais que les programmes de sport. je veux que la fonction principale soit parfaite avant de commencer le reste.
4. **Langue** : français uniquement, ou anglais prévu ? — Défaut : français,
   textes prêts à traduire.
Français et anglais.
5. **Plateformes** : PWA installable sur ton Android d'abord ? Desktop aussi ?
   iOS un jour ? — Défaut : PWA mobile d'abord, responsive desktop ensuite.
Apk mobile Android pour la V1. Uniquement mobile.
6. **Hors-ligne** : la séance doit-elle marcher sans réseau (salle, parc) ? —
   Défaut : oui, séance et programme en cache, synchro au retour du réseau.
Parfait
7. **Compte utilisateur** : connexion obligatoire, ou usage local sans compte en
   V1 ? — Défaut : sans compte en V1, données locales + sauvegarde exportable.
Sans compte enregistré en local
8. **Modèle économique** : gratuit perso, ou future monétisation envisagée
   (abonnement, freemium) ? — Défaut : gratuit, aucune contrainte commerciale V1.
C'est que pour moi pour le moment.

## B. Profil et questionnaire de départ

9. **Questionnaire d'onboarding** : on reprend les 9 questions de la V1 Muse, ou
   on le repense ? — Défaut : repartir de la V1, l'ajuster ensemble.
Je veux un onboarding complet qui pose des questions précises sur la personne pour vraiment cerner de son besoin, donc le nombre de séances qu'il fait déjà par semaine, leur durée, l'objectif du coup du nombre de séances et l'objectif de la durée par séance à peu près aussi connaître le matériel donc savoir si la personne fait en salle ou dans un autre lieu si elle fait dans un autre lieu faut qu'elle puisse lister le le son matériel et entre guillemets présélectionner des lieux par exemple maison avec des haltères et une table et la salle avec tout matériel disponible par exemple
10. **Objectifs proposés** : polyvalence, muscle, endurance, perte de poids,
    remise en forme, performance badminton ? Lesquels garder/ajouter ?
Au début, pour la V1, on veut garder un truc général et par la suite on aura un coach IA qui te permettra de par exemple cibler, comme tu dis, pour une performance badminton. Mais pour le start, je veux vraiment pouvoir avoir des programmes assez larges.
11. **Niveau** : auto-évaluation, tests physiques (max pompes/tractions, course),
    ou les deux ? — Défaut : les deux, tests courts et optionnels.
Moi j'aime bien l'idée d'avoir une première séance test, donc petit échauffement, pour quand même mettre la personne en route et après par exemple elle doit faire son maximum de pompes à la suite avec moins de on va dire 2 secondes entre chaque répétition jusqu'à l'échique musculaire pour connaître à peu près sa maximum possible théorique et enfin pratique plutôt et voilà. Et si la personne ne peut pas faire ça, elle peut quand même faire du déclaratif.
12. **Matériel disponible** : poids du corps seul, barre de traction, haltères,
    salle complète ? L'app doit-elle s'adapter au lieu du jour (maison/salle) ?
Ça, je t'en ai parlé plus tôt du coup de pouvoir donner en fonction de son matériel et tout ça regarde dans la catégorie onboarding.
13. **Temps par séance** : choix fixe (20/30/45/60 min) ou variable selon le jour ?
Normalement la personne pourra sélectionner un objectif de temps pour ses séances, par exemple 10 minutes le lundi, 20 minutes le mardi, 30 minutes le mercredi, etc. Et pouvoir s'adapter en conséquence donc tu feras ça et on mettra dans l'application un bouton pour dire j'ai plus de temps ou j'ai moins de temps que prévu mais voilà donc si on dit une séance de 10 minutes faut vraiment pas que ça fasse plus de dix minutes parce que par exemple moi si je dis que j'ai envie de faire ça avant d'aller à limiter bah faut que j'ai le temps de le faire et du faux du coup faut pas que ça dépasse
14. **Jours d'entraînement** : nombre par semaine, jours fixes ou flexibles ?
    Le badminton du mercredi compte-t-il comme séance dans le programme ?
On pourra donner au coach, enfin à l'application du coup le nombre d'entraînements souhaité ou pas, ou on pourra laisser complètement le coach gérer, c'est le coach qui va suggérer et après nous on va valider oui ou non et personnaliser en fonction de ce qu'on fait déjà et par la suite quand on aura le coach chair on pourra lui dire bah je fais déjà une séance de sport où on peut mettre déjà on pourra rajouter dans notre planning les séances de sport qu'on fait déjà par exemple on pourra mettre mercredi séance de sport qui comprend du cardio du coup on va dire pour le badminton.
15. **Blessures / limitations** : zones à éviter à déclarer ? Douleurs à signaler
    après séance ?
Euh oui, on fait un test avant et après la séance avant et après la séance pour savoir s'il y a eu des blessures ou pas.
16. **Données perso** : âge, taille, poids, sexe demandés ? Lesquels sont vraiment
    utiles au programme ? — Défaut : le minimum utile, tout optionnel.
Euh ouais, tu demandes euh voilà c'est parfait, minimum nécessaire et tout optionnel.
17. **Re-questionnaire** : à quelle fréquence l'app redemande objectif/niveau
    (fin de programme, tous les mois, jamais) ?
A chaque fin de séance on a du coup la demande du coup sur les ressentis musculaires du coup douleur et tout ça et aussi un ressenti sur la séance si on se sent entre guillemets normal trop fatigué ou etc et du coup la séance et les séances vont s'adapter en fonction de ça ou d'un objectif qui est prévu. Si on dit j'ai un 10 km dans deux jours et que la personne est très fatiguée on va quand même réduire pour faire un espèce d'affûtage ou je sais pas quoi et voilà

## C. Programmes et séances

18. **Structure des programmes** : cycles de combien de semaines (4, 6, 8) ?
    Semaine de décharge prévue ? — Défaut : 6 semaines, comme la V1.
Heu regarde ce que je t'ai dit avant sur les programmes, ça devrait suffire. Si y'a besoin, tu reposes des questions.
19. **Types de séances** : force poids du corps, HIIT, course (fractionné, sortie
    longue), mobilité, badminton ? Lesquels en V1 ?
Pour les programmes et séances, normalement, je t'ai déjà dit tout ce qu'il y avait à savoir plus haut, donc voilà.
20. **Course à pied** : incluse dans HYVOLT ou laissée à Campus/autre app ?
    Si incluse : GPS, allure, distance, ou simple chrono + consignes ?
Pour la v1, uniquement fitness.
21. **Pompes/tractions quotidiennes** : ton rituel du matin (+2/jour, géré par
    Instinct) entre-t-il dans HYVOLT, ou reste-t-il séparé ? — Point de
    coordination avec Instinct à trancher explicitement.
Indépendant des programmes.
22. **Génération des séances** : programme fixe écrit à l'avance, généré par
    règles, ou généré par le coach IA ? — Défaut : règles déterministes d'abord,
    IA en ajustement.
Première version d'application sans coach IA.
23. **Progression** : comment la difficulté monte (répétitions, séries, variantes
    plus dures, repos plus courts) ? Progression automatique ou validée par toi ?
C'est toi qui vois ça, c'est toi le développeur, c'est toi le le coach.
24. **Adaptation en cas d'échec** : séance ratée ou trop dure → l'app baisse le
    niveau, répète, ou te demande ? — Défaut : elle propose, tu valides.
oui
25. **Séance libre** : pouvoir lancer une séance hors programme (durée, zone du
    corps, intensité) ? — Défaut : oui, c'est un usage réel fréquent.
oui
26. **Échauffement et retour au calme** : inclus dans chaque séance, optionnels,
    ou absents ?
optionnel Échauffement comme étirement.
27. **Repos entre séries** : durées par défaut, modifiables pendant la séance ?
Bah ça ça va dépendre du niveau de difficulté et du type de séance. On ne garde quand même un bouton passer ou ajouter qu'un second.
28. **Remplacement d'exercice** : bouton « remplacer » si matériel absent ou
    douleur ? Alternatives proposées automatiquement ?
Ok pour le bouton remplacer. Mais en vrai si c'est pas forcément utile sur la V1 de l'application.

## D. Séance en cours (l'écran chrono)

29. **Déroulement** : tap pour passer à l'exercice suivant (validé en V1), ou
    enchaînement automatique au chrono selon le type d'exercice ?
Bah, si c'est un tabata, tu passes à l'exercice suivant. Si c'est un exercice à faire, c'est on appuie sur l'écran ou mais passer au suivant.
30. **Saisie des répétitions** : tu déclares le nombre fait, ou l'app suppose
    l'objectif atteint et tu corriges seulement si besoin ? — Défaut : objectif
    pré-rempli, correction en un tap.
Bah oui pour les séances en type tabata du coup tu mets une estimation de la quantité qui va être faite et on modifie avec une scroll wheel
31. **Pause** : pause libre à tout moment ? La séance peut-elle être reprise
    plus tard dans la journée ?
oui, on peut reprednre plus tard
32. **Sons et vibrations** : bip de fin de repos, vibration, voix ? Réglables ?
Son design simple
33. **Écran allumé** : l'app garde l'écran éveillé pendant la séance (Wake Lock) ?
    — Défaut : oui.
34. **Fin de séance** : ressenti demandé (facile/juste/dur), douleur, note libre ?
    Ces retours alimentent-ils l'adaptation ? — Défaut : oui, 3 taps maximum.
J'ai déjà répondu plus tôt.

## E. Exercices et contenu

35. **Bibliothèque d'exercices** : combien en V1 (30, 60, 100) ? Qui la constitue
    (Codex propose, Muse review, toi tu valides) ?
Bah, tu me fais une liste des exercices les plus courants en salle de fitness et salles de sport. C'est toi qui valide.
36. **Médias d'exercice** : vidéo en boucle, GIF, illustration, ou texte +
    consignes seulement ? — Impact fort sur le poids et le temps de production.
Image explicative accompagnée d'un texte pour la v1
37. **Consignes techniques** : points clés par exercice, erreurs fréquentes,
    variantes plus faciles/difficiles affichées ?
Une phrase de conseils si besoin
38. **Exercices personnalisés** : peux-tu créer tes propres exercices ?
Oui
39. **Groupes musculaires / zones** : taxonomie à valider (poussée, tirage,
    jambes, gainage, cardio, mobilité…).
je ne sais pas ce que c'est

## F. Coach IA

Pas de coatch ia en V1

40. **Rôle du coach** : discuter et ajuster le programme (V1), créer des séances,
    expliquer les exercices, motiver ? Périmètre exact en V1.
41. **Moteur du coach** : clé API payante (OpenAI ou autre), modèle local, ou
    coach « règles » sans IA en V1 ? — Rappel : ton abonnement Codex sert à
    développer, pas à faire tourner le coach pour les utilisateurs.
42. **Budget IA mensuel acceptable** si API payante : 0 €, 5 €, 20 € ?
43. **Autonomie du coach** : il modifie le programme seul, ou il propose et tu
    valides chaque changement ? — Défaut : il propose, tu valides.
44. **Données envoyées au coach** : historique complet, résumé, rien de
    personnel ? Consentement explicite dans l'app ?
45. **Ton du coach** : direct et factuel (défaut proposé, aligné sur tes
    préférences), ou plus motivant/enthousiaste ?

## G. Design et expérience


Tu gères

46. **Design system** : valider `DESIGN_SYSTEM.md` (couleurs, typo, composants)
    ou ajuster ? Police exacte à choisir ensemble.
En fait j'ai à flemme de lire le design système, j'aimais bien la DA que tu avais utilisée pour la V1 donc le prototype donc on garde ça. 
47. **Mode clair** : jamais, plus tard, ou dès la V1 ? -> Les deux modes
48. **Logo et icône** : « H » volt, éclair, monogramme HY ? Direction à choisir
    avant production.
49. **Statistiques** : quels écrans (historique, records, volume, régularité,
    poids) ? — Attention à ne pas retomber dans le « trop fouillis ».
50. **Gamification** : séries de jours, badges, niveaux ? — Défaut : sobre,
    records et régularité seulement, pas de badges infantilisants.
51. **Notifications** : rappels de séance, heure, fréquence, ton ? Coordination
    avec Instinct pour ne pas doubler les relances du matin.
L'application ne dois pas etre conçu autour de mon workflow mais doit pouvoir d'intégrer à n'importe lequel y compris d'autres personnes nayant pas la meme façon de vivre que moi

## H. Technique, données, hébergement

APK utilisable 100% en local pour la v1

52. **Stack** : PWA (React/Vite ou équivalent) validée ? Préférences ou
    contraintes de ta part (tu codes aussi, le code doit te rester lisible) ?
53. **Hébergement** : ta VM Google Cloud (comme ton site 3D), ton NAS, ou
    hébergeur gratuit (GitHub Pages, Vercel…) ? Nom de domaine envisagé ?
54. **Données** : stockage local seul, ou backend + base de données dès la V1 ?
    Sauvegarde/export (JSON, CSV) ?
55. **Intégrations** : Health Connect (Android), Google Agenda (placer les
    séances), Strava, montre connectée ? Lesquelles, et quand ?
56. **Confidentialité** : données de santé sensibles — chiffrement, hébergement
    en UE, aucune analytics tierce ? — Défaut : zéro tracking tiers.
57. **Tests et qualité** : tests automatisés exigés à chaque feature ? Revue
    systématique par Muse avant merge dans `main` ? — Défaut : oui aux deux.
58. **Branches Git** : travail sur branches + pull requests vers `main`, ou
    commits directs en solo ? — Défaut : branches courtes, merge après review.

## I. Processus de développement

59. **Répartition** : Codex développe le gros, Muse orchestre/review/petites
    features (acté). Qui tranche en cas de désaccord technique entre les deux ?
    — Défaut : Muse propose, toi tu tranches si ça change le produit.
60. **Rythme de validation** : tu testes chaque feature avant la suivante, ou
    par lots (semaine par semaine) ? Sur quel appareil tu testes ? 
Mobile et visualisateur mobile sur macos. Tu laches une première version sans y consacrer trop de temps pour faire un mockup, je te fais un gros retour pour enchainer sur la V2. Ne passe pas trop de temps sur des features qui pourrait ne pas etre valider par la suite. Je préfère une feature basique que je demanderai à améliorer par la suite plutot qu'une feature enorme qui me bouille 10K tokens et qu'on supprime après.
61. **Priorité MVP** : quelle est la première version utilisable pour toi —
    questionnaire + programme polyvalence + séance chrono, sans coach IA ?
L'application doit etre utilisable, meme si incomplete ou pas parfaite.
62. **Critère de réussite V1** : à quoi on saura que c'est réussi (tu l'utilises
    X semaines, tu abandonnes Freeletics, etc.) ?
Je testerais 1 à 3 seances avec.

## Décisions déjà tranchées

- Nom : **HYVOLT** (24/12/2026, Gary).
- Architecture : app autonome en projet Git, Codex développe via l'abonnement
  de Gary, Muse orchestre, review et petites features (24/12/2026, Gary).
- Dépôt : privé, `Garylax/hyvolt`, accès Muse vérifié (24/12/2026).
- DA : noir/volt, 3 onglets (Aujourd'hui, Programme, Coach IA), simplicité
  radicale après le retour « trop fouillis » sur la V1 Muse (24/12/2026).
- Séance : chrono qui tourne, tap pour passer à l'exercice suivant
  (24/12/2026, Gary).
- Polyvalence muscle + endurance dès le questionnaire (24/12/2026, Gary).
- Comptes Strava et Intervals.icu créés par Gary le 25/12/2026 au matin
  (e-mails de bienvenue) : les questions 20 (course dans HYVOLT ou app
  externe) et 55 (intégrations) deviennent concrètes — à trancher avec lui,
  Intervals.icu pouvant servir de source de données d'endurance pour le
  coach IA. Ne pas lui relancer le jour même (Noël, déjà un message).

Niveau d'effort Codex (GPT 6.3 Astra) géré par Muse selon la tâche
  (24/12/2026, Gary) : `low` pour le trivial, `medium` pour les features
  standard, `high` pour le multi-fichiers / l'architecture / le debug dur,
  `xhigh` et au-delà réservés aux points critiques (algorithme de progression,
  sécurité des données, review de gros diffs), car l'effort consomme le quota
  Codex de Gary. Les niveaux exacts disponibles dépendent du modèle et seront
  vérifiés au premier lancement.

## NB

On structure bien les versions. Alpha -> Beta -> Pre-realease 0.1 puis -> 1.0 etc...