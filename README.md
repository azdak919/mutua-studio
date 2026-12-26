# Mutua Studio

Application destinée aux fondateurs et fondatrices de coopératives : choisir un territoire, décrire le projet, suivre un parcours guidé et exporter des documents juridiques cohérents sous la loi locale.

- **Application en ligne :** <https://azdak919.github.io/mutua-studio/>
- **Portail Mutua :** <https://azdak919.github.io/mutua/> ([dépôt](https://github.com/azdak919/mutua))
- **Tableau de bord technique :** <https://azdak919.github.io/mutua/forge.html#studio>

## Ce que fait Mutua Studio

- **Questionnaire d’orientation :** recommande le type de coopérative permis par la loi locale à partir de 6 à 10 questions.
- **Parcours fondateur guidé :** vérifie les minimums légaux (convocation, quorum, conseil) et recueille les fondateurs nommés avec signatures.
- **Interface multilingue :** ouverture dans la langue de la juridiction (38 langues, sens droite à gauche pris en charge pour l’arabe et l’hébreu), avec français et anglais en option.
- **Compilation et export :** produit les documents dans la langue de la juridiction avec un avis juridique unique en page 2, ainsi que des annexes en français et en anglais en option.
- **Interface :** Basecoat et Tailwind CSS v4.

Historique des versions : [`CHANGELOG.md`](./CHANGELOG.md).

## Principes (SOUL)

- Studio **consomme** les paquets de juridictions ; il ne constitue pas la source de vérité juridique et ne modifie pas les règles locales.
- Les données de juridiction sont chargées uniquement depuis le registre et les paquets versionnés issus de [`mutua-jurisdictions`](https://github.com/azdak919/mutua-jurisdictions).
- Chaque territoire affiche honnêtement son état (« Prêt » ou « En test »), sans échelle de notes exposée aux fondateurs (voir `GOVERNANCE.md` sur le dépôt `mutua`).
- Les documents générés demeurent sous le contrôle de la coopérative : voir [`OUTPUTS.md`](https://github.com/azdak919/mutua/blob/main/OUTPUTS.md).

## Démarrage local et tests

```bash
git clone https://github.com/azdak919/mutua-studio.git
cd mutua-studio
npm ci
npm test
```

Pour lancer l’application localement :

```bash
python3 -m http.server 8080
# Ouvrir http://localhost:8080/
```

Commandes principales définies dans `package.json` :

- `npm test` : exécute les tests unitaires (`node --test tests/*.test.js`).
- `npm run test:e2e` : exécute les tests de bout en bout.
- `npm run build:css` : reconstruit la feuille de style.
- `npm run test:pdf-audit` : vérifie les exports PDF.

## Structure essentielle

```
mutua-studio/
├── index.html          # Point d’entrée de l’application
├── web/                # Code client, parcours guidé et feuilles de style
├── public/             # Registre et paquets publics consommés par Studio
├── scripts/            # Outils de construction et d’audit
├── tests/              # Suite de tests unitaires et de bout en bout
└── docs/               # Documentation interne du Studio
```

## Contribution

Voir [`CONTRIBUTING.md`](./CONTRIBUTING.md). Tous les commits exigent une signature DCO (`git commit -s`).

## Licence et marque

| Contenu | Licence | Référence |
| --- | --- | --- |
| Code de l’application (HTML, JS, CSS) | AGPL-3.0-only | [`LICENSE`](./LICENSE) |
| Système de design commun (`web/assets/design-system/`) | Apache-2.0 | [`LICENSES/Apache-2.0.txt`](./LICENSES/Apache-2.0.txt) |
| Documentation | CC-BY-4.0 | [`LICENSES/CC-BY-4.0.txt`](./LICENSES/CC-BY-4.0.txt) |
| Modèles et documents générés | CC-BY-SA-4.0 | [`OUTPUTS.md`](https://github.com/azdak919/mutua/blob/main/OUTPUTS.md) |
| Nom, logo et badges | Droits réservés | [`TRADEMARKS.md`](https://github.com/azdak919/mutua/blob/main/TRADEMARKS.md) |

Détails locaux : [`LICENSE.md`](./LICENSE.md). Matrice complète de l’écosystème : [`LICENSING.md`](https://github.com/azdak919/mutua/blob/main/LICENSING.md).

## Auteur

Mutua est une œuvre de **Charles Tison** (© 2026). Le dépôt est hébergé sur le compte GitHub `azdak919`. Coordonnées : [charles@tison.pro](mailto:charles@tison.pro) (voir [`AUTHORS`](./AUTHORS)).
