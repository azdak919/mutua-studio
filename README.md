# Mutua Studio (`mutua-studio`)

Founder product: choose a jurisdiction, complete a guided path, export coherent documents.

**GitHub owner:** `azdak919`  
**Pages:** https://azdak919.github.io/mutua-studio/

## History and provenance

Extracted with **`git filter-repo`** from [`azdak919/mutua`](https://github.com/azdak919/mutua)
(formerly `coop-os-draft`). Paths: `index.html`, `web/**`.

- Tag on source: `legacy-monorepo-final`
- Archive: [`mutua-legacy`](https://github.com/azdak919/mutua-legacy)

## Rules (SOUL)

- Studio **consumes** jurisdiction packs; it is not the source of law.
- Hardcoded jurisdiction truth must be removed over time in favor of versioned packs from `mutua-jurisdictions` / ops generation.
- Display pack grades S0–S3 honestly.

## Run

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Ecosystem

https://github.com/azdak919/mutua · https://azdak919.github.io/mutua/

## License and reuse

- **Status file:** [`LICENSE.md`](./LICENSE.md) (no silent relicense)
- **Historical COSL-1.0 text:** [`LICENSE-COSL-1.0.md`](./LICENSE-COSL-1.0.md)
- **Matrix (hub):** https://github.com/azdak919/mutua/blob/main/LICENSING.md

Studio is product software historically developed under the Mutua monorepo’s COSL-1.0 Draft instrument. Whether it remains solely under COSL or receives a separate software license is a **human decision** — not taken in this repository alone.
