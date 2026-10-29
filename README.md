# Mutua Studio (`mutua-studio`)

Founder product: choose a place, describe a co-operative project, complete a guided path, and export coherent documents.

**GitHub owner:** `azdak919`  
**Pages:** https://azdak919.github.io/mutua-studio/
**Dashboard :** https://azdak919.github.io/mutua/forge.html#studio

## Fonctionnalités (v1.0.0)

- **155 territoires** dans l'Atlas, dont les 17 communautés autonomes espagnoles et les provinces, États et Länder qui ont leur propre loi ; chacun affiche « Prêt » ou « En test ». Seul `<J>/publication.json` masque un territoire.
- **Questionnaire d'orientation** : 6 à 10 questions, recommande le type de coop permis par la loi locale.
- **Interface multilingue** : s'ouvre dans la langue de la juridiction ; 38 langues, droite à gauche pour l'arabe et l'hébreu ; anglais et français en option.
- **Documents dans la langue de la juridiction** (fr, en, es, de, it, nl, pt ; d'autres suivent), annexes en français et en anglais en option.
- **Avis juridique unique en page 2**, dans la langue de la juridiction, puis en français, puis en anglais.
- **Minimums légaux** (convocation, quorum, conseil) et **fondateurs nommés** avec signatures.
- **Lois archivées article par article**, avec la source et le lien officiel.
- **Audit PDF automatique** de toutes les juridictions en CI.
- **Basecoat + Tailwind CSS v4**.
- Auteur : **Charles Tison** <charles@tison.pro>. Historique : [CHANGELOG.md](./CHANGELOG.md).

## Rules (SOUL)

- Studio **consumes** jurisdiction packs; it is not the source of law.
- Jurisdiction truth loads only from the Registry and versioned packs (`mutua-jurisdictions` / generation by `mutua-ops`).
- Show each territory's status honestly (« Prêt » / « En test »); **no founder-facing grade ladder** (see hub `GOVERNANCE.md`).
- User documents remain under the user’s control — see [OUTPUTS](https://github.com/azdak919/mutua/blob/main/OUTPUTS.md).

## Run

```bash
python3 -m http.server 8080
# open http://localhost:8080
node --test tests/*.test.js
```

## Ecosystem

https://github.com/azdak919/mutua · https://azdak919.github.io/mutua/

## License and brand

| Content | License |
|---------|---------|
| Application code | AGPL-3.0-only |
| Documentation | CC-BY-SA-4.0 |
| Fixtures | source rights |
| Brand / grades | [TRADEMARKS.md](https://github.com/azdak919/mutua/blob/main/TRADEMARKS.md) |

Matrix: [LICENSING.md](https://github.com/azdak919/mutua/blob/main/LICENSING.md) · local [`LICENSE.md`](./LICENSE.md)

Studio possède le parcours fondateur, le chargeur strict, le compilateur et les exports. Il ne modifie pas les règles locales. Responsabilité et contact : owner `azdak919`, revue dans [CONTRIBUTING.md](./CONTRIBUTING.md).

## Auteur

Mutua est une œuvre de **Charles Tison** (© 2026). Le dépôt est hébergé par le compte GitHub `azdak919`. Coordonnées : [charles@tison.pro](mailto:charles@tison.pro) (voir `AUTHORS`).
