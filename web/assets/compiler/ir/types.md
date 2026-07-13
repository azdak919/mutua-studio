# Governance IR (v1)

Jurisdiction-independent intermediate representation.

## Pipeline stage

```
Survey facts → GovernanceIR → Jurisdiction compiler → Editorial → Presentation blocks → Render
```

## Rules

1. IR holds **concepts and parameters**, not final legal prose.
2. `intentId` values come from `00_CORE/core_intents.json`.
3. No statute article numbers in IR.
4. No product architecture names in user-facing string fields.
5. Local law expression happens only in the jurisdiction compiler.

## Core intent IDs

| ID | Meaning |
|---|---|
| `mission.single` | Single purpose |
| `decisions.evidence` | Evidence-based decisions |
| `neutrality.institutional` | Institutional neutrality |
| `governance.rational` | Competence-based governance |
| `deliberation.cooling` | Cooling-off / deliberation |
| `economy.reserves` | Indivisible reserves |
| `anti.capture` | Anti-capture safeguards |
