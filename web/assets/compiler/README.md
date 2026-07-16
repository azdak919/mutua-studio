# Governance compiler

Mutua is a **multi-jurisdiction governance compiler**, not a document generator.

```
Universal Core (intents)
        ↓
Governance IR
        ↓
Jurisdiction compiler (local law expression)
        ↓
Editorial engine (readability only)
        ↓
Rendering (ODT / HTML / Markdown)
```

## Browser entry

Load before the UI shell:

```html
<script src="assets/compiler/mutua-compiler.js" defer></script>
<script src="assets/mutua-generator.js" defer></script>
```

API: `window.MutuaCompiler.compile(surveyData)` → `{ ir, legal, editorial, presentation, issues, hardFail }`

## Separation of duties

| Module | Responsibility |
|---|---|
| IR builder | Concepts only |
| Jurisdiction pack | Legal rename + local constraints |
| Editorial | Polish prose without changing meaning |
| Guardians | Validate; never rewrite law |
| Renderers | Markup only |

## Adding a jurisdiction

1. Add pack in `mutua-compiler.js` (`PACKS` map).
2. Add `03_JURISDICTIONS/...` module + INTENT_MAP.
3. Do **not** change Core intents without a main RFC.
