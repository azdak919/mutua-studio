# Audit PDF de toutes les juridictions

`npm run test:pdf-audit` (`tests/pdf-audit.mjs`, workflow « Audit PDF toutes juridictions ») fait, pour chaque juridiction
publiée et chaque type de coop permis, un parcours complet jusqu'à la charte avec une coop fictive adaptée au lieu, puis
exporte le PDF avec les annexes en français et en anglais.

Chaque PDF est vérifié : avis juridique en page 2 (langue de la juridiction, français, anglais), loi citée cohérente avec
l'archive, minimums légaux, fondateurs nommés, aucun trou (`[à compléter]`, `undefined`…) ni jargon technique. Les PDF et le
rapport sont publiés comme artefact `pdf-audit`. Les écritures non latines utilisent les polices Noto.

Autres tests sur toutes les juridictions : `tests/e2e/all.mjs` (parcours de bout en bout) et
`tests/jurisdiction-coverage.test.js` (carte, pack SemVer et langue de chaque territoire).
