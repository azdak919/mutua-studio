# Jurisdiction packs (global)

Studio loads:

1. **Registry** — `registry.json` (catalogue; not legal SSOT)
2. **One versioned pack per leaf** — `packs/<id>/<id>@<version>.json`

There is no monolithic runtime file and no regional-club filter.

- Grade **S0–S3** = depth and review honesty
- Runtime readiness (`ready` / `incomplete`) = whether Studio may open the wizard
- Every non-SX entry remains discoverable in Atlas, including incomplete S0 packs

Packs are built by `mutua-ops` (`build_pack_projections.py` + `build_global_registry_and_packs.py`).
