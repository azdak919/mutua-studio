# Jurisdiction packs (G20 → world)

COOP-OS generators start with **Canada** (`qc`, `on`, `mb`, `bc`) baked into `coop-generator.js`.

Bots and future PRs can ship **optional packs** here without rewriting the UI:

```
web/assets/jurisdictions/<key>.json
```

Example shape:

```json
{
  "id": "FR",
  "name": "France",
  "law": "…",
  "registry": "…",
  "province": "France",
  "countryCodes": "fr",
  "stateNames": ["france"],
  "langDefault": "fr",
  "regionMode": "text",
  "regions": []
}
```

## How it loads

On boot, `tryLoadJurisdictionPack(jurKey)` fetches this file. If missing (404), the built-in registry is used. Safe for gradual rollout.

## Geo (OpenStreetMap)

City → region uses **Nominatim** (OSM):

- Search: `nominatim.openstreetmap.org/search`
- Respect usage policy (User-Agent set, debounce client-side)
- Québec: administrative regions matched via city table + address text
- Other jurisdictions: county / state_district / free text

## Bots

Planned automation (merge-friendly):

1. Concordance / law watch per jurisdiction (existing bots)
2. Pack generator from `03_JURISDICTIONS/**/form_options.json` + BLUEPRINT
3. SCIAN / ISIC / NAICS crosswalk tables for G20 stats

Do not put secrets in these JSON files.
