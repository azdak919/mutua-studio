# Chantiers ouverts — mutua-studio

Fichier de passation entre IA (Claude Code, Codex, Cursor, OpenCode…). Détails dans les issues étiquetées `chantier`.

## Index
- [Nouvelle-Angleterre : lois coopératives propres (MA, ME, CT, VT, NH, RI faits ; CH et PT enrichis)](https://github.com/azdak919/mutua-jurisdictions/issues/924)
- [Sud des États-Unis : 11 territoires enrichis (DE, MD, VA, WV, NC, SC, OK, FL, KY, LA, DC) ; TN, GA, AL, MS, AR sans source lisible](https://github.com/azdak919/mutua-jurisdictions/issues/927)
- [Amérique latine : statuts en espagnol (pt pour BR) pour GT, SV, PA, DO, BO, PY, CU, AR, BR, CL, CO, MX, PE, UY, US-PR ; e2e national-eu](https://github.com/azdak919/mutua-jurisdictions/issues/929)
- [Reste de l'Europe : statuts en allemand (AT, LI), polonais (PL), italien (SM) ; e2e national-eu](https://github.com/azdak919/mutua-jurisdictions/issues/931)
- Suisse (CO art. 828 ss., statuts de/fr/it) et Portugal (Código Cooperativo) : règles de la loi propre, e2e national-eu — https://github.com/azdak919/mutua-jurisdictions/issues/921
- [Espagne : 17 communautés autonomes, statuts selon la loi propre (catalan pas encore prêt)](https://github.com/azdak919/mutua-jurisdictions/issues/919)
- [SCE selon l'État du siège (`seat`) : DE, ES, NL faits ; IT ajoutée (Codice civile, art. 2511, applicable par l'art. 8, circulaire du 30 juin 2006)](https://github.com/azdak919/mutua-studio/issues/240)
- [Texas : conseil sous le minimum légal de 5 — réglé (plancher légal maintenu à ≥ 5, option < minimum désactivée, avertissement et test e2e 3 fondateurs)](https://github.com/azdak919/mutua-studio/issues/241)
- [Équateur : statuts en espagnol (en cours)](https://github.com/azdak919/mutua-studio/issues/242)
- [Québec PL 111 : compilateur, gouvernance (#280), pack ca-qc (#281) et champs du formulaire generate.html (39 langues + e2e qc-pl111) terminés](https://github.com/azdak919/mutua-jurisdictions/issues/949)

## Règles de travail (obligatoires pour toute IA)
- Commits signés `Charles Tison <charles@tison.pro>` avec `git commit -s`.
- Ajouter les fichiers un par un ; jamais `git add -A` ni `git add .`.
- Aucun force-push, aucune réécriture d'historique.
- Ne jamais fusionner si la CI est rouge.
- Ne jamais désactiver un workflow.
- Captures d'aperçu avant de fusionner une refonte visuelle.
- Contenu juridique : sources officielles uniquement, jamais inventé.
- Secrets uniquement dans les secrets GitHub, jamais dans le code.
- Aucun dépôt rendu public sans l'accord du propriétaire.
- Ne pas toucher aux branches ou PR d'un autre agent en cours de travail.
- [SCE : e2e sce-seat sur 14 sièges ; OHADA : statuts en français (pt pour GW, es pour GQ), devises XOF/XAF/KMF/CDF/GNF ; e2e national-eu](https://github.com/azdak919/mutua-jurisdictions/issues/933)

## Tenir à jour
Quand un chantier avance ou se termine : cocher la liste de l'issue, fermer l'issue, et mettre à jour cet index dans le même PR.

- Afrique anglophone (#933) : UG, MW, MU en ligne ; UG et MW : la loi attribue le surplus de liquidation aux membres (s. 136(3), s. 82(3)), le document le dit au lieu de promettre un blocage. TZ, ZM, ZW, NA, BW, RW, ET restent non couverts (motifs dans mutua-jurisdictions/CHANTIERS.md).
- Asie et Moyen-Orient (#933) : MY en ligne (Co-operative Societies Act 1993, Act 502 ; réserve s. 57(1) 25 % puis 15 % selon les seuils de la loi ; solde de liquidation au Co-operative Central Fund, s. 79(4)). BN, LK, AE, BT, BD, JO en relance (motifs dans mutua-jurisdictions/CHANTIERS.md).
- Océanie (#933) : VU en ligne (Co-operative Societies Act [CAP. 152] ; réserve s. 34(1) au moins 25 % sans plafond ; surplus de liquidation non partagé, à l’objet coopératif des statuts, s. 46(3)). NZ reste « Bientôt » ; TO, WS, SB, FJ et le reste en relance (motifs dans mutua-jurisdictions/CHANTIERS.md). Légende « Disponible » de la carte vérifiée : elle est passée de 117 à 118 avec MY, pas de bogue.
- Océanie, 2e lot (#933) : TO (Co-operative Societies Act CAP. 17.02 ; réserve s. 38(1) au moins 25 % ; surplus non partagé, à l’objet coopératif des statuts, s. 50(3)) et SB (Co-operative Societies Act [Cap 164] ; réserve s. 30(1) au moins 25 % ; surplus au registraire pour un but coopératif, s. 42(3)) en ligne. WS, TV (captcha), FJ, NZ et le reste en relance (motifs dans mutua-jurisdictions/CHANTIERS.md).
