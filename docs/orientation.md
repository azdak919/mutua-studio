# Questionnaire d’orientation (Studio)

À l’étape « Type », le bloc « Je ne sais pas quel type choisir » pose 7 ou 8
questions et recommande un type permis par la loi du territoire, avec une
explication courte et une autre possibilité. La recommandation pré-remplit
`coop-type` ; `?type=<id>` dans l’URL fait de même (lien depuis la vitrine).

- Moteur : `web/assets/orientation.js` (sans dépendance).
- Données : `web/assets/jurisdictions/orientation.js`, généré par mutua-ops depuis
  `<feuille>/orientation.json` (mutua-jurisdictions). Ne pas modifier à la main.
- Barème, textes traduits et sources : `mutua-jurisdictions/docs/orientation.md`.
- E2E : `tests/e2e/all.mjs` répond au questionnaire pour chaque juridiction puis
  va jusqu’à la charte.

Sources (documentation seulement, jamais dans l’interface) : ACI (identité
coopérative), Gouvernement du Québec et CQCM (catégories, CTA), Coopératives et
mutuelles Canada, ISDE Canada, Co-operatives UK (*Simply Legal*), CG Scop (Scop,
Scic), USFWC, Birchall (2011), Hansmann (1996). Liens complets dans la doc des feuilles.
