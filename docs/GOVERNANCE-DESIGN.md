# Conception de gouvernance — document maître unique

## Architecture

| Couche | Rôle |
|--------|------|
| Modèle structuré modulaire | `designSummary`, `charter`, `resilienceReport`, … |
| **GovernanceDocumentAssembler** | Une source → un arbre documentaire canonique |
| Renderers | ODT, HTML (PDF via impression HTML du même arbre) |

**Une seule vérité.** Les renderers ne reconstruisent pas la logique documentaire.

## Livrable utilisateur

Bouton principal : **Télécharger le dossier complet (ODT)**.

Fichier unique, sections et annexes (matrice des pouvoirs, modules techniques).

JSON `governance-data.json` = données structurées techniques (options avancées), pas le dossier final.

## Profil juridictionnel (`document_profile` sur le pack)

Sans CSS ni logique de rendu :

- `default_page_size` (letter | a4)
- `default_language`
- `required_sections`
- `section_order`
- `title_template`
- `adoption_block` / `signature_block`
- notices obligatoires

## Statuts du document

`design_draft` · `validation_draft` · `revised` · `proposed_to_assembly` · `adopted` · `superseded` · `archived`

Un brouillon affiche un bandeau de statut ; une version non adoptée ne se fait pas passer pour une version adoptée.

## Pagination / anti-clipping

- pas de hauteur fixe sur le texte variable
- `overflow-wrap: anywhere`
- pas de `overflow: hidden` documentaire
- titres liés au paragraphe suivant (keep-with-next ODT)
- tableaux en `table-layout: fixed` + wrap + présentation liste en annexe pouvoirs

## Tests

```bash
node mutua-ops/scripts/governance/run_document_assembler_tests.mjs
python3 mutua-ops/scripts/governance/run_governance_checks.py
```
