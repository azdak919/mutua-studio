<!-- SPDX-FileCopyrightText: azdak919 -->
<!-- SPDX-License-Identifier: CC-BY-4.0 -->
# Clauses de survie : sources

Ce fichier documente les valeurs par défaut que Mutua met dans les statuts, le règlement et le manuel pour aider une coopérative à durer. Les sources ne sont pas affichées dans l'interface. Texte sous licence CC BY 4.0.

Force de la preuve : **Forte** = données sur une population complète ou panel avec contrôles ; **Moyenne** = enquête, revue ou comparaison descriptive ; **Faible** = avis d'experts, guide ou étude de cas.

## Ce que Mutua met par défaut

| Clause | Valeur par défaut | Où | Sources (sections ci-dessous) |
|---|---|---|---|
| Réserve impartageable | au moins 10 % de l'excédent annuel, jusqu'à 50 % du capital social | statuts, dossier | 1.2 |
| Blocage des actifs | à la dissolution ou à la conversion, l'actif net va à une coop, une fédération ou un OSBL de même mission ; conversion aux 3/4 | statuts, dossier | 1.2 |
| Rachat des parts | valeur nominale, 3 ans au plus, 10 % du capital par exercice au plus, suspension si la solvabilité est menacée | statuts, dossier | 1.5 |
| Formation des administrateurs | dans les 6 mois suivant l'élection | dossier | 1.4 |
| Assemblée annuelle | dans les 4 mois après l'exercice (ou délai légal), avec les états financiers ; rapport simple deux fois par an | dossier | 1.3, 1.4 |
| Conflits | discussion, médiation, assemblée ou arbitrage ; sanctions graduées avec droit d'être entendu | dossier | 1.3 |
| Conflits d'intérêts | déclaration annuelle, retrait et abstention, inscription au procès-verbal | dossier | 1.4 |
| Manuel | « Avant de vous constituer » et « Les 3 premières années » | manuel | 1.1, 1.4 |
| Accompagnement | « Se faire accompagner » : fédération ou réseau local, sinon organisation nationale ou ICA | manuel | 1.1, 1.3 (principe 8) |

## La loi locale l'emporte

Le code (`web/assets/governance/mutua-survival-defaults.js`) retient toujours la règle la plus exigeante. Le Studio n'accepte pas une réserve sous le minimum légal ni un délai de rachat de plus de 3 ans.

| Juridiction | Minimum légal de la réserve | Texte |
|---|---|---|
| Québec | 10 %, avec les seuils de la loi | Loi sur les coopératives (RLRQ, c. C-67.2) |
| France | 15 % tant que les réserves n'égalent pas le capital | Loi n° 47-1775, art. 16 |
| Italie | 30 % des bénéfices nets, quel que soit le montant de la réserve | Codice civile, art. 2545-quater |
| Espagne (loi d'État) | 20 % de l'excédent coopératif (50 % des bénéfices extracoopératifs) | Ley 27/1999, art. 58.1 |
| SCE (UE) | 15 % tant que la réserve n'égale pas le capital minimum | Règlement (CE) n° 1435/2003, art. 65 |

Ailleurs, aucun minimum plus élevé n'a été relevé : le défaut Mutua s'applique. Là où la loi interdit le blocage des actifs ou fixe une autre destination, la loi s'applique ; la concordance de chaque territoire le note.

## Constats de la recherche

### 1.1 Les coops survivent mieux, et le risque est concentré dans les premières années
- Au Québec, sur 1 127 coops constituées de 2002 à 2015, 98,8 % survivent 1 an, 79,9 % 3 ans, 63,9 % 5 ans et 44,4 % 10 ans. Pour l'ensemble des entreprises, c'est 75,4 %, 48,2 %, 35 % et 19,5 %. Les chiffres sont stables depuis 1999 (64 % et 46 %). Le rapport explique cet écart par l'aide technique au démarrage, le travail en réseau (« très faible mortalité des coopératives œuvrant dans des secteurs organisés ou fédérés »), la complémentarité des talents et le fait que la coop ne dépend pas d'une ou deux personnes. **Forte** pour les taux, **Moyenne** pour les explications.
  CQCM pour le MEI (Jorro, Lacasse, Blanchette), 2022, *Rapport d'étude : Taux de survie des coopératives*, https://base.socioeco.org/docs/ra_taux_survie_coop_2022.pdf
- En Colombie-Britannique, 66,6 % des coops survivent 5 ans, contre environ 38 % des entreprises. Facteurs cités par les coops qui ont survécu : capital et bonne planification financière ; engagement des membres et compétence du conseil ; formation et recours à des conseillers externes ; plan d'affaires et clarté du but. **Moyenne** (enquête sur 150 coops).
  BC Co-operative Association, *Co-op Survival Rates in British Columbia*, http://hdl.handle.net/2149/3133
- Au Royaume-Uni, 82,8 % des nouvelles coops sont encore actives après 5 ans, contre 38,4 % des entreprises. **Moyenne** (données de Co-operatives UK et de l'ONS ; résumé).
  Co-operatives UK, 2026, *Co-operative and Mutual Economy 2026*, https://www.uk.coop/sites/default/files/2026-09/Co-operative%20and%20%20Mutual%20Economy%202026.pdf
- En Uruguay, sur un long panel, le risque de dissolution est 29 % plus faible pour les entreprises gérées par leurs travailleurs que pour les entreprises classiques, après contrôles. L'effet semble lié à la stabilité de l'emploi. **Forte**.
  Burdín, G., 2014, « Are Worker-Managed Firms More Likely to Fail Than Conventional Enterprises? Evidence from Uruguay », *ILR Review* 67(1), https://journals.sagepub.com/doi/10.1177/001979391406700108
- En France (SCOP, 1979-2002), le taux de sortie annuel moyen est de 10 %, contre 11 % pour les entreprises classiques. **Forte**. Pérotin, V., 2006, « Entry, exit, and the business cycle: Are cooperatives different? », *Journal of Comparative Economics*, https://www.sciencedirect.com/science/article/abs/pii/S0147596706000217 (résumé)
- Revue internationale : les coops de travail échouent moins à court et à moyen terme. Leur rareté s'explique par des freins à la création (nouveauté, accès au capital et au crédit, action collective), pas par une moindre viabilité. **Moyenne**. Auteur non relevé (Emerald), 2013, « The Relative Survival of Worker Cooperatives and Barriers to Their Creation », *Advances in the Economic Analysis of Participatory and Labor-Managed Firms* 14, https://doi.org/10.1108/S0885-3339(2013)0000014005 (résumé)
- Royaume-Uni, toutes les coops de travail de 1946 à 1986 : survie semblable à celle des petites entreprises, avec de fortes différences selon le secteur. **Moyenne**. Thomas, A. et Cornforth, C., 1989, *International Small Business Journal*, https://journals.sagepub.com/doi/10.1177/026624268900800103 (résumé)
- Revue de Pérotin pour Co-operatives UK : les coops de travail durent au moins autant que les autres entreprises. Elles mettent davantage de bénéfices en réserve et, en crise, ajustent les salaires plutôt que les emplois. **Moyenne**. Pérotin, V., *What do we really know about worker co-operatives?*, https://www.uk.coop/resources/what-do-we-really-know-about-worker-co-operatives (résumé)

**Conséquence pour Mutua :** le modèle tient la route. Les risques se concentrent sur les 3 premières années, le capital, l'accompagnement et le réseau.

### 1.2 Réserve impartageable et blocage des actifs (« asset lock »)
- Une réserve impartageable donne un capital permanent et enlève aux membres l'intérêt financier de vendre ou de convertir la coop : c'est une protection contre la démutualisation. Elle ne suffit pas seule, puisque gouvernance faible, mauvais résultats et membres passifs mènent aussi à la conversion. Une réserve trop lourde peut décourager les fondateurs : au Québec, dans les années 1990, de petites coops de travail gardaient leur réserve proche de zéro. **Moyenne**.
  Coopératives et mutuelles Canada, octobre 2015, *Demutualization of Co-operatives and Mutuals*, https://canada.coop/wp-content/uploads/2015_coop-dcm_report_eng_final_web.pdf
- Proposition de structure en couches : une réserve impartageable au cœur, pour la stabilité et l'assurance, et des réserves ou comptes partageables autour, pour l'incitation des membres. Exemples : Italie, Espagne (Mondragon). La bonne règle légale est décisive pour la survie. **Faible à moyenne** (analyse institutionnelle).
  Document de travail MPRA 89122 (auteur non relevé), *A comparative institutional approach to co-operative self-finance: locked assets, divisible and indivisible reserves*, https://mpra.ub.uni-muenchen.de/89122/1/MPRA_paper_89122.pdf
- Dans l'UE, la réserve impartageable sert d'abord à absorber les pertes avant le capital des membres. À la dissolution, le droit varie : partage, choix des membres, ou transfert obligatoire à une autre coop ou à un organisme coopératif. C'est la valeur accumulée qui attire les acquéreurs prédateurs. **Moyenne** (étude de droit comparé).
  *A Study of Indivisible Reserves in Cooperatives in EU Member States*, https://doi.org/10.36128/nggbpd68

### 1.3 Gouvernance : les principes d'Ostrom
Wilson, Ostrom et Cox montrent que les 8 principes qui font durer les groupes valent bien au-delà des ressources communes :
1. des frontières claires (qui est membre) ;
2. un équilibre entre ce que chacun apporte et ce qu'il reçoit ;
3. des règles décidées en commun ;
4. une surveillance ;
5. des sanctions graduées ;
6. un règlement des conflits rapide et peu coûteux ;
7. un droit reconnu de s'organiser ;
8. une imbrication dans des structures plus larges (fédération).

**Moyenne à forte** (base mondiale de cas, puis généralisation théorique).
Wilson, D. S., Ostrom, E. et Cox, M. E., 2013, « Generalizing the core design principles for the efficacy of groups », *JEBO* 90, S21-S32, https://davidsloanwilson.world/wp-content/uploads/Generalizing-the-core-design-principles-for-the-efficacy-of-groups-1.pdf

L'application aux coops agricoles est documentée dans l'*International Journal of the Commons*, https://thecommonsjournal.org/articles/10.5334/ijc.1372 (résumé).

### 1.4 Formation du conseil, participation et démarrage
- Selon l'enquête CGRI (UW Center for Cooperatives), la formation du conseil est « fondamentale » (7e principe coopératif). L'accueil des nouveaux administrateurs couvre 4 points : les règles, les rôles, la culture et les relations. La résolution des conflits est le sujet de formation le moins couvert (32 %). **Moyenne** (enquête).
  UWCC, 2023, *Cooperative Governance Research Initiative Final Report*, https://resources.uwcc.wisc.edu/Research/CGRI%202021%20Final%20Report_2023_web.pdf
- Facteurs de succès d'une nouvelle coop :
  - une mission claire ;
  - une étude de faisabilité ou un plan d'affaires ;
  - un engagement financier des membres ;
  - des réunions structurées ;
  - des rapports financiers réguliers ;
  - des politiques sur les conflits d'intérêts ;
  - des alliances avec d'autres coops.

  Risques : pas de leadership chez les membres, pas de conseillers, financement insuffisant, communication déficiente. **Faible** (guide d'experts, cohérent avec la Colombie-Britannique).
  UWCC, *Success Factors*, https://uwcc.wisc.edu/start-a-co-op/success-factors/

### 1.5 Rachat des parts
Le rachat des parts doit suivre une politique systématique, liée à des seuils de liquidité et de solvabilité. Il faut éviter les rachats discrétionnaires, qui créent des sorties de trésorerie imprévisibles. **Faible à moyenne** (littérature des coops agricoles américaines).
- USDA Rural Development, *Equity Redemption Guide* (CIR 31), https://www.rd.usda.gov/sites/default/files/cir31.pdf
- Oklahoma State University, *Cooperative Equity Management Systems*, https://extension.okstate.edu/fact-sheets/cooperative-equity-management-systems (résumé)

### Limites de cette revue
- Peu d'études causales mesurent l'effet d'une clause précise des statuts sur la survie. Les recommandations sur les clauses s'appuient sur des mécanismes plausibles et documentés, pas sur des essais.
- Je n'ai pas pu lire en entier le PDF de Pérotin (le téléchargement a échoué) : je cite son résumé.
- Je n'ai pas trouvé de données sur la taille du conseil, la diversité des membres ou la succession qui soient assez solides pour justifier une valeur par défaut.

