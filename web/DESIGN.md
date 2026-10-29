# Interface Mutua

## But

Aider une coop à produire un **manuel de membres** clair, ancré dans la loi locale, sans jargon d’ingénierie.

## Architecture (compilateur de gouvernance)

Ce n’est **pas** un générateur de documents type Word. C’est un **compilateur** :

```
Saisie → Governance IR → compilateur juridiction → éditorial → rendu (ODT/HTML/MD)
```

| Couche | Responsabilité |
|---|---|
| IR | Concepts seulement (`compiler/ir/`) |
| Juridiction | Expression légale locale (packs QC/ON/MB/BC) |
| Éditorial | Lisibilité uniquement |
| Rendu | Markup seulement |
| Guardians | Valider, ne pas réécrire |

API navigateur : `assets/compiler/mutua-compiler.js` → `MutuaCompiler.compile(survey)`.  
Le shell UI reste `assets/mutua-generator.js` (collecte + géo + wizard).

## Principes UI

1. **International first** — hub = choisir une **juridiction** (pas « province ») ; codes type `CA-QC`.
2. **Ton professionnel** — gouvernance coopérative, pas de jargon de projet / bots / « manuel de coop » fantaisiste.
3. **Une chose à la fois** — hub → 4 étapes → téléchargement.
4. **Pas de double page** — jamais de générateur dans un iframe.
5. **Un seul système** — Basecoat (MIT) sur Tailwind CSS v4 (MIT), source `assets/styles/`, compilé dans `assets/studio.css` (`npm run build:css`).
6. **Langues (module de traduction, refonte)** — `assets/translate.js` :
   - **Langue du territoire** (défaut sur un parcours juridictionnel) — UI et document dans la langue officielle du pack (`uiLang`).
   - **Original (English)** — base plateforme en anglais, sans traduction automatique.
   - **Langue choisie** — vue de tout l’écosystème via traduction machine (MT).
   Les **langues autochtones** sont un groupe dédié. Qualité MT variable ; jamais un substitut à la langue légale de dépôt.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : choisir la juridiction |
| `assets/mutua-generator.js` | Collecte, manuel texte ASCII, stats locales |
| `assets/styles/*.css` → `assets/studio.css` | Interface (Basecoat + Tailwind, compilé) |
| `assets/mutua-ui.js` | Thème + assistant d’étapes |
| `assets/i18n-fr.js`, `assets/translate.js` | Langue d’interface intégrée (français par défaut) |
| `mutua-viewer.html` | Lecture des textes du cadre |

## Document produit

Fichier **OpenDocument (.odt)** — style manuel technique type NASA / aerospace 1960s–80s :

- en-tête de série, numérotation 1.0 / 1.1, filets, tableaux d’identité  
- pas de TXT brut ni de boîtes ASCII  

Structure :

1. Fiche d’identité (siège social, SCIAN, région)  
2. Pourquoi on existe  
3. Statuts  
4. Mode d’emploi (garde-fous)  
5. En bref  

Hiérarchie : **loi → statuts → règlement → pratiques**.

## Siège social

Champ unique « Siège social (ville) » + suggestions OpenStreetMap. La région se remplit automatiquement. Pas de bouton « Corriger » séparé.


## Desktop layout

Wizard form uses a wider shell on large screens (card ~56rem) so the empty side space is reduced. Mobile stays single-column.

## Geo

City field uses **OpenStreetMap Nominatim** (debounced suggestions + “Corriger”). Region auto-fills for Québec admin regions; other jurisdictions get free-text region from OSM county/district.

## Multi-jurisdiction

Built-in: CA-QC/ON/MB/BC. Optional packs: `assets/jurisdictions/<key>.json` for global roll-out (bot-friendly).
