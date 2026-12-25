# HYVOLT — Design System

> Source de vérité graphique du projet. Toute feature, tout écran et tout composant
> doivent respecter ce fichier. En cas de conflit entre une maquette et ce document,
> ce document gagne, sauf décision explicite de Gary consignée dans `DECISIONS.md`.
>
> Version 0.1 — 24 décembre 2026. À valider point par point avec Gary.

## 1. Marque

- **Nom** : HYVOLT (hybride + volt). Toujours en capitales dans le logo, en casse
  normale dans le texte courant (« Hyvolt ») sauf titres d'écran.
- **Promesse** : muscle + endurance, sans compromis. Polyvalence d'abord.
- **Personnalité** : directe, électrique, sans blabla. L'app parle comme un coach
  qui respecte ton temps : phrases courtes, chiffres devant, zéro motivation creuse.
- **Signature** : le volt (jaune-vert électrique) sur noir profond. C'est l'identité
  héritée de la première version, validée par Gary le 24/12/2026.

## 2. Principes UX (non négociables)

1. **Simple avant tout.** Gary a rejeté la V1 « trop fouillis, trop d'informations ».
   Un écran = une action principale. Si un élément ne sert pas la décision du moment,
   il sort de l'écran.
2. **3 onglets maximum** dans la navigation principale : Aujourd'hui, Programme,
   Coach IA. Toute nouvelle section doit justifier pourquoi elle ne rentre pas dans
   un de ces trois.
3. **Pendant la séance, rien d'autre que la séance.** Chrono énorme, exercice en
   cours, tap pour passer au suivant. Aucune notification interne, aucun menu.
4. **Chiffres lisibles à bout de bras** : le téléphone est posé au sol pendant
   l'effort. Tailles minimales ci-dessous, contraste maximal.
5. **Mobile d'abord** (Android, S24 FE de Gary), utilisable à une main, zones de
   tap ≥ 48 px.

## 3. Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--bg` | `#0A0A0B` | Fond principal, noir profond |
| `--surface` | `#141416` | Cartes, panneaux |
| `--surface-2` | `#1E1E21` | Cartes surélevées, champs |
| `--border` | `#2A2A2E` | Bordures discrètes |
| `--text` | `#F5F5F2` | Texte principal, blanc cassé |
| `--text-muted` | `#9C9CA3` | Texte secondaire |
| `--volt` | `#D4FF3F` | Accent signature : CTA, chrono, progression |
| `--volt-dark` | `#A8CC1F` | Volt sur fond clair (rare), états pressés |
| `--on-volt` | `#0A0A0B` | Texte/icônes sur fond volt |
| `--success` | `#3DDC84` | Séance terminée, record battu |
| `--warning` | `#FFB020` | Fatigue, adaptation à la baisse |
| `--danger` | `#FF4D4D` | Erreurs, suppression, douleur signalée |
| `--info` | `#4DA3FF` | Informations neutres (usage rare) |

Règles :
- Le volt est un accent, pas un fond d'écran. Maximum ~10 % de la surface visible.
- Jamais de texte volt sur fond clair, jamais de texte blanc sur volt.
- Pas de dégradés sauf le voile noir sur photo/vidéo d'exercice.
- Mode clair : non prévu en V1 (à confirmer, question n°47).

## 4. Typographie

- **Titres / chiffres** : police condensée et massive, esprit sport (ex. Archivo
  Expanded/Black, Space Grotesk Bold, ou équivalent libre). Chiffres tabulaires
  obligatoires pour le chrono (pas de saut de largeur).
- **Texte courant** : sans-serif neutre et lisible (ex. Inter).
- Échelle (mobile) :
  - Chrono de séance : 72–96 px, gras, tabulaire.
  - Titre d'écran : 28–32 px.
  - Titre de carte : 18–20 px.
  - Corps : 16 px minimum. Aucun texte utile sous 14 px.
  - Labels / métadonnées : 12–13 px, capitales, letter-spacing +0,08 em.
- Capitales réservées aux titres courts, labels et CTA. Jamais de paragraphe en
  capitales.

## 5. Espacements, formes, élévation

- Grille d'espacement : multiples de 4 px. Marges d'écran : 20 px.
- Rayons : cartes 20 px, boutons 999 px (pilule) ou 16 px, champs 14 px,
  vignettes 12 px.
- Bordures 1 px `--border` plutôt que des ombres. Ombre uniquement pour les
  éléments flottants (barre d'onglets, bouton d'action principal).
- Densité : aérée. Entre deux cartes, 12–16 px. Le vide fait partie du design.

## 6. Composants

### Boutons
- **Primaire** : fond volt, texte noir, pilule, hauteur 56 px, label en capitales
  courtes (« COMMENCER », « TERMINER »).
- **Secondaire** : fond `--surface-2`, texte blanc, bordure `--border`.
- **Fantôme** : texte volt ou muted, sans fond, pour les actions tertiaires.
- État pressé : échelle 0,98 + assombrissement. État désactivé : opacité 40 %,
  jamais de volt désactivé qui ressemble à un volt actif.

### Cartes
- Fond `--surface`, rayon 20 px, padding 20 px.
- Une carte = un sujet. Titre, une donnée principale, une action au maximum.

### Barre d'onglets
- Fixe en bas, fond noir translucide + flou, 3 onglets avec icône + label.
- Onglet actif : icône et label en volt. Inactif : muted.

### Séance en cours
- Plein écran noir, chrono géant en haut, exercice et répétitions au centre,
  prochain exercice en muted en bas.
- Tap sur la zone principale = exercice suivant. Bouton pause séparé et petit,
  pour ne pas le toucher par erreur.
- Barre de progression fine en volt en haut de l'écran.
- Compte à rebours de repos : chiffre géant + vibration/son optionnels.

### Formulaires / questionnaire
- Une question par écran, choix en grandes cartes tapables, progression visible.
- Jamais de champ texte libre quand un choix suffit.

### États
- Chargement : squelettes aux couleurs du thème, pas de spinner générique.
- Vide : une phrase directe + l'action qui remplit l'écran.
- Erreur : message humain, cause probable, bouton réessayer. Jamais de code
  d'erreur brut.

## 7. Iconographie et médias

- Icônes : trait fin (1,5–2 px), coins arrondis, style outline cohérent
  (ex. Lucide). Jamais d'emoji comme icône d'interface.
- Exercices : vidéo courte en boucle ou illustration sobre sur fond noir.
  Pas de photos stock souriantes.
- Logo : « HYVOLT » en capitales grasses, le « V » ou le point d'accent en volt.
  Déclinaisons à produire : icône d'app (H ou éclair volt sur noir), favicon.

## 8. Mouvement

- Transitions courtes : 150–250 ms, ease-out. L'app doit sembler rapide, pas
  « animée ».
- Micro-interactions : tap, validation d'exercice, fin de séance (un seul moment
  de célébration, bref).
- Respecter `prefers-reduced-motion`.

## 9. Accessibilité

- Contraste texte/fond ≥ 4,5:1 (le couple blanc cassé/noir et noir/volt le
  respectent largement).
- Zones de tap ≥ 48 px, focus visible au clavier, labels explicites pour les
  lecteurs d'écran.
- Le chrono et les consignes de séance doivent rester compréhensibles sans le son.

## 10. Ton rédactionnel

- Français, tutoiement, phrases courtes. Une idée par phrase.
- Factuel sur les chiffres : pas de « bravo champion !!! » pour +2 pompes.
- Encouragement sobre et mérité : record, série tenue, programme terminé.
- Vocabulaire constant : « séance », « programme », « exercice », « série »,
  « répétitions », « repos », « coach ». Pas de synonymes décoratifs.

## 11. Tokens CSS de départ

```css
:root {
  --bg: #0A0A0B;
  --surface: #141416;
  --surface-2: #1E1E21;
  --border: #2A2A2E;
  --text: #F5F5F2;
  --text-muted: #9C9CA3;
  --volt: #D4FF3F;
  --volt-dark: #A8CC1F;
  --on-volt: #0A0A0B;
  --success: #3DDC84;
  --warning: #FFB020;
  --danger: #FF4D4D;
  --info: #4DA3FF;
  --radius-card: 20px;
  --radius-button: 999px;
  --radius-field: 14px;
  --space-screen: 20px;
}
```

## 12. À trancher (voir DECISIONS.md)

Police exacte, mode clair ou non, style des médias d'exercice, logo définitif,
sons et vibrations de séance, densité des écrans statistiques.
