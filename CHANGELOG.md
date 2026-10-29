# Journal des modifications

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) · versions : [SemVer](https://semver.org/lang/fr/).

## [1.0.0] — 2026-10-29

Première version stable. Plus aucun suffixe « draft », « alpha » ou « beta » dans les numéros de version.

### Ajouté
- Questionnaire d'orientation : 6 à 10 questions, recommande un type de coop permis par la loi locale (#144).
- Interface en 31 langues de plus, droite à gauche pour l'arabe et l'hébreu (#145, #146) ; langue de la juridiction par défaut (#141).
- Documents dans la langue de la juridiction : es, de, it, nl, pt en plus de fr et en (#147, #148, #151).
- Avis juridique de la page 2 en trois langues : langue de la juridiction, français, anglais (#154).
- Minimums légaux (convocation, quorum, conseil), champ des fondateurs et signatures nommées (#149, #150).
- Audit PDF de toutes les juridictions avec annexes en français et en anglais, en CI (#153, #155) ; polices Noto (#156).
- Test `tests/jurisdiction-coverage.test.js` : chaque territoire du registre a sa carte, son pack SemVer et sa langue.
- Clauses de survie et blocage des actifs selon la loi archivée, par lots de territoires (#123–#140).

### Modifié
- Nouvelle interface Basecoat + Tailwind CSS v4 (#117) ; parcours en 5 étapes, export PDF/DOCX/ODT (#115).
- Version des documents : `1.0.0` par défaut ; plus de bandeau « DRAFT » ni de mention « (draft) » dans l'historique des versions.
- Nom publié du territoire au lieu du code (#152).
- Attribution à Charles Tison, charles@tison.pro (#142, #143) ; licences AGPL-3.0 / Apache-2.0 (#114).

### Corrigé
- « sk » désigne la Slovaquie, plus un alias de la Saskatchewan (#133).

[1.0.0]: https://github.com/azdak919/mutua-studio/releases/tag/v1.0.0
