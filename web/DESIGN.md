# COOP-OS UI Design System

Flagship visual system for the hub (`index.html`), document explorer, and jurisdiction charter generators.

## 1. Art direction

**Institutional modernism on warm paper.**

COOP-OS is a governance framework, not a generic SaaS dashboard. The interface should feel like a high-end legal–civic product: calm, authoritative, and precise — closer to a contemporary design studio’s work for a cooperative federation or policy institute than to a startup template.

| Decision | Choice | Why |
|---|---|---|
| Mood | Confident, refined, immersive | Matches “framework you can trust for real incorporation” |
| Neutrals | Warm parchment / ink | Cooperative & paper heritage without rustic kitsch |
| Accent | Single copper-umber | Continuity with prior brand; avoids purple-AI clichés |
| Type | Source Serif 4 + IBM Plex Sans | Serif for institutional voice; plex for dense UI clarity |
| Radius | 4–12px | Crisp, not bubbly “AI card” aesthetics |
| Depth | Borders + light shadow | Subtle structure; no glassmorphism noise |

**Avoided:** purple/blue gradients, oversized rounded cards, heavy glass, generic sidebar dashboards, lorem ipsum.

---

## 2. Design tokens

Implementation: `web/assets/coop-os-ui.css` (CSS custom properties). Theme: `data-theme="light|dark"` on `<html>`.

### 2.1 Color

**Light**

| Token | Value | Role |
|---|---|---|
| `--bg` | `#f4f1ec` | Page canvas |
| `--surface` | `#ffffff` | Cards, inputs |
| `--surface-2` | `#f7f4ef` | Nested panels |
| `--ink` | `#1c1916` | Primary text |
| `--muted` | `#6b645c` | Secondary text |
| `--border` | `#e2dbd1` | Hairlines |
| `--accent` | `#9a6b3f` | **Only** primary brand color |
| `--success` | `#2f6b4f` | Positive status |
| `--warning` | `#9a6b1a` | Caution (legal disclaimers) |
| `--danger` | `#a33b2e` | Errors |

**Dark** — same roles; accent lightens to `#c4925c` for contrast on deep warm charcoal (`#141210`).

Contrast targets: body text ≥ 4.5:1 on surface; accent buttons use `--on-accent` for FG.

### 2.2 Typography

| Style | Spec |
|---|---|
| Display | Source Serif 4, 600, −0.03em, clamp 28–44px |
| H1–H3 | Sans 600, tight tracking |
| Body | IBM Plex Sans 15px / 1.55 |
| Meta / help | 12–13px, muted |
| Mono | Tabular progress, file paths |

### 2.3 Spacing & layout

4px base scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

| Region | Behavior |
|---|---|
| Top nav | Sticky 56px |
| Hub content | Max ~72rem, padded |
| Generator | Step rail 200px + form (from 1100px) |
| Viewer | Sidebar 272px + document column |
| Mobile | Stack sidebar/rail; hide desktop nav links |

### 2.4 Components

| Component | Classes | States |
|---|---|---|
| Buttons | `.btn`, `.btn--primary\|secondary\|ghost\|danger`, sizes | hover, active, focus-visible, disabled |
| Inputs | `.input`, `.select`, `.textarea`, `.form-input` | hover, focus ring, disabled |
| Cards | `.card`, `.section-card`, `.panel` | static + selected jur cards |
| Jurisdiction cards | `.jur-card` | hover lift, selected inset accent |
| Tabs / seg | `.tabs .tab`, `.seg .seg__btn` | active / aria-selected |
| Badges | `.badge`, semantic modifiers | status only (not clickable) |
| Checkbox rows | `.checkbox-card` | hover, `:has(:checked)` left accent |
| Modal | `.modal-backdrop`, `.modal` | open/hidden, ESC via overlay click |
| Progress | `.progress-track` / `.survey-progress` + `--progress` | live update |
| Tree | `.tree` | hover, active, filter |
| Empty / skeleton | `.empty-state`, `.skeleton` | loading shimmer |
| Toast | `.toast` + `CoopUI.toast()` | success / error / warning |
| Callouts | `.callout--info\|warning\|…` | legal notes |

Interactive elements use `:focus-visible` rings (`--accent-ring`), not permanent outlines.

---

## 3. Screen redesign rationale

### Hub (`index.html`)

**Before:** Single column, soft brown cards, no global nav, no theme, weak hierarchy.  
**After:** Sticky product nav, hero with coverage stats, jurisdiction **selector as primary task**, empty state until selection, tool frame with chrome, trust/howto panel. Language as segmented control; dark mode toggle.

**IA unchanged:** pick jurisdiction → load generator (iframe or full page) → links to viewer / docs / source.

### Document explorer (`web/coop-os-viewer.html`)

**Before:** Functional but raw tree + basic tabs.  
**After:** Sidebar with brand + search, toolbar tabs (Document / PDF), monospaced path, elevated reading surface with serif document type, loading skeletons, error callouts. Tree uses summary disclosure + active row accent.

**IA unchanged:** tree → load markdown; PDF tab → PDF.js.

### Charter generators (QC / ON / MB / BC)

**Before:** Tailwind utility soup, oversized rounded white cards, no step navigation, browser alerts.  
**After:** Shared shell (nav + step rail + hero + progress), section cards with step indices, sticky primary actions, design-system form controls, modal preview, toasts for success/errors, scroll-spy on step rail. **All field IDs, collectData, ODT generation, and locale copy preserved.**

---

## 4. Implementation map

```
web/assets/coop-os-ui.css   # tokens + components
web/assets/coop-os-ui.js    # theme + toasts
index.html                  # hub
web/coop-os-viewer.html     # explorer
web/generate-coop-charter*.html  # generators
```

**Feasible stack:** static HTML + CSS variables + small JS (no build step). Generators still use JSZip CDN for `.odt`.

**Local preview**

```bash
cd coop-os-draft && python -m http.server
# open http://localhost:8000/
```

---

## 5. Strong design decisions (defaults)

1. **One accent only** — semantic colors are status, never second brands.  
2. **Serif for product voice, sans for forms** — governance product needs both authority and scannability.  
3. **Light default, dark optional** — paper-first; dark is first-class, not inverted afterthought.  
4. **Generators stay multi-page files** — preserves jurisdiction-specific legal text without a risky merge; shared CSS unifies chrome.  
5. **No fake analytics dashboard** — the “dashboard” *is* jurisdiction selection + generation progress, which matches the real product.
