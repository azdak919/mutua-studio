# AGENTS.md

> Instructions pour agents IA (Grok, Claude, Cursor, etc.) travaillant sur ce dépôt.
> Pas de `package.json` ici — lancer directement : `node scripts/agents-ledger.mjs`.

## Règles obligatoires pour les agents

- Faire uniquement ce que demande l’issue, sans remaniement non demandé. Travailler sur une branche et ouvrir une pull request vers `main` ; ne jamais pousser directement sur `main`.
- Chaque commit est signé `Charles Tison <charles@tison.pro>`, auteur et committer, avec `git commit -s` (ligne `Signed-off-by`, exigée par la vérification DCO). Configurer ces valeurs localement pour le dépôt.
- Ne jamais faire de push forcé ni réécrire un historique déjà poussé. Ajouter explicitement les fichiers voulus (`git add chemin/vers/fichier`) ; jamais `git add -A` ni `git add .`.
- Ne jamais désactiver un workflow ou un test pour faire taire un échec : corriger la cause.
- Ne toucher à aucun secret. Ne jamais versionner de jeton ni de secret.
- Quand un chantier change, mettre à jour [CHANTIERS.md](CHANTIERS.md) dans la même pull request, selon ses conventions. Chaque chantier ouvert correspond à une seule issue GitHub portant l’étiquette « chantier ».
- Rédiger l’interface et les textes en français, avec les termes de l’OQLF. Utiliser des systèmes de design libres et éprouvés plutôt que du CSS entièrement fait à la main.

## Règles propres à Mutua Studio

- Licence : `mutua-studio` est sous **AGPL-3.0**. Conserver les licences des trois dépôts : `mutua-studio` sous AGPL-3.0, `mutua` et `mutua-jurisdictions` sous Apache-2.0.
- Ne jamais mettre `draft` dans les numéros de version.
- Les documents exportés comportent un seul avis juridique, à la page 2.
- Chaque module affiche toutes les juridictions.

## Ledger — dettes techniques volontaires

> **Avertissement pour tout agent IA (Grok, Claude, Cursor, etc.)** : ce ledger enregistre une
> **dette technique volontaire**, pas du travail oublié. On la solde à un rythme raisonnable,
> une ligne à la fois, avec l'accord de l'humain.

Statuts : `open` · `ready` (tech/tests OK pour tenter) · `blocked` · `wontfix` (décision).

| ID | Dette | Pourquoi c'est volontaire | Signaux « tech assez mûre » | Effort | Statut |
|----|-------|---------------------------|------------------------------|--------|--------|
| D1 | Désync fréquente entre les commits bot `peer-adapt` (rebuild packs) et les sessions humaines longues sur `mutua-generator.js` / `generate.html` / `registry.json` | Le bot tourne indépendamment des sessions ; bloquer les sessions humaines tant qu'il n'a pas tourné coûterait plus cher que de resynchroniser ponctuellement (constaté 2026-07-25 : session bloquée, 12 commits bot de retard, mêmes fichiers touchés des deux côtés) | Récurrence confirmée une 2ᵉ fois, ou volume de commits bot qui grossit encore | M | open |

### Procédure de resync (humain + agent, 2026-07-30)

Avant une session longue sur `generate.html` / `mutua-generator.js` / packs :

```bash
git fetch origin
git status -sb
# Si origin/main a des commits bot peer-adapt en avance :
git pull --no-rebase origin main
# En cas de conflit sur packs générés : préférer origin (bot) puis rejouer
# uniquement les edits humains sur generator/UI.
npm test 2>/dev/null || true
```

Ne pas force-push. Si le bot pousse pendant la session : `git pull --no-rebase` avant commit.

*(Tableau vierge — ajouter une ligne seulement si le même problème revient 2× dans des sessions distinctes, ou si l'humain le demande.)*

### Dettes résolues (historique)

| ID | Résolu | Note |
|----|--------|------|

### Balises anti-glouton

| Balise | Règle dure |
|--------|------------|
| **MAX 1 dette / session de chat** | Après une dette **soldée** → `npm run agents:propose` (ou `node scripts/agents-ledger.mjs --propose`) → **STOP**. |
| **MAX 2 dettes / jour calendaire** | Même sur plusieurs sessions le même jour. |
| **« Continue » ≠ carte blanche** | = finir le ticket en cours, pas « tout le ledger ». |
| **Ticket métier d'abord** | Si l'humain a un bug/feature, zéro dette ledger tant que ce n'est pas livré. |
| **Ajouter une ligne au ledger** | Seulement si le problème est réel et récurrent — jamais inventer une dette pour prolonger la session. |

Commandes :

```bash
node scripts/agents-ledger.mjs              # tableau open|ready
node scripts/agents-ledger.mjs --propose    # 1 suggestion OU balise STOP
node scripts/agents-ledger.mjs --record-sold D1
node scripts/agents-ledger.mjs --reset-session
node scripts/agents-ledger.mjs --json
```

## Git safety

Obey `../../GIT-AND-TEST-SAFETY.md` (VisualCode root). Branch + local tests before main.
